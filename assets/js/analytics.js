/**
 * Lightweight, privacy-safe session state & conversion funnel tracking.
 * Strictly avoids recording PII, form field contents, or raw query strings.
 */

import { sanitizeCampaignParams } from './config.js';

const ALLOWED_META_KEYS = new Set([
  'cta',
  'service',
  'budget',
  'channel',
  'section',
  'status',
  'plan',
  'case_study',
  'page_path',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content'
]);

const sessionTrackedKeys = new Set();
let activeAttribution = {};

function currentSafePath() {
  if (typeof window === 'undefined' || !window.location) return '/';
  const raw = window.location.pathname || '/';
  return raw.slice(0, 60);
}

function attachVercelWebAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const host = window.location?.hostname || '';
  const isDeployedHost = host === 'a2stacks.com' || host.endsWith('.vercel.app');
  if (!isDeployedHost) return;

  if (typeof window.va !== 'function') {
    window.va = function (...args) {
      (window.vaq = window.vaq || []).push(args);
    };
  }
  window.va('beforeSend', (event) => {
    const url = new URL(event.url, window.location.origin);
    const campaign = sanitizeCampaignParams(url.search);
    url.search = new URLSearchParams(campaign).toString();
    url.hash = '';
    return { ...event, url: url.toString() };
  });
  if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = '/_vercel/insights/script.js';
    document.head?.appendChild(s);
  }
}

export function trackConversion(eventName, metadata = {}, dedupKey = '') {
  if (dedupKey) {
    const fullKey = `${eventName}::${dedupKey}`;
    if (sessionTrackedKeys.has(fullKey)) return null;
    sessionTrackedKeys.add(fullKey);
  }

  const combined = {
    page_path: currentSafePath(),
    ...activeAttribution,
    ...(metadata || {})
  };

  const safeMeta = {};
  for (const [key, value] of Object.entries(combined)) {
    if (ALLOWED_META_KEYS.has(key) && typeof value === 'string' && value.trim()) {
      safeMeta[key] = value.trim().slice(0, 80);
    }
  }

  const payload = {
    event: String(eventName),
    timestamp: new Date().toISOString(),
    ...safeMeta
  };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('a2stacks:conversion', { detail: payload }));
    if (typeof window.va === 'function') {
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
  sessionTrackedKeys.clear();
  activeAttribution = {};
}

export function initAnalytics() {
  activeAttribution = typeof window !== 'undefined' ? sanitizeCampaignParams(window.location?.search) : {};
  try {
    const store = window.sessionStorage;
    const key = 'a2stacks.campaign.v1';
    if (Object.keys(activeAttribution).length) store.setItem(key, new URLSearchParams(activeAttribution).toString());
    else activeAttribution = sanitizeCampaignParams(store.getItem(key));
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  attachVercelWebAnalytics();

  const userActivity = {
    currentSection: 'hero',
    visitedSections: new Set(['hero']),
    timeOnSite: 0,
    serviceInterests: [],
    conversionEvents: [],
    attribution: { ...activeAttribution },
    lastCardClicked: null,
    hasInteractedWithBot: false
  };

  setInterval(() => {
    userActivity.timeOnSite++;
  }, 1000);

  window.addEventListener('a2stacks:conversion', (e) => {
    if (userActivity.conversionEvents.length < 100) {
      userActivity.conversionEvents.push(e.detail);
    }
  });

  // Track /pricing view once per load; also track #pricing section when scrolled into view on /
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
