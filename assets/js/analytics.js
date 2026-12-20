/**
 * Lightweight, privacy-safe session state & conversion funnel tracking.
 * Strictly avoids recording any PII or form field contents (name/email/phone/message).
 */

const ALLOWED_META_KEYS = new Set(['cta', 'service', 'budget', 'channel', 'section', 'status']);

export function trackConversion(eventName, metadata = {}) {
  const safeMeta = {};
  for (const [key, value] of Object.entries(metadata || {})) {
    if (ALLOWED_META_KEYS.has(key) && typeof value === 'string') {
      safeMeta[key] = value.slice(0, 80);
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
        window.va('event', { name: payload.event, data: safeMeta });
      } catch {
        /* Analytics must never affect delivery. */
      }
    }
  }

  return payload;
}

export function initAnalytics() {
  const userActivity = {
    currentSection: 'hero',
    visitedSections: new Set(['hero']),
    timeOnSite: 0,
    serviceInterests: [],
    conversionEvents: [],
    lastCardClicked: null,
    hasInteractedWithBot: false
  };

  setInterval(() => {
    userActivity.timeOnSite++;
  }, 1000);

  window.addEventListener('a2stacks:conversion', (e) => {
    if (userActivity.conversionEvents.length < 50) {
      userActivity.conversionEvents.push(e.detail);
    }
  });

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

  document.querySelectorAll('a[href*="wa.me/"]').forEach((el) => {
    el.addEventListener('click', () => {
      trackConversion('whatsapp_click', { section: userActivity.currentSection });
    });
  });

  return userActivity;
}
