/** Interactive architecture example, CADLAB preview and FAQ. */
export function initAnimations() {
  const flows = [
    [
      ['Project brief', 'Collect a visitor’s requirements'],
      ['Secure API', 'Verify the request and filter spam'],
      ['Database', 'Save the brief and queue an email']
    ],
    [
      ['Customer question', 'Receive a message from a visitor'],
      ['Knowledge search', 'Find relevant product information'],
      ['Guided response', 'Suggest an answer for review']
    ],
    [
      ['New lead', 'Capture a sales opportunity'],
      ['Assignment', 'Route it to the right person'],
      ['Follow-up', 'Schedule the next conversation']
    ]
  ];
  const buttons = document.querySelectorAll('.flow-switch button');
  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.querySelector('.flow-title span:last-child').textContent = 'A² / 0' + (index + 1);
      document.querySelectorAll('.flow-demo li').forEach((row, i) => {
        row.firstElementChild.textContent = flows[index][i][0];
        row.lastElementChild.textContent = flows[index][i][1];
      });
    })
  );
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible', 'visible'));
  // 7. CADLAB Interactive Preview Switcher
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
          <div class="mock-heading">Ideas Into<br><em>Tangible Reality.</em></div>
          <p class="mock-copy">State-of-the-art computational modeling, design optimization, and digital engineering services.</p>
          <div class="mock-btn-row">
            <a href="https://cadlab.co.in" target="_blank" rel="noopener noreferrer" class="mock-btn gold" style="text-decoration:none;">Visit cadlab.co.in ↗</a>
            <a href="/case-studies#cadlab" class="mock-btn outline" style="text-decoration:none;">Read Case Study</a>
          </div>
        </div>
        <div class="mock-hero-graphic">
          <div class="wireframe-cube"></div><div class="pulse-node-1"></div><div class="pulse-node-2"></div>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>STATUS: LIVE PRODUCTION</span><span>ARCHITECTURE: RESPONSIVE</span><span>CLIENT: CADLAB.CO.IN</span>
      </div>`,
    metrics: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span> // ARCHITECTURE</span></span>
        <span class="mock-cta">LIVE PRODUCTION</span>
      </div>
      <div class="mock-metrics-grid" style="padding: 20px 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; text-align: center;">
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 16px; font-weight: 700; color: #34d399;">Semantic HTML5</div>
          <div style="font-size: 9px; color: #94a3b8; margin-top: 4px;">SEARCH-READY STRUCTURE</div>
        </div>
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 16px; font-weight: 700; color: #34d399;">Fluid Responsive</div>
          <div style="font-size: 9px; color: #94a3b8; margin-top: 4px;">MOBILE &amp; DESKTOP READY</div>
        </div>
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 16px; font-weight: 700; color: #34d399;">Zero Bloat</div>
          <div style="font-size: 9px; color: #94a3b8; margin-top: 4px;">LEAN ASSET DELIVERY</div>
        </div>
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 14px 8px; border-radius: 6px;">
          <div style="font-size: 16px; font-weight: 700; color: #34d399;">SSL &amp; Edge CDN</div>
          <div style="font-size: 9px; color: #94a3b8; margin-top: 4px;">VERIFIED LIVE DOMAIN</div>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>DOMAIN: CADLAB.CO.IN</span><span>DESIGN: BESPOKE UI</span><span>STATUS: DEPLOYED</span>
      </div>`,
    tech: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span> // STACK</span></span>
        <span class="mock-cta">MODERN ARTIFACT</span>
      </div>
      <div class="mock-tech-list" style="padding: 14px 0; display: flex; flex-direction: column; gap: 8px; font-family: var(--font-mono); font-size: 11px;">
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Frontend Core:</span><span style="color: var(--ink);">Semantic HTML5 &amp; Modern CSS Grid</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Interaction Engine:</span><span style="color: var(--ink);">Vanilla ES6+ Hardware Accelerated</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Asset Optimization:</span><span style="color: var(--ink);">Modern WebP &amp; Compressed Vectors</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between;">
          <span style="color: var(--gold-primary);">Cloud Delivery:</span><span style="color: var(--ink);">High-Speed Global Edge CDN</span>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>ZERO JAVASCRIPT BLOAT</span><span>PURE ARCHITECTURAL EFFICIENCY</span>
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
          t.setAttribute('aria-pressed', String(t === tab));
        });
        this.classList.add('active');
        cadlabMockup.innerHTML = mockViews[viewKey];
      }
    });
  });

  // 8. Interactive FAQ Accordion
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
