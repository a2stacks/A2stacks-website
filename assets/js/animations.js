/**
 * Interactive 3D & UI Engine:
 * - 3D Isometric Stack Visualizer (Explode, Pointer Parallax, Drag Orbit, Layer Sync)
 * - Hero Architecture Preview Tabs
 * - Interactive Process Stepper & Capability / Portfolio Filters
 * - CADLAB 3D Perspective Toggle & Preview Switcher
 * - Accessible FAQ Accordion & Subtle Depth Card Sheen
 */

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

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
    setTimeout(() => {
      revealElements.forEach((el) => el.classList.add('is-visible', 'visible'));
    }, 1200);
  }

  // 2. Interactive 3D Isometric Stack & Architecture Layer Sync
  const isoStack = document.getElementById('isoStack');
  const isoScene = document.getElementById('isoScene');
  const stackExplodeBtn = document.getElementById('stackExplodeBtn');
  const stackResetBtn = document.getElementById('stackResetBtn');
  const isoPlates = Array.from(document.querySelectorAll('.iso-plate[data-layer]'));
  const archLayers = Array.from(document.querySelectorAll('.arch-layer[data-layer]'));

  function selectArchLayer(layerNum) {
    if (!layerNum) return;
    isoPlates.forEach((plate) => {
      const match = plate.getAttribute('data-layer') === layerNum;
      plate.classList.toggle('is-active', match);
      plate.setAttribute('aria-pressed', String(match));
    });
    archLayers.forEach((row) => {
      const match = row.getAttribute('data-layer') === layerNum;
      row.classList.toggle('is-active', match);
      row.setAttribute('aria-pressed', String(match));
    });
  }

  isoPlates.forEach((plate) => {
    plate.addEventListener('click', () => selectArchLayer(plate.getAttribute('data-layer')));
  });
  archLayers.forEach((row) => {
    row.addEventListener('click', () => selectArchLayer(row.getAttribute('data-layer')));
  });

  if (stackExplodeBtn && isoStack) {
    stackExplodeBtn.addEventListener('click', () => {
      const exploded = isoStack.classList.toggle('is-exploded');
      stackExplodeBtn.setAttribute('aria-pressed', String(exploded));
      stackExplodeBtn.textContent = exploded ? 'Compact Stack' : 'Explode Layers';
    });
  }

  if (isoStack && isoScene) {
    let baseRx = 54;
    let baseRz = -34;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    const setIsoAngle = (rx, rz) => {
      const clampedRx = Math.max(38, Math.min(68, rx));
      const clampedRz = Math.max(-58, Math.min(-10, rz));
      isoStack.style.setProperty('--iso-rx', `${clampedRx.toFixed(1)}deg`);
      isoStack.style.setProperty('--iso-rz', `${clampedRz.toFixed(1)}deg`);
      return { rx: clampedRx, rz: clampedRz };
    };

    stackResetBtn?.addEventListener('click', () => {
      baseRx = 54;
      baseRz = -34;
      setIsoAngle(baseRx, baseRz);
      if (isoStack.classList.contains('is-exploded')) {
        isoStack.classList.remove('is-exploded');
        if (stackExplodeBtn) {
          stackExplodeBtn.setAttribute('aria-pressed', 'false');
          stackExplodeBtn.textContent = 'Explode Layers';
        }
      }
      selectArchLayer('3');
    });

    if (!prefersReducedMotion) {
      isoScene.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button.iso-plate')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        isoScene.setPointerCapture?.(e.pointerId);
      });

      isoScene.addEventListener('pointermove', (e) => {
        if (dragging) {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          setIsoAngle(baseRx - dy * 0.16, baseRz + dx * 0.2);
          return;
        }
        if (hasFinePointer) {
          const rect = isoScene.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setIsoAngle(baseRx - ny * 10, baseRz + nx * 14);
        }
      });

      const endDrag = (e) => {
        if (dragging) {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          const next = setIsoAngle(baseRx - dy * 0.16, baseRz + dx * 0.2);
          baseRx = next.rx;
          baseRz = next.rz;
          dragging = false;
        }
      };

      isoScene.addEventListener('pointerup', endDrag);
      isoScene.addEventListener('pointercancel', () => {
        dragging = false;
      });
      isoScene.addEventListener('mouseleave', () => {
        if (!dragging) setIsoAngle(baseRx, baseRz);
      });
    }
  }

  // 3. Hero Architecture Showcase Tabs (accessible keyboard arrow support)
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

  // 4. CADLAB Interactive Preview Switcher & 3D Perspective Toggle
  const cadlabMockup = document.getElementById('cadlabMockup');
  const cadlabMockupFrame = document.getElementById('cadlabMockupFrame');
  const cadlab3dBtn = document.getElementById('cadlab3dBtn');
  const mockTabs = document.querySelectorAll('.mock-tab-btn[data-mock-view]');
  const reloadMockupBtn = document.getElementById('reloadMockupBtn');

  cadlab3dBtn?.addEventListener('click', () => {
    if (!cadlabMockupFrame) return;
    const is3d = cadlabMockupFrame.classList.toggle('is-3d');
    cadlab3dBtn.setAttribute('aria-pressed', String(is3d));
    cadlab3dBtn.classList.toggle('active', is3d);
  });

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
          <div class="cube-3d">
            <span class="cube-face cube-front"></span>
            <span class="cube-face cube-back"></span>
            <span class="cube-face cube-right"></span>
            <span class="cube-face cube-left"></span>
            <span class="cube-face cube-top"></span>
            <span class="cube-face cube-bottom"></span>
          </div>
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

  // 5. Interactive Process Phase Stepper
  const processCards = Array.from(document.querySelectorAll('.process-card[data-phase]'));
  const processInputEl = document.getElementById('processPhaseInput');
  const processOutputEl = document.getElementById('processPhaseOutput');
  const processCadenceEl = document.getElementById('processPhaseCadence');
  const phaseDetails = {
    '01': {
      input: 'Business goals, existing tools, sample documents, and timeline constraints.',
      output: 'Written scope specification, system diagram, and milestone schedule.',
      cadence: 'Kickoff call followed by written proposal within 3–5 business days.'
    },
    '02': {
      input: 'Feedback on wireframes, navigation flows, and core data fields.',
      output: 'Responsive UI system, token palette, and relational database schema.',
      cadence: 'Interactive design walkthroughs before writing production code.'
    },
    '03': {
      input: 'Weekly review of live staging URLs and edge-case business rules.',
      output: 'Modular frontend, APIs, automated tests, and cross-device QA.',
      cadence: 'Weekly live staging demonstrations with direct WhatsApp feedback.'
    },
    '04': {
      input: 'Domain DNS access, deployment accounts, and final sign-off.',
      output: 'Production rollout, HTTPS/CSP hardening, full IP & source handover.',
      cadence: 'Launch verification plus 30-day post-launch defect warranty.'
    }
  };

  if (processCards.length > 0 && processInputEl && processOutputEl && processCadenceEl) {
    const selectPhase = (card) => {
      const phase = card.getAttribute('data-phase') || '01';
      processCards.forEach((c) => {
        const active = c === card;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      const info = phaseDetails[phase];
      if (info) {
        processInputEl.textContent = info.input;
        processOutputEl.textContent = info.output;
        processCadenceEl.textContent = info.cadence;
      }
    };
    processCards.forEach((card) => {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(card.classList.contains('is-active')));
      card.addEventListener('click', () => selectPhase(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPhase(card);
        }
      });
    });
  }

  // 6. Interactive Filter Controls (Services & Portfolio Attribution)
  document.querySelectorAll('[data-filter-bar]').forEach((bar) => {
    const targetSelector = bar.getAttribute('data-filter-target');
    const statusId = bar.getAttribute('data-filter-status');
    const statusEl = statusId ? document.getElementById(statusId) : null;
    const buttons = Array.from(bar.querySelectorAll('.filter-pill[data-filter]'));
    const items = targetSelector ? Array.from(document.querySelectorAll(targetSelector)) : [];

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

        let visible = 0;
        items.forEach((item) => {
          const cats = (item.getAttribute('data-category') || '').split(/\s+/);
          const show = filter === 'all' || cats.includes(filter);
          item.classList.toggle('is-filtered-out', !show);
          if (show) visible++;
        });
        if (statusEl) {
          statusEl.textContent = `Showing ${visible} of ${items.length}`;
        }
      });
    });
  });

  // 7. Subtle Cursor-Tracked Depth Sheen (desktop fine pointer only)
  if (!prefersReducedMotion && hasFinePointer) {
    document.querySelectorAll('.depth-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  // 8. Accessible FAQ Accordion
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
