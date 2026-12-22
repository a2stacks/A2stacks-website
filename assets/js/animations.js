/**
 * Interactive 3D & UI Engine:
 * - Orthographic 3D A² Stacked Assembly Canvas + SVG fallback (Explode, Pointer Steer, Scenario Modes, Pause/Play)
 * - Hero Architecture Scenario Tabs
 * - Interactive Process Stepper & Capability / Portfolio Filters
 * - CADLAB Real Screenshot + Interactive Preview Switcher & 3D Tilt Toggle
 * - Accessible FAQ Accordion & Subtle Depth Card Sheen
 */

export function initAnimations() {
  const reducedMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  const limitedDevice =
    Boolean(navigator.connection?.saveData) ||
    (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 3) ||
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency < 3);
  const canAnimate = () => !(reducedMotionQuery && reducedMotionQuery.matches) && !limitedDevice;
  const hasFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  // 1. Subtle Scroll Reveal (respects reduced-motion, never leaves sections hidden)
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0 && canAnimate() && 'IntersectionObserver' in window) {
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
      observer.disconnect();
      revealElements.forEach((el) => el.classList.add('is-visible', 'visible'));
    }, 1200);
  }

  // 2. Hero Interactive 3D A² Assembly Canvas & Scenario Switcher
  const assemblyCanvas = document.getElementById('assembly');
  const assemblyExplodeBtn = document.getElementById('assemblyExplodeBtn');
  const assemblyPauseBtn = document.getElementById('assemblyPauseBtn');
  const assemblyBadge = document.getElementById('assemblyCodeBadge');
  const scenarioTabs = Array.from(document.querySelectorAll('.arch-tab[role="tab"]'));

  let activeMode = -1; // -1 = A² 3-layer stack, 0 = Web, 1 = AI Agent, 2 = CRM
  let isExploded = false;
  let pulseBoost = 0;

  if (assemblyCanvas && window.IntersectionObserver && window.ResizeObserver) {
    import('./stack.js')
      .then(({ paint }) => mountAssembly(paint))
      .catch(() => {
        assemblyCanvas.hidden = true;
      });
  }

  function mountAssembly(paint) {
    const ctx = assemblyCanvas.getContext('2d');
    if (!ctx) return;

    const frame = assemblyCanvas.parentElement;
    const hero = frame?.closest('.hero');
    const contourField = hero?.querySelector('.hero-contours');
    let visible = false;
    let paused = false;
    let raf = 0;
    let prev = 0;
    let time = 0;
    let yaw = 0;
    let pitch = 0;
    let targetX = 0;
    let targetY = 0;
    let slowFrames = 0;
    let lowQuality = false;
    let pose = [0, 0, 0, 0];

    function size() {
      if (!frame) return;
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        limitedDevice || lowQuality ? 1 : window.innerWidth < 760 ? 1.5 : 2
      );
      const width = Math.min(1280, Math.round(frame.clientWidth * dpr));
      if (!width) return;
      assemblyCanvas.width = width;
      assemblyCanvas.height = Math.round((width * 492) / 640);
      ctx.setTransform(width / 640, 0, 0, width / 640, 0, 0);
      refresh();
    }

    function draw(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      const moving = canAnimate() && !paused && !lowQuality;
      if (assemblyPauseBtn) assemblyPauseBtn.hidden = !canAnimate() || lowQuality;

      const dt = prev ? Math.min(64, now - prev) : 16;
      if (moving) raf = requestAnimationFrame(draw);
      if (prev && moving && dt < (window.innerWidth < 760 ? 40 : 30)) return;
      prev = now;
      if (moving) time += dt;

      const damping = 1 - Math.exp(-dt / 140);
      yaw += (targetX - yaw) * damping;
      pitch += (targetY - pitch) * damping;
      const rect = frame.getBoundingClientRect();
      const scroll = frame.clientHeight ? Math.min(1, Math.max(0, -rect.top / frame.clientHeight)) : 0;
      const entrySpread = Math.max(0, 1 - time / 1100) ** 3;
      pulseBoost *= Math.exp(-dt / 350);

      const spreadTarget = (isExploded ? 26 : 0) + pulseBoost;
      if (moving) {
        pose = [
          time,
          yaw + Math.sin(time / 3200) * 0.035 - scroll * 0.14 - entrySpread * 0.3,
          pitch + scroll * 0.05,
          entrySpread * 38 + Math.sin(time / 1450) * 3 - scroll * 14 + spreadTarget
        ];
      } else {
        pose = [0, 0, 0, isExploded ? 26 : 0];
      }

      if (contourField && moving) {
        const [clock, turn, tilt] = pose;
        contourField.style.transform = `translate3d(${turn * 55}px, ${tilt * 85 + Math.sin(clock / 2600) * 14}px, 0)`;
      }

      const start = performance.now();
      paint(
        ctx,
        ...pose,
        activeMode,
        document.documentElement.getAttribute('data-theme') === 'light',
        !limitedDevice && !lowQuality
      );
      assemblyCanvas.classList.add('ready');

      if (moving && performance.now() - start > 24 && ++slowFrames >= 8) {
        lowQuality = true;
        size();
      }
    }

    function refresh() {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const ro = new ResizeObserver(size);

    function resume() {
      if (!frame) return;
      io.observe(frame);
      ro.observe(frame);
      size();
    }
    resume();

    hero?.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !canAnimate() || lowQuality || paused) return;
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2;
    });

    hero?.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
    });

    assemblyExplodeBtn?.addEventListener('click', () => {
      isExploded = !isExploded;
      activeMode = -1;
      if (assemblyBadge) assemblyBadge.textContent = isExploded ? 'A² // EXPLODED' : 'A² // 3D STACK';
      assemblyExplodeBtn.setAttribute('aria-pressed', String(isExploded));
      assemblyExplodeBtn.textContent = isExploded ? 'Compact Stack' : 'Explode Layers';
      pulseBoost = 10;
      refresh();
    });

    assemblyPauseBtn?.addEventListener('click', () => {
      paused = !paused;
      assemblyPauseBtn.setAttribute('aria-pressed', String(paused));
      assemblyPauseBtn.textContent = paused ? 'Play Motion' : 'Pause Motion';
      refresh();
    });

    // Expose refresh when tabs switch
    assemblyCanvas.addEventListener('a2stacks:mode-change', () => {
      pulseBoost = 14;
      refresh();
    });

    reducedMotionQuery?.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    document.addEventListener('a2stacks-theme-change', refresh);
    window.addEventListener('pagehide', () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      assemblyCanvas.width = assemblyCanvas.height = 0;
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) resume();
    });
  }

  // 3. Hero Architecture Scenario Tabs (keyboard arrows + updates 3D canvas mode)
  if (scenarioTabs.length > 0) {
    const activateTab = (tab, moveFocus = false) => {
      const targetId = tab.getAttribute('aria-controls');
      const modeAttr = tab.getAttribute('data-scene-mode');
      activeMode = modeAttr !== null ? Number(modeAttr) : -1;
      if (assemblyBadge) {
        const badges = { '-1': 'A² // 3D STACK', 0: 'A² // WEB', 1: 'A² // AI AGENT', 2: 'A² // CRM' };
        assemblyBadge.textContent = badges[String(activeMode)] || 'A² // 3D STACK';
      }
      scenarioTabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        const panel = document.getElementById(t.getAttribute('aria-controls') || '');
        if (panel) panel.hidden = panel.id !== targetId;
      });
      assemblyCanvas?.dispatchEvent(new CustomEvent('a2stacks:mode-change'));
      if (moveFocus) tab.focus();
    };

    scenarioTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          activateTab(scenarioTabs[(index + 1) % scenarioTabs.length], true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          activateTab(scenarioTabs[(index - 1 + scenarioTabs.length) % scenarioTabs.length], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTab(scenarioTabs[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTab(scenarioTabs[scenarioTabs.length - 1], true);
        }
      });
    });
  }

  // 4. CADLAB Interactive Preview Switcher (Real Screenshot + Architecture + Stack + 3D Tilt)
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
      <div class="cadlab-capture-wrap">
        <img src="/assets/photos/cadlab-home.jpg" width="1280" height="800" loading="lazy" decoding="async" alt="Live CADLAB corporate geospatial engineering homepage built by A2Stacks" class="cadlab-capture-img">
        <div class="cadlab-capture-caption">
          <span>Live Client Production &middot; cadlab.co.in</span>
          <a href="https://cadlab.co.in/" target="_blank" rel="noopener noreferrer" class="cadlab-capture-link">Open Live Site ↗</a>
        </div>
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

  function setCadlabView(viewKey) {
    if (!cadlabMockup || !mockViews[viewKey]) return;
    cadlabMockup.classList.toggle('is-capture', viewKey === 'overview');
    cadlabMockup.innerHTML = mockViews[viewKey];
  }

  reloadMockupBtn?.addEventListener('click', () => {
    const active = document.querySelector('.mock-tab-btn.active');
    const viewKey = active?.getAttribute('data-mock-view') || 'overview';
    setCadlabView(viewKey);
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
        setCadlabView(viewKey);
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
