/**
 * Lightweight UI Interactions: Scroll Reveal, Hero Architecture Preview Tabs,
 * CADLAB Interactive Preview Switcher & Accessible FAQ Accordion.
 */

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Subtle Scroll Reveal (respects reduced-motion, never leaves sections hidden)
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible', 'visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealElements.forEach((el) => observer.observe(el));

    // Fail-safe so nothing stays invisible if scrolled past quickly
    setTimeout(() => {
      revealElements.forEach((el) => el.classList.add('is-visible', 'visible'));
    }, 1200);
  }

  // 2. Hero Architecture Showcase Tabs (accessible keyboard arrow support)
  const archTabs = Array.from(document.querySelectorAll('.arch-tab[role="tab"]'));
  if (archTabs.length > 0) {
    const activateTab = (tab, moveFocus = false) => {
      const targetId = tab.getAttribute('aria-controls');
      archTabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        const panel = document.getElementById(t.getAttribute('aria-controls') || '');
        if (panel) panel.hidden = panel.id !== targetId;
      });
      if (moveFocus) tab.focus();
    };

    archTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          activateTab(archTabs[(index + 1) % archTabs.length], true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          activateTab(archTabs[(index - 1 + archTabs.length) % archTabs.length], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTab(archTabs[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTab(archTabs[archTabs.length - 1], true);
        }
      });
    });
  }

  // 3. CADLAB Interactive Preview Switcher
  const cadlabMockup = document.getElementById('cadlabMockup');
  const mockTabs = document.querySelectorAll('.mock-tab-btn[data-mock-view]');
  const reloadMockupBtn = document.getElementById('reloadMockupBtn');

  const mockViews = {
    overview: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span>.co.in</span></span>
        <div class="mock-nav-links">
          <span>HOME</span><span>CAPABILITIES</span><span>ABOUT</span><span class="mock-cta">CONSULT</span>
        </div>
      </div>
      <div class="mock-hero-layout">
        <div class="mock-hero-text">
          <div class="mock-kicker">ENGINEERING &amp; DIGITAL DESIGN</div>
          <h4 class="mock-heading">Ideas Into<br><em>Tangible Reality.</em></h4>
          <p class="mock-copy">Computational modeling, design optimization, and digital engineering services.</p>
          <div class="mock-btn-row">
            <a href="https://cadlab.co.in" target="_blank" rel="noopener noreferrer" class="mock-btn gold">Visit cadlab.co.in ↗</a>
            <a href="/case-studies#cadlab" class="mock-btn outline">Read Case Study</a>
          </div>
        </div>
        <div class="mock-hero-graphic" aria-hidden="true">
          <div class="wireframe-cube"></div><div class="pulse-node-1"></div><div class="pulse-node-2"></div>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>STATUS: LIVE PRODUCTION</span><span>RESPONSIVE LAYOUT</span><span>CLIENT: CADLAB.CO.IN</span>
      </div>`,
    metrics: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span> // ARCHITECTURE</span></span>
        <span class="mock-cta">LIVE PRODUCTION</span>
      </div>
      <div style="padding: 18px 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; text-align: center;">
        <div style="background: rgba(52, 211, 153, 0.09); border: 1px solid rgba(52, 211, 153, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 15px; font-weight: 700; color: #34d399;">Semantic HTML5</div>
          <div style="font-size: 10px; color: #cbd5e1; margin-top: 4px;">SEARCH-READY STRUCTURE</div>
        </div>
        <div style="background: rgba(52, 211, 153, 0.09); border: 1px solid rgba(52, 211, 153, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 15px; font-weight: 700; color: #34d399;">Fluid Responsive</div>
          <div style="font-size: 10px; color: #cbd5e1; margin-top: 4px;">MOBILE &amp; DESKTOP READY</div>
        </div>
        <div style="background: rgba(52, 211, 153, 0.09); border: 1px solid rgba(52, 211, 153, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 15px; font-weight: 700; color: #34d399;">Zero Bloat</div>
          <div style="font-size: 10px; color: #cbd5e1; margin-top: 4px;">LEAN ASSET DELIVERY</div>
        </div>
        <div style="background: rgba(52, 211, 153, 0.09); border: 1px solid rgba(52, 211, 153, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 15px; font-weight: 700; color: #34d399;">HTTPS &amp; CDN</div>
          <div style="font-size: 10px; color: #cbd5e1; margin-top: 4px;">VERIFIED LIVE DOMAIN</div>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>DOMAIN: CADLAB.CO.IN</span><span>BESPOKE UI</span><span>DEPLOYED</span>
      </div>`,
    tech: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span> // STACK</span></span>
        <span class="mock-cta">STACK OVERVIEW</span>
      </div>
      <div style="padding: 14px 0; display: flex; flex-direction: column; gap: 10px; font-family: var(--font-mono); font-size: 11.5px;">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px;">
          <span style="color: #e5c16c;">Frontend Core</span><span style="color: #f4f6fa;">Semantic HTML5 &amp; CSS Grid</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px;">
          <span style="color: #e5c16c;">Interactivity</span><span style="color: #f4f6fa;">Modular Vanilla ES6+</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px;">
          <span style="color: #e5c16c;">Media Pipeline</span><span style="color: #f4f6fa;">WebP &amp; Vector Assets</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px;">
          <span style="color: #e5c16c;">Delivery</span><span style="color: #f4f6fa;">Edge Static Hosting</span>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>MAINTAINABLE ARCHITECTURE</span><span>NO FRAMEWORK OVERHEAD</span>
      </div>`
  };

  reloadMockupBtn?.addEventListener('click', () => {
    const active = document.querySelector('.mock-tab-btn.active');
    const viewKey = active?.getAttribute('data-mock-view') || 'overview';
    if (mockViews[viewKey] && cadlabMockup) cadlabMockup.innerHTML = mockViews[viewKey];
  });

  mockTabs.forEach((tab) => {
    tab.addEventListener('click', function () {
      const viewKey = this.getAttribute('data-mock-view');
      if (viewKey && mockViews[viewKey] && cadlabMockup) {
        mockTabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-pressed', 'true');
        cadlabMockup.innerHTML = mockViews[viewKey];
      }
    });
  });

  // 4. Accessible FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('active');
          other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          const otherContent = other.querySelector('.faq-content');
          if (otherContent) otherContent.style.maxHeight = '0px';
        }
      });
      if (!isOpen) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        if (content) content.style.maxHeight = `${content.scrollHeight}px`;
      } else {
        item.classList.remove('active');
        trigger.setAttribute('aria-expanded', 'false');
        if (content) content.style.maxHeight = '0px';
      }
    });
  });
}
