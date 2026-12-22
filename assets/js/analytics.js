/**
 * Lightweight, privacy-safe session state & conversion funnel tracking.
 * Strictly avoids recording PII, form field contents, or raw query strings.
 */

import { ALLOWED_SERVICES, BUDGET_TIERS, sanitizeCampaignParams } from './config.js';

export const events = Object.freeze({
  page_view: [],
  cta_click: ['cta'],
  service_select: ['service', 'section'],
  pricing_view: ['section'],
  case_study_view: ['case_study', 'section'],
  chatbot_open: [],
  chatbot_interaction: [],
  contact_form_start: ['section'],
  inquiry_attempt: ['service', 'budget', 'channel'],
  inquiry_success: ['service', 'budget', 'channel'],
  inquiry_failure: ['service', 'budget', 'channel', 'status'],
  whatsapp_click: ['section', 'channel', 'service', 'budget'],
  email_click: [],
  faq_expand: []
});
const paths = new Set([
  '/',
  '/ai-agents',
  '/ai-development',
  '/automation',
  '/careers',
  '/case-studies',
  '/enterprise-software',
  '/insights',
  '/mobile-app-development',
  '/pricing',
  '/privacy-policy',
  '/services',
  '/terms',
  '/web-development'
]);
const allowed = {
  cta: [
    'case_study_cadlab_quote',
    'hero_case_studies',
    'hero_consultation',
    'home_pricing_ai',
    'home_pricing_android',
    'home_pricing_crm',
    'home_pricing_full_page',
    'home_pricing_webapp',
    'home_pricing_website',
    'pricing_card_ai',
    'pricing_card_android',
    'pricing_card_crm',
    'pricing_card_webapp',
    'pricing_card_website',
    'pricing_hero_starter',
    'pricing_hero_whatsapp',
    'pricing_proof_cases',
    'pricing_proof_quote',
    'services_ai_quote',
    'services_android_quote',
    'services_crm_quote',
    'services_view_all',
    'services_view_pricing',
    'services_web_quote',
    'web_dev_pricing',
    'web_dev_quote'
  ],
  service: ALLOWED_SERVICES,
  budget: BUDGET_TIERS,
  channel: ['assistant', 'whatsapp', 'assistant_draft', 'direct_link', 'email'],
  section: [
    'assistant',
    'contact',
    'contact_form',
    'pricing_page',
    'pricing',
    'case_studies',
    'hero',
    'services',
    'work',
    'engineers',
    'faq',
    'about',
    'process'
  ],
  case_study: ['directory', 'cadlab_live', 'cadlab_overview', 'cadlab_metrics', 'cadlab_tech'],
  status: ['400', '401', '403', '409', '413', '422', '429', '500', '502', '503', '504', 'network_error']
};
let activity;
function referral() {
  try {
    const host = new URL(document.referrer).hostname.replace(/^www[.]/, '');
    if (host === location.hostname) return '';
    if (
      [
        'google.com',
        'google.co.in',
        'bing.com',
        'linkedin.com',
        'instagram.com',
        'facebook.com',
        'x.com',
        't.co'
      ].includes(host)
    )
      return host;
    return 'other';
  } catch {
    return '';
  }
}
function seen(key, eventName) {
  const fullKey = eventName + '::' + key;
  if (sessionTrackedKeys.has(fullKey)) return true;
  sessionTrackedKeys.add(fullKey);
  if (eventName === 'inquiry_success') {
    try {
      const storageKey = 'a2stacks.receipts.v1';
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
      if (saved.includes(key)) return true;
      sessionStorage.setItem(storageKey, JSON.stringify([...saved.slice(-49), key]));
    } catch {
      /* In-memory fallback */
    }
  }
  return false;
}
const sessionTrackedKeys = new Set();
let activeAttribution = {};

function currentSafePath() {
  if (typeof window === 'undefined' || !window.location) return '/';
  const raw = window.location.pathname || '/';
  const path = raw.replace(/\/$/, '') || '/';
  return paths.has(path) ? path : '/';
}

function attachVercelWebAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const host = window.location?.hostname || '';
  const isDeployedHost = host === 'a2stacks.com';
  if (!isDeployedHost) return;

  if (typeof window.va !== 'function') {
    window.va = function (...args) {
      (window.vaq = window.vaq || []).push(args);
    };
  }
  window.va('beforeSend', (event) => {
    const url = new URL(event.url, window.location.origin);
    url.pathname = currentSafePath();
    const campaign = sanitizeCampaignParams(url.search);
    url.search = new URLSearchParams(campaign).toString();
    url.hash = '';
    return { ...event, url: url.toString(), referrer: '' };
  });
  if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = '/_vercel/insights/script.js';
    document.head?.appendChild(s);
  }
}

export function trackConversion(eventName, metadata = {}, dedupKey = '') {
  if (!Object.hasOwn(events, eventName) || (dedupKey && seen(dedupKey, eventName))) return null;
  const safeMeta = { page_path: currentSafePath(), ...activeAttribution };
  for (const key of events[eventName]) if (allowed[key].includes(metadata?.[key])) safeMeta[key] = metadata[key];

  const payload = {
    event: String(eventName),
    timestamp: new Date().toISOString(),
    ...safeMeta
  };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('a2stacks:conversion', { detail: payload }));
    if (window.location?.hostname === 'a2stacks.com' && eventName !== 'page_view' && typeof window.va === 'function') {
      try {
        // Standard Pro supports two event properties.
        const data = Object.fromEntries(
          ['utm_campaign', 'service', 'cta', 'utm_source', 'section', 'channel']
            .filter((key) => safeMeta[key])
            .slice(0, 2)
            .map((key) => [key, safeMeta[key]])
        );
        window.va('event', { name: payload.event, data });
      } catch {
        /* Analytics must never affect delivery. */
      }
    }
  }

  return payload;
}

export function resetAnalyticsSessionForTests() {
  activity = undefined;
  sessionTrackedKeys.clear();
  activeAttribution = {};
}

export function initAnalytics() {
  if (activity) return activity;
  activeAttribution = typeof window !== 'undefined' ? sanitizeCampaignParams(window.location?.search) : {};
  try {
    const store = window.sessionStorage;
    const key = 'a2stacks.campaign.v1';
    if (Object.keys(activeAttribution).length) store.setItem(key, new URLSearchParams(activeAttribution).toString());
    else activeAttribution = sanitizeCampaignParams(store.getItem(key));
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  const source = referral();
  try {
    const refKey = 'a2stacks.referral.v1';
    if (source) sessionStorage.setItem(refKey, source);
    const prior = source || sessionStorage.getItem(refKey);
    if (
      [
        'google.com',
        'google.co.in',
        'bing.com',
        'linkedin.com',
        'instagram.com',
        'facebook.com',
        'x.com',
        't.co',
        'other'
      ].includes(prior)
    )
      activeAttribution.referral = prior;
  } catch {
    if (source) activeAttribution.referral = source;
  }
  try {
    attachVercelWebAnalytics();
  } catch {
    /* Provider unavailable */
  }

  const userActivity = {
    currentSection: 'hero',
    visitedSections: new Set(['hero']),

    serviceInterests: [],
    conversionEvents: [],
    attribution: { ...activeAttribution },
    lastCardClicked: null,
    hasInteractedWithBot: false
  };

  activity = userActivity;
  document.addEventListener('click', (event) => {
    if (event.target.closest?.('a[href^="mailto:"]')) trackConversion('email_click');
    if (event.target.closest?.('.faq-trigger[aria-expanded="true"]')) trackConversion('faq_expand');
  });
  window.addEventListener('a2stacks:conversion', (e) => {
    if (userActivity.conversionEvents.length < 100) {
      userActivity.conversionEvents.push(e.detail);
    }
  });

  // Track /pricing view once per load; also track #pricing section when scrolled into view on /
  trackConversion('page_view');
  const path = currentSafePath();
  if (path === '/pricing' || path === '/pricing/') {
    trackConversion('pricing_view', { section: 'pricing_page' }, 'pricing_page');
  } else {
    const pricingSec = document.getElementById('pricing');
    if (pricingSec && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            trackConversion('pricing_view', { section: 'pricing' }, 'pricing_section');
            obs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(pricingSec);
    }
  }

  if (path === '/case-studies' || path === '/case-studies/') {
    trackConversion('case_study_view', { case_study: 'directory', section: 'case_studies' }, 'cs_directory');
  }

  document.querySelectorAll('[data-track-cta]').forEach((el) => {
    el.addEventListener('click', () => {
      trackConversion('cta_click', { cta: el.getAttribute('data-track-cta') || 'unknown' });
    });
  });

  document.querySelectorAll('[data-select-service]').forEach((el) => {
    el.addEventListener('click', () => {
      const svc = el.getAttribute('data-select-service') || '';
      if (svc) {
        userActivity.lastCardClicked = svc;
        if (!userActivity.serviceInterests.includes(svc)) {
          userActivity.serviceInterests.push(svc);
        }
        trackConversion('service_select', { service: svc });
      }
    });
  });

  document.querySelectorAll('[data-mock-view], [href*="/case-studies"]').forEach((el) => {
    el.addEventListener('click', () => {
      const view = el.getAttribute('data-mock-view') || el.getAttribute('href') || 'cadlab';
      const label = el.hasAttribute('data-mock-view')
        ? `cadlab_${view}`
        : view.replace(/^\/case-studies#?/, '') || 'directory';
      trackConversion('case_study_view', { case_study: label }, `cs_${label}`);
    });
  });

  document.querySelectorAll('a[href*="wa.me/"]').forEach((el) => {
    el.addEventListener('click', () => {
      trackConversion('whatsapp_click', { section: userActivity.currentSection, channel: 'direct_link' });
    });
  });

  return userActivity;
}
