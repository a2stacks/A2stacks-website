/**
 * A2Stacks Technologies — MASTER LUXURY INTERACTION & ANIMATION ENGINE
 * Senior Engineering Studio · Asutosh Sahu & Ananta Kishore Swain
 */

(function () {
  'use strict';

  const CONTACT_EMAIL = "a2stacksofficial@gmail.com";
  const CONTACT_PHONE = "+917978991323";
  const WHATSAPP_NUMBER = "917978991323";
  // Paste your free Web3Forms access key from https://web3forms.com to enable direct API email delivery
  const WEB3FORMS_ACCESS_KEY = "7ecadec3-ab3f-4d9a-a202-741cd59e4f60";

  /* ==========================================================================
     00. Ultra-Luxury Theme Engine (System Default, Smooth Physics, Luxury Palette)
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  const drawerThemeToggle = document.getElementById('drawerThemeToggle');
  const drawerThemeState = document.getElementById('drawerThemeState');
  const drawerThemeIcon = document.getElementById('drawerThemeIcon');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateThemeUI() {
    const isLight = document.documentElement.dataset.theme === 'light';

    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme');
      themeToggle.classList.toggle('is-light', isLight);
    }

    if (drawerThemeState) {
      drawerThemeState.textContent = isLight ? 'Cashmere Ivory' : 'Dark Obsidian';
    }
    if (drawerThemeIcon) {
      drawerThemeIcon.textContent = isLight ? '🌙' : '☀️';
    }
  }

  themeToggle?.addEventListener('click', () => window.a2stacksTheme?.toggle());
  drawerThemeToggle?.addEventListener('click', () => window.a2stacksTheme?.toggle());
  document.addEventListener('a2stacks-theme-change', updateThemeUI);
  updateThemeUI();

  /* ==========================================================================
     01. Interactive Dynamic Background Canvas (Constellation & Luxury Starfield)
     ========================================================================== */
  const canvas = document.getElementById('bgCanvas');
  if (canvas && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let particles = [];
    const particleCount = Math.min(Math.floor((width * height) / 18000), 75);
    const mouse = { x: null, y: null, radius: 140 };

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.size = Math.random() * 2 + 0.8;
        // 65% gold particles, 35% electric cyan particles
        this.isGold = Math.random() > 0.35;
        this.baseAlpha = Math.random() * 0.4 + 0.2;
        this.alpha = this.baseAlpha;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Screen boundary wrap
        if (this.x < 0) this.x = width;
        else if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        else if (this.y > height) this.y = 0;

        // Mouse proximity reaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const angle = Math.atan2(dy, dx);
            this.x -= Math.cos(angle) * force * 1.5;
            this.y -= Math.sin(angle) * force * 1.5;
            this.alpha = Math.min(this.baseAlpha + 0.4, 0.9);
          } else {
            this.alpha = this.baseAlpha;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        const isLight = document.body.classList.contains('light-theme');
        if (isLight) {
          if (this.isGold) {
            ctx.fillStyle = `rgba(184, 134, 45, ${this.alpha * 0.75})`;
            ctx.shadowColor = 'rgba(184, 134, 45, 0.3)';
          } else {
            ctx.fillStyle = `rgba(2, 132, 199, ${this.alpha * 0.7})`;
            ctx.shadowColor = 'rgba(2, 132, 199, 0.3)';
          }
        } else {
          if (this.isGold) {
            ctx.fillStyle = `rgba(217, 181, 109, ${this.alpha})`;
            ctx.shadowColor = 'rgba(217, 181, 109, 0.5)';
          } else {
            ctx.fillStyle = `rgba(56, 189, 248, ${this.alpha})`;
            ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';
          }
        }
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function connectParticles() {
      const maxDist = 120;
      const isLight = document.body.classList.contains('light-theme');
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.14 : 0.18);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            if (isLight) {
              ctx.strokeStyle = particles[i].isGold
                ? `rgba(184, 134, 45, ${alpha})`
                : `rgba(2, 132, 199, ${alpha})`;
            } else {
              ctx.strokeStyle = particles[i].isGold
                ? `rgba(217, 181, 109, ${alpha})`
                : `rgba(56, 189, 248, ${alpha})`;
            }
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }
    }

    let animationFrameId = null;
    let isRunning = false;

    function render() {
      if (window.innerWidth < 768) {
        ctx.clearRect(0, 0, width, height);
        isRunning = false;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connectParticles();
      animationFrameId = requestAnimationFrame(render);
    }

    function checkAnimationState() {
      if (window.innerWidth >= 768) {
        if (!isRunning) {
          isRunning = true;
          render();
        }
      } else {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
        ctx.clearRect(0, 0, width, height);
        isRunning = false;
      }
    }

    checkAnimationState();

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      checkAnimationState();
    });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  /* ==========================================================================
     02. Custom Luxury Trailing Cursor
     ========================================================================== */
  const customCursor = document.getElementById('customCursor');
  if (customCursor && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const dot = customCursor.querySelector('.cursor-dot');
    const ring = customCursor.querySelector('.cursor-ring');

    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dot) {
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
    });

    function renderCursor() {
      // Smooth interpolation for trailing outer ring
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (ring) {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Expand cursor over interactive elements
    const interactiveSelectors = 'a, button, input, select, textarea, .spotlight-card, [data-tilt]';
    document.querySelectorAll(interactiveSelectors).forEach((el) => {
      el.addEventListener('mouseenter', () => customCursor.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => customCursor.classList.remove('cursor-hover'));
    });
  }

  /* ==========================================================================
     03. Top Scroll Progress Indicator & Sticky Header Elevation
     ========================================================================== */
  const scrollProgressBar = document.getElementById('scrollProgress');
  const siteHeader = document.querySelector('.site-header');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = (scrollTop / (scrollHeight || 1)) * 100;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${progress}%`;
    }

    if (siteHeader) {
      if (scrollTop > 40) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
  }, { passive: true });

  /* ==========================================================================
     04. Mobile Navigation Drawer
     ========================================================================== */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = document.querySelectorAll('.drawer-item');

  function openDrawer() {
    mobileDrawer?.classList.add('open');
    menuToggle?.setAttribute('aria-expanded', 'true');
    mobileDrawer?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    mobileDrawer?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    mobileDrawer?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  menuToggle?.addEventListener('click', () => {
    if (mobileDrawer?.classList.contains('open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
      closeDrawer();
    }
  });

  /* ==========================================================================
     05. Hero Interactive 3D Tech Console (Terminal Typing & File Tabs)
     ========================================================================== */
  const consoleCode = document.getElementById('consoleCode');
  const consoleTabs = document.querySelectorAll('.console-tab');

  const fileContents = {
    architecture: [
      { ln: '01', html: '<span class="code-comment">// A2Stacks Core Enterprise Gateway</span>' },
      { ln: '02', html: '<span class="code-keyword">import</span> { createArchitecturalCore } <span class="code-keyword">from</span> <span class="code-str">"@a2stacks/core"</span>;' },
      { ln: '03', html: '<span class="code-keyword">const</span> studio = <span class="code-keyword">new</span> <span class="code-fn">A2StacksTechnologies</span>({ leadership: [<span class="code-str">"Asutosh"</span>, <span class="code-str">"Ananta"</span>] });' },
      { ln: '04', html: '<span class="code-keyword">export async function</span> <span class="code-fn">bootstrapSystem</span>() {' },
      { ln: '05', html: '  <span class="code-keyword">const</span> pipeline = <span class="code-keyword">await</span> studio.<span class="code-fn">deployHighPerformanceStack</span>();' },
      { ln: '06', html: '  <span class="code-keyword">return</span> pipeline.<span class="code-fn">streamTelemetry</span>({ targetLatency: <span class="code-str">"&lt;0.5s"</span> });' },
      { ln: '07', html: '}' }
    ],
    ai_agent: [
      { ln: '01', html: '<span class="code-comment"># Autonomous AI Workflow Agent</span>' },
      { ln: '02', html: '<span class="code-keyword">from</span> a2stacks_intelligence <span class="code-keyword">import</span> NeuralAgent, GeminiEngine' },
      { ln: '03', html: '<span class="code-keyword">class</span> <span class="code-fn">EnterpriseAgent</span>(NeuralAgent):' },
      { ln: '04', html: '    <span class="code-keyword">def</span> <span class="code-fn">__init__</span>(self, knowledge_base):' },
      { ln: '05', html: '        self.engine = GeminiEngine(model=<span class="code-str">"custom-finetuned"</span>)' },
      { ln: '06', html: '        self.orchestrate(realtime_sync=<span class="code-keyword">True</span>)' },
      { ln: '07', html: 'agent = <span class="code-fn">EnterpriseAgent</span>(dataset=<span class="code-str">"crm_vault"</span>)' }
    ],
    metrics: [
      { ln: '01', html: '<span class="code-comment">// Real-Time Studio Performance Telemetry</span>' },
      { ln: '02', html: '{' },
      { ln: '03', html: '  <span class="code-keyword">"senior_engineer_engagement"</span>: <span class="code-str">"100% Direct Access"</span>,' },
      { ln: '04', html: '  <span class="code-keyword">"architecture_standard"</span>: <span class="code-str">"Modular &amp; Maintainable"</span>,' },
      { ln: '05', html: '  <span class="code-keyword">"code_ownership"</span>: <span class="code-str">"100% Client IP Transfer"</span>,' },
      { ln: '06', html: '  <span class="code-keyword">"security"</span>: <span class="code-str">"HTTPS / CSP / Zero Lock-in"</span>' },
      { ln: '07', html: '}' }
    ]
  };

  let activeTab = 'architecture';
  let typingTimer = null;

  function renderTerminalLines(fileKey) {
    if (!consoleCode) return;
    clearTimeout(typingTimer);
    consoleCode.innerHTML = '';

    const lines = fileContents[fileKey] || fileContents.architecture;
    let currentLineIndex = 0;

    function addNextLine() {
      if (currentLineIndex < lines.length) {
        const item = lines[currentLineIndex];
        const lineEl = document.createElement('div');
        lineEl.className = 'code-line';
        lineEl.innerHTML = `
          <span class="code-ln">${item.ln}</span>
          <span class="code-txt">${item.html}</span>
        `;
        consoleCode.appendChild(lineEl);
        currentLineIndex++;
        typingTimer = setTimeout(addNextLine, 110);
      } else {
        // Append blinking cursor to last line
        const lastTxt = consoleCode.querySelector('.code-line:last-child .code-txt');
        if (lastTxt && !lastTxt.querySelector('.code-cursor')) {
          const cursor = document.createElement('span');
          cursor.className = 'code-cursor';
          lastTxt.appendChild(cursor);
        }
      }
    }
    addNextLine();
  }

  // Initial code render
  renderTerminalLines(activeTab);

  // Tab switching
  consoleTabs.forEach((tab) => {
    tab.addEventListener('click', function () {
      const file = this.getAttribute('data-file');
      if (file && file !== activeTab) {
        consoleTabs.forEach((t) => t.classList.remove('active'));
        this.classList.add('active');
        activeTab = file;
        renderTerminalLines(file);
      }
    });
  });

  /* ==========================================================================
     06. 3D Tilt Card Physics (Hero Console, Engineering Cards)
     ========================================================================== */
  const tiltCards = document.querySelectorAll('[data-tilt]');
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768) {
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -7;
        const rotateY = ((x - centerX) / centerX) * 7;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      });
    });
  }

  /* ==========================================================================
     07. Spotlight Mouse Glow Tracking for Cards
     ========================================================================== */
  const spotlightCards = document.querySelectorAll('.spotlight-card');
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768) {
    document.addEventListener('mousemove', (e) => {
      spotlightCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  /* ==========================================================================
     08. Animated Counter for Stats
     ========================================================================== */
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsTriggered = false;

  function runStatsCounter() {
    if (statsTriggered) return;
    statsTriggered = true;

    statNumbers.forEach((stat) => {
      const target = parseFloat(stat.getAttribute('data-target') || '0');
      const isDecimal = target % 1 !== 0;
      const padZero = stat.getAttribute('data-pad') === 'true';
      const duration = 1600;
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const easeVal = 1 - Math.pow(1 - progress, 3);
        const current = target * easeVal;

        if (isDecimal) {
          stat.textContent = current.toFixed(1);
        } else {
          const val = Math.floor(current);
          stat.textContent = padZero && val < 10 ? '0' + val : val;
        }

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          if (isDecimal) {
            stat.textContent = target.toFixed(1);
          } else {
            stat.textContent = padZero && target < 10 ? '0' + target : target;
          }
        }
      }
      requestAnimationFrame(update);
    });
  }

  /* ==========================================================================
     09. Scroll Reveal Animations (IntersectionObserver)
     ========================================================================== */
  const revealElements = document.querySelectorAll('.reveal');
  const statsConsole = document.querySelector('.hero-stats-wrapper, #statsConsole, .hero-stats-bar');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });
    revealElements.forEach((el) => revealObserver.observe(el));
    document.documentElement.classList.add('reveal-enabled');

    if (statsConsole) {
      const statsObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          runStatsCounter();
        }
      }, { threshold: 0.15 });
      statsObserver.observe(statsConsole);
    }
  }

  /* ==========================================================================
     10. CADLAB Mockup Interactive View Switcher & Live Iframe Engine
     ========================================================================== */
  const mockTabs = document.querySelectorAll('.mock-tab-btn');
  const cadlabMockup = document.getElementById('cadlabMockup');
  const reloadMockupBtn = document.getElementById('reloadMockupBtn');

  function scaleCadlabIframe() {
    const viewport = document.getElementById('mockupLiveViewport');
    const iframe = document.getElementById('cadlabLiveIframe');
    if (!viewport || !iframe) return;

    const targetWidth = 1200; // Virtual desktop resolution for CADLAB
    const containerWidth = viewport.clientWidth;
    const containerHeight = viewport.clientHeight || 330;

    if (containerWidth <= 0) return;

    const scale = containerWidth / targetWidth;
    iframe.style.width = targetWidth + 'px';
    iframe.style.height = Math.round(containerHeight / scale) + 'px';
    iframe.style.transform = `scale(${scale})`;
  }

  let cadlabLoadTimeout;
  function loadCadlabIframe(reload = false) {
    const iframe = document.getElementById('cadlabLiveIframe');
    const loader = document.getElementById('mockupLoader');
    if (!iframe || (!reload && iframe.hasAttribute('src'))) return;

    const url = new URL(iframe.dataset.src);
    if (reload) url.searchParams.set('t', Date.now());
    loader?.classList.remove('is-loaded');
    clearTimeout(cadlabLoadTimeout);
    function finishLoading() {
      loader?.classList.add('is-loaded');
      scaleCadlabIframe();
    }
    iframe.onload = () => {
      clearTimeout(cadlabLoadTimeout);
      finishLoading();
    };
    iframe.src = url.href;
    scaleCadlabIframe();
    cadlabLoadTimeout = setTimeout(finishLoading, 3500);
  }

  reloadMockupBtn?.addEventListener('click', () => {
    const activeTab = document.querySelector('.mock-tab-btn.active');
    const viewKey = activeTab?.getAttribute('data-mock-view') || 'overview';
    if (mockViews[viewKey] && cadlabMockup) {
      cadlabMockup.innerHTML = mockViews[viewKey];
    }
  });

  window.addEventListener('resize', scaleCadlabIframe);
  window.addEventListener('load', scaleCadlabIframe);
  if (window.ResizeObserver) {
    const vp = document.getElementById('mockupLiveViewport');
    if (vp) {
      new ResizeObserver(scaleCadlabIframe).observe(vp);
    }
  }

  if (cadlabMockup && 'IntersectionObserver' in window) {
    const mockupObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadCadlabIframe();
    });
    mockupObserver.observe(cadlabMockup);
  }

  const mockViews = {
    live: `
      <div class="mockup-live-viewport" id="mockupLiveViewport">
        <div class="mockup-iframe-loader" id="mockupLoader">
          <div class="loader-spinner"></div>
          <span>Connecting to live cadlab.co.in...</span>
        </div>
        <iframe 
          data-src="https://cadlab.co.in/"
          id="cadlabLiveIframe" 
          class="mockup-live-iframe"
          title="CadlaB | Geospatial Intelligence &amp; Engineering Live Site"
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        ></iframe>
      </div>
    `,
    overview: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span>.co.in</span></span>
        <div class="mock-nav-links">
          <span>HOME</span>
          <span>CAPABILITIES</span>
          <span>ABOUT</span>
          <span class="mock-cta">CONSULT</span>
        </div>
      </div>
      <div class="mock-hero-layout">
        <div class="mock-hero-text">
          <div class="mock-kicker">ENGINEERING &amp; DIGITAL DESIGN</div>
          <h4 class="mock-heading">Ideas Into<br><em>Tangible Reality.</em></h4>
          <p class="mock-copy">State-of-the-art computational modeling, design optimization, and digital engineering services.</p>
          <div class="mock-btn-row">
            <a href="https://cadlab.co.in" target="_blank" rel="noopener noreferrer" class="mock-btn gold" style="text-decoration:none;">Visit cadlab.co.in ↗</a>
            <a href="/case-studies#cadlab" class="mock-btn outline" style="text-decoration:none;">Read Case Study</a>
          </div>
        </div>
        <div class="mock-hero-graphic">
          <div class="wireframe-cube"></div>
          <div class="pulse-node-1"></div>
          <div class="pulse-node-2"></div>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>STATUS: LIVE PRODUCTION</span>
        <span>ARCHITECTURE: RESPONSIVE</span>
        <span>CLIENT: CADLAB.CO.IN</span>
      </div>
    `,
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
        <span>DOMAIN: CADLAB.CO.IN</span>
        <span>DESIGN: BESPOKE UI</span>
        <span>STATUS: DEPLOYED</span>
      </div>
    `,
    tech: `
      <div class="mock-inner-nav">
        <span class="mock-logo">CADLAB<span> // STACK</span></span>
        <span class="mock-cta">MODERN ARTIFACT</span>
      </div>
      <div class="mock-tech-list" style="padding: 14px 0; display: flex; flex-direction: column; gap: 8px; font-family: var(--font-mono); font-size: 11px;">
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Frontend Core:</span>
          <span style="color: #fff;">Semantic HTML5 & Modern CSS Grid</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Interaction Engine:</span>
          <span style="color: #fff;">Vanilla ES6+ Hardware Accelerated</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Asset Optimization:</span>
          <span style="color: #fff;">Modern WebP & Compressed Vectors</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between;">
          <span style="color: var(--gold-primary);">Cloud Delivery:</span>
          <span style="color: #fff;">High-Speed Global Edge CDN</span>
        </div>
      </div>
      <div class="mock-footer-strip">
        <span>ZERO JAVASCRIPT BLOAT</span>
        <span>PURE ARCHITECTURAL EFFICIENCY</span>
      </div>
    `
  };

  mockTabs.forEach((tab) => {
    tab.addEventListener('click', function () {
      const viewKey = this.getAttribute('data-mock-view');
      if (viewKey && mockViews[viewKey] && cadlabMockup) {
        mockTabs.forEach((t) => t.classList.remove('active'));
        this.classList.add('active');
        cadlabMockup.classList.toggle('has-live-frame', viewKey === 'live');
        cadlabMockup.innerHTML = mockViews[viewKey];
        if (viewKey === 'live') loadCadlabIframe();
      }
    });
  });

  /* ==========================================================================
     11. Interactive FAQ Accordion
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');

    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close all other items for clean single-view accordion
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('active');
          const otherTrigger = other.querySelector('.faq-trigger');
          const otherContent = other.querySelector('.faq-content');
          otherTrigger?.setAttribute('aria-expanded', 'false');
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

  /* ==========================================================================
     12. Service Selection Link Router (Pre-fill contact form from card)
     ========================================================================== */
  const requestedService = new URLSearchParams(location.search).get('service');
  const serviceSelect = document.getElementById('userService');
  if (serviceSelect && Array.from(serviceSelect.options).some(option => option.value === requestedService)) {
    serviceSelect.value = requestedService;
  }

  const serviceActionLinks = document.querySelectorAll('[data-select-service]');
  const userServiceSelect = document.getElementById('userService');

  serviceActionLinks.forEach((link) => {
    link.addEventListener('click', function () {
      const targetService = this.getAttribute('data-select-service');
      if (userServiceSelect && targetService) {
        userServiceSelect.value = targetService;
        // Visual highlight feedback
        userServiceSelect.style.borderColor = 'var(--gold-primary)';
        userServiceSelect.style.boxShadow = '0 0 15px var(--gold-glow)';
        setTimeout(() => {
          userServiceSelect.style.borderColor = '';
          userServiceSelect.style.boxShadow = '';
        }, 2000);
      }
    });
  });

  /* ==========================================================================
     13. Budget Tier Interactive Buttons
     ========================================================================== */
  const budgetPills = document.querySelectorAll('.budget-pill');
  const budgetInput = document.getElementById('budgetInput');

  budgetPills.forEach((pill) => {
    pill.addEventListener('click', function () {
      budgetPills.forEach((p) => p.classList.remove('active'));
      this.classList.add('active');
      const val = this.getAttribute('data-budget') || 'Starter / MVP';
      if (budgetInput) budgetInput.value = val;
    });
  });

  /* ==========================================================================
     14. Toast Notification Engine
     ========================================================================== */
  const toastContainer = document.getElementById('toastContainer');

  function showToast(message, icon = '✦') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';

    const iconSpan = document.createElement('span');
    iconSpan.style.color = 'var(--gold-primary)';
    iconSpan.textContent = icon;

    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;

    toast.appendChild(iconSpan);
    toast.appendChild(msgSpan);
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }

  /* ==========================================================================
     15. Copy Email to Clipboard
     ========================================================================== */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      showToast('Official email copied to clipboard!', '✓');
    } catch {
      // Fallback
      showToast(CONTACT_EMAIL, '✉');
    }
  });

  /* ==========================================================================
     16. Contact Form Transmission Suite (Email & WhatsApp Dual Engine)
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');
  const whatsappSubmitBtn = document.getElementById('whatsappSubmitBtn');
  const chooseEmailBtn = document.getElementById('chooseEmailBtn');
  const chooseWhatsAppBtn = document.getElementById('chooseWhatsAppBtn');
  const dispatchChannelInput = document.getElementById('dispatchChannelInput');
  const submitBtnText = document.getElementById('submitBtnText');
  const submitBtn = document.getElementById('submitBtn');
  const formHintText = document.getElementById('formHintText');
  const contactDraft = document.getElementById('contactDraft');
  const contactDraftTitle = document.getElementById('contactDraftTitle');
  const contactDraftLink = document.getElementById('contactDraftLink');
  const contactDraftGmail = document.getElementById('contactDraftGmail');
  const contactDraftCopy = document.getElementById('contactDraftCopy');
  const contactDraftStatus = document.getElementById('contactDraftStatus');
  const contactDraftText = document.getElementById('contactDraftText');

  const formStatusPanel = document.getElementById('formStatusPanel');
  const formStatusTitle = document.getElementById('formStatusTitle');
  const formStatusMessage = document.getElementById('formStatusMessage');
  const formStatusActions = document.getElementById('formStatusActions');
  const retrySubmitBtn = document.getElementById('retrySubmitBtn');
  const fallbackMailtoLink = document.getElementById('fallbackMailtoLink');
  const formLoadedAt = Date.now();
  let lastSuccessfulSubmitAt = 0;
  let lastPendingPayload = null;

  function setDispatchChannel(channel) {
    if (dispatchChannelInput) dispatchChannelInput.value = channel;
    const isWa = channel === 'whatsapp';
    chooseEmailBtn?.classList.toggle('active', !isWa);
    chooseWhatsAppBtn?.classList.toggle('active', isWa);
    chooseEmailBtn?.setAttribute('aria-pressed', String(!isWa));
    chooseWhatsAppBtn?.setAttribute('aria-pressed', String(isWa));

    if (submitBtnText) {
      submitBtnText.textContent = isWa ? 'Send via WhatsApp' : 'Send Project Inquiry';
    }
    if (submitBtn) {
      submitBtn.classList.toggle('button-whatsapp-active', isWa);
    }
    if (formHintText) {
      formHintText.textContent = isWa
        ? 'Formats your project brief and opens WhatsApp directly.'
        : 'Submits directly to our engineering team. Expect a response within 12 business hours.';
    }
  }

  function setFormStatus(state, title, message, mailtoUrl = '') {
    if (!formStatusPanel) return;
    formStatusPanel.classList.remove('is-loading', 'is-success', 'is-error');
    if (state) formStatusPanel.classList.add(`is-${state}`);
    if (formStatusTitle) formStatusTitle.textContent = title;
    if (formStatusMessage) formStatusMessage.textContent = message;
    if (formStatusActions) {
      formStatusActions.hidden = state !== 'error';
    }
    if (fallbackMailtoLink && mailtoUrl) {
      fallbackMailtoLink.href = mailtoUrl;
    }
    formStatusPanel.hidden = false;
  }

  function validateInquiryData(data) {
    if (!data.name || data.name.length < 2) {
      return { field: 'userName', error: 'Please enter your name or organization (at least 2 characters).' };
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!data.email || !emailRe.test(data.email)) {
      return { field: 'userEmail', error: 'Please enter a valid email address.' };
    }
    if (!data.service || data.service === 'General Project Consultation') {
      const sel = document.getElementById('userService');
      if (sel && !sel.value) {
        return { field: 'userService', error: 'Please select the primary capability required.' };
      }
    }
    if (!data.message || data.message.length < 10) {
      return { field: 'userMessage', error: 'Please share a brief project overview (at least 10 characters).' };
    }
    if (Date.now() - formLoadedAt < 2500) {
      return { field: null, error: 'Please take a moment to review your inquiry before submitting.' };
    }
    if (lastSuccessfulSubmitAt && Date.now() - lastSuccessfulSubmitAt < 15000) {
      return { field: null, error: 'Your inquiry was just received. Please wait a few seconds before sending another.' };
    }
    return null;
  }

  chooseEmailBtn?.addEventListener('click', () => setDispatchChannel('email'));
  chooseWhatsAppBtn?.addEventListener('click', () => setDispatchChannel('whatsapp'));

  function getFormData() {
    if (!contactForm) return null;
    const formData = new FormData(contactForm);
    return {
      name: formData.get('name')?.toString().trim() || '',
      email: formData.get('email')?.toString().trim() || '',
      phone: formData.get('phone')?.toString().trim() || '',
      service: formData.get('service')?.toString().trim() || 'General Project Consultation',
      budget: formData.get('budget')?.toString().trim() || 'Flexible / TBD',
      message: formData.get('message')?.toString().trim() || '',
      channel: dispatchChannelInput?.value || 'email',
      botcheck: Boolean(contactForm.querySelector('input[name="botcheck"]')?.checked)
    };
  }

  function openContactDraft({ text, url, label, gmailUrl }) {
    contactDraftText.value = text;
    contactDraftText.hidden = true;
    contactDraftStatus.textContent = 'Review the draft and send it in the app you choose.';
    contactDraftLink.href = url;
    contactDraftLink.textContent = label;
    contactDraftLink.target = gmailUrl ? '_self' : '_blank';
    contactDraftGmail.hidden = !gmailUrl;
    if (gmailUrl) contactDraftGmail.href = gmailUrl;
    contactDraft.hidden = false;
    contactDraftTitle.focus();
    contactDraftLink.click();
  }

  contactDraftCopy?.addEventListener('click', async () => {
    const text = contactDraftText.value;
    try {
      await navigator.clipboard.writeText(text);
      if (contactDraftText.value === text) contactDraftStatus.textContent = 'Draft copied.';
    } catch {
      if (contactDraftText.value !== text) return;
      contactDraftStatus.textContent = 'Copy the draft from the selected text below.';
      contactDraftText.hidden = false;
      contactDraftText.focus();
      contactDraftText.select();
    }
  });

  function sendViaWhatsApp(data) {
    let waText;
    const hasData = data && (
      (data.name && data.name.trim() !== '') || 
      (data.message && data.message.trim() !== '') || 
      (data.service && data.service !== 'General Project Consultation') ||
      (data.phone && data.phone.trim() !== '')
    );

    if (hasData) {
      waText = 
`*PROJECT INQUIRY — a2stacks technologies*
-----------------------------------------
*Client / Org:* ${data.name || 'Anonymous Client'}
*Email:* ${data.email || 'N/A'}
*Phone:* ${data.phone || 'N/A'}
*Service Required:* ${data.service}
*Estimated Scope / Budget:* ${data.budget}
*Project Overview:*
${data.message || 'Ready to discuss requirements with your engineers.'}
-----------------------------------------
_Prepared on a2stacks.com_`;
    } else {
      waText = "Hello a2stacks technologies, I would like to discuss a project with your engineers.";
    }

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    openContactDraft({ text: waText, url: waUrl, label: 'Open WhatsApp' });
  }

  function buildMailtoFallback(data) {
    const subject = encodeURIComponent(`Project Brief: ${data.name} // A2Stacks Technologies`);
    const bodyContent =
`PROJECT INITIATION BRIEF // A2Stacks Technologies
-----------------------------------------
Client Name / Org : ${data.name}
Email Address     : ${data.email}
Phone / WhatsApp  : ${data.phone || 'Not specified'}
Required Scope    : ${data.service}
Budget Tier       : ${data.budget}

PROJECT REQUIREMENTS & VISION:
${data.message}

-----------------------------------------
Prepared for A2Stacks Technologies
Senior Engineers: Asutosh Sahu & Ananta Kishore Swain`;
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyContent)}`;
  }

  async function submitToWeb3Forms(data) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Project Brief: ${data.name} // A2Stacks Technologies`,
        from_name: 'A2Stacks Website',
        name: data.name,
        email: data.email,
        phone: data.phone || 'Not specified',
        service: data.service,
        budget: data.budget,
        message: data.message,
        botcheck: data.botcheck
      })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Submission rejected (${res.status})`);
    }
    return json;
  }

  async function sendViaEmail(data) {
    const validationError = validateInquiryData(data);
    if (validationError) {
      setFormStatus('error', 'Check Your Details', validationError.error, buildMailtoFallback(data));
      showToast(validationError.error, '⚠');
      if (validationError.field) {
        document.getElementById(validationError.field)?.focus();
      }
      return;
    }

    if (data.botcheck) {
      setFormStatus('error', 'Submission Blocked', 'Automated spam submission detected.');
      return;
    }

    lastPendingPayload = data;
    const mailtoUrl = buildMailtoFallback(data);

    if (submitBtn) submitBtn.disabled = true;
    if (submitBtnText) submitBtnText.textContent = 'Sending Inquiry...';
    setFormStatus('loading', 'Transmitting Inquiry...', 'Validating and delivering your project brief to our engineering team.');

    try {
      let delivered = false;
      let serverFallbackNeeded = false;

      // 1. Try production Vercel API endpoint (/api/inquiries) first
      try {
        const apiRes = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        });
        const apiJson = await apiRes.json().catch(() => ({}));
        if (apiRes.ok && apiJson.ok) {
          delivered = true;
        } else if (apiRes.status === 404 || (apiRes.status === 503 && apiJson.code === 'SERVER_EMAIL_NOT_CONFIGURED')) {
          serverFallbackNeeded = true;
        } else {
          throw new Error(apiJson.error || `Server error (${apiRes.status})`);
        }
      } catch (apiErr) {
        if (apiErr.name === 'TypeError') {
          serverFallbackNeeded = true;
        } else if (!serverFallbackNeeded) {
          throw apiErr;
        }
      }

      // 2. Fallback to direct Web3Forms API if server endpoint is unconfigured/offline
      if (!delivered && serverFallbackNeeded) {
        if (!WEB3FORMS_ACCESS_KEY) {
          throw new Error('No inquiry delivery endpoint is currently configured.');
        }
        await submitToWeb3Forms(data);
        delivered = true;
      }

      if (!delivered) {
        throw new Error('Inquiry could not be confirmed by the delivery service.');
      }

      lastSuccessfulSubmitAt = Date.now();
      lastPendingPayload = null;
      contactForm?.reset();
      if (contactDraft) contactDraft.hidden = true;
      setFormStatus(
        'success',
        'Inquiry Received',
        `Thank you, ${data.name}. Your brief has been delivered to our senior engineers. Expect a response within 12 business hours.`
      );
      showToast('Inquiry received! Our engineers will respond within 12 business hours.', '✓');
    } catch (err) {
      setFormStatus(
        'error',
        'Delivery Failed — Please Retry',
        `${err.message || 'Network or service error occurred.'} Your details are preserved above—click Retry Submission or open your email app.`,
        mailtoUrl
      );
      showToast('Inquiry delivery failed. You can retry or send via email app.', '⚠');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitBtnText) {
        submitBtnText.textContent = dispatchChannelInput?.value === 'whatsapp' ? 'Send via WhatsApp' : 'Send Project Inquiry';
      }
    }
  }

  retrySubmitBtn?.addEventListener('click', () => {
    const payload = lastPendingPayload || getFormData();
    if (payload) sendViaEmail(payload);
  });

  // Form Submit Handler (respects selected dispatch channel)
  contactForm?.addEventListener('submit', function (e) {
    e.preventDefault();
    const data = getFormData();
    if (!data) return;

    if (data.channel === 'whatsapp') {
      sendViaWhatsApp(data);
    } else {
      sendViaEmail(data);
    }
  });

  // Dedicated Direct WhatsApp Button (works instantly without requiring form fields)
  whatsappSubmitBtn?.addEventListener('click', function (e) {
    e.preventDefault();
    const data = getFormData();
    sendViaWhatsApp(data);
  });
  const contactFallback = document.getElementById('contactFallback');
  if (contactForm) {
    contactForm.hidden = false;
    if (contactFallback) {
      contactFallback.hidden = true;
    }
  }

  /* ==========================================================================
     17. Live IST Clock (Odisha, India) & Year Update
     ========================================================================== */
  const istClock = document.getElementById('istClock');
  const currentYear = document.getElementById('currentYear');

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear().toString();
  }

  function updateISTClock() {
    if (!istClock) return;
    try {
      const now = new Date();
      const options = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      const formatter = new Intl.DateTimeFormat([], options);
      istClock.textContent = `${formatter.format(now)} IST`;
    } catch {
      istClock.textContent = 'ODISHA (IST)';
    }
  }
  updateISTClock();
  setInterval(updateISTClock, 1000);

  /* ==========================================================================
     17b. Back to Top Smooth Navigation Handler
     ========================================================================== */
  const backToTopBtn = document.getElementById('backToTop');
  backToTopBtn?.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  });

  /* ==========================================================================
     17c. Mobile Collapsible Accordions (Capabilities & Engineering Pipeline)
     ========================================================================== */
  const expandServicesBtn = document.getElementById('expandServicesBtn');
  const servicesGrid = document.getElementById('servicesGrid');
  if (expandServicesBtn && servicesGrid) {
    expandServicesBtn.addEventListener('click', function () {
      const isExpanded = servicesGrid.classList.toggle('is-expanded');
      const textSpan = expandServicesBtn.querySelector('span:first-child');
      const arrowSpan = expandServicesBtn.querySelector('.arrow') || expandServicesBtn.querySelector('span:last-child');
      if (textSpan) {
        textSpan.textContent = isExpanded ? 'Show Fewer Capabilities' : 'View All 8 Capabilities';
      }
      if (arrowSpan) {
        arrowSpan.textContent = isExpanded ? '▴' : '▾';
      }
    });
  }

  const expandProjectsBtn = document.getElementById('expandProjectsBtn');
  const pipelineSection = document.querySelector('.pipeline-section');
  if (expandProjectsBtn && pipelineSection) {
    expandProjectsBtn.addEventListener('click', function () {
      const isExpanded = pipelineSection.classList.toggle('is-expanded');
      const textSpan = expandProjectsBtn.querySelector('span:first-child');
      const arrowSpan = expandProjectsBtn.querySelector('.arrow') || expandProjectsBtn.querySelector('span:last-child');
      if (textSpan) {
        textSpan.textContent = isExpanded ? 'Collapse Projects' : 'View Full Engineering Portfolio (6 Projects)';
      }
      if (arrowSpan) {
        arrowSpan.textContent = isExpanded ? '▴' : '▾';
      }
    });
  }

  /* ==========================================================================
     18. Active Navigation Highlighting on Scroll (ScrollSpy) & Mascot Advisor
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links .nav-item');

  // Real-time client session intelligence state
  const userActivity = {
    currentSection: 'hero',
    visitedSections: new Set(['hero']),
    timeOnSite: 0,
    serviceInterests: [],
    lastCardClicked: null,
    hasInteractedWithBot: false
  };

  // Live session timer
  setInterval(() => {
    userActivity.timeOnSite++;
  }, 1000);

  // Track service card clicks & hovers across the website
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('click', () => {
      const title = card.querySelector('.service-title')?.textContent?.trim();
      if (title) {
        userActivity.lastCardClicked = title;
        if (!userActivity.serviceInterests.includes(title)) {
          userActivity.serviceInterests.push(title);
        }
      }
    });
  });

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 160;
      const sectionHeight = section.offsetHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id') || '';
      }
    });

    navItems.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });

    if (current) {
      userActivity.currentSection = current;
      userActivity.visitedSections.add(current);
      if (typeof updateSpeechBubble === 'function') {
        updateSpeechBubble(current);
      }
    }
  }, { passive: true });

  /* ==========================================================================
     19. Intelligent AI Assistant, Mascot Companion & Context Engine
     ========================================================================== */
  const botTrigger = document.getElementById('botTrigger');
  const wavingArm = document.getElementById('wavingArm');
  const aaChatbotWindow = document.getElementById('aaChatbotWindow');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatResetBtn = document.getElementById('chatResetBtn');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  const botSpeechBubble = document.getElementById('botSpeechBubble');
  const bubbleText = document.getElementById('bubbleText');
  const bubbleEmoji = document.getElementById('bubbleEmoji');
  const bubbleCloseBtn = document.getElementById('bubbleCloseBtn');
  const chatChips = document.querySelectorAll('.chat-chip');

  // Section advisor prompts
  const sectionAdvisorData = {
    hero: {
      emoji: '👋',
      text: "Hello! Looking to engineer an ambitious website, CRM, or AI system? Let's talk!"
    },
    about: {
      emoji: '💡',
      text: "Wondering what makes our independent studio different? Ask me why direct engineer access matters!"
    },
    services: {
      emoji: '⚡',
      text: "Exploring our 8 core capabilities? Ask me which architecture fits your business!"
    },
    work: {
      emoji: '🚀',
      text: "Reviewing CADLAB? Ask me about its clean responsive architecture and live deployment!"
    },
    process: {
      emoji: '🛠',
      text: "Curious how our 4-phase execution blueprint guarantees timely delivery?"
    },
    founders: {
      emoji: '🤝',
      text: "Meet Asutosh Sahu & Ananta Kishore Swain! Ask me about their technical backgrounds and engineering roles."
    },
    engineers: {
      emoji: '🤝',
      text: "Meet Asutosh Sahu & Ananta Kishore Swain! Ask me about their technical backgrounds and engineering roles."
    },
    faq: {
      emoji: '❓',
      text: "Got questions about code ownership, timelines, or pricing? I have the answers!"
    },
    contact: {
      emoji: '✨',
      text: "Ready to discuss your project? I can help you draft your brief or connect on WhatsApp!"
    }
  };

  let currentAdvisorSection = 'hero';
  let isBubbleDismissed = false;
  let isChatOpen = false;

  function triggerMascotWave() {
    if (!wavingArm) return;
    wavingArm.style.animation = 'none';
    void wavingArm.offsetWidth;
    wavingArm.style.animation = 'handWaveAnim 1.2s ease-in-out 3';
    setTimeout(() => {
      wavingArm.style.animation = 'handWaveAnim 2.5s ease-in-out infinite';
    }, 3600);
  }

  function updateSpeechBubble(sectionId) {
    if (!botSpeechBubble || isBubbleDismissed || isChatOpen) return;
    if (sectionAdvisorData[sectionId] && sectionId !== currentAdvisorSection) {
      currentAdvisorSection = sectionId;
      const data = sectionAdvisorData[sectionId];

      botSpeechBubble.classList.add('bubble-hidden');
      setTimeout(() => {
        if (bubbleEmoji) bubbleEmoji.textContent = data.emoji;
        if (bubbleText) bubbleText.textContent = data.text;
        botSpeechBubble.classList.remove('bubble-hidden');
        triggerMascotWave();
      }, 350);
    }
  }

  bubbleCloseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    isBubbleDismissed = true;
    botSpeechBubble?.classList.add('bubble-hidden');
  });

  botSpeechBubble?.addEventListener('click', () => {
    openChatWindow();
  });

  // Dynamic Context-Aware Greeting Generator
  function getContextualGreeting() {
    const sec = userActivity.currentSection || 'hero';
    const lastService = userActivity.lastCardClicked || (userActivity.serviceInterests.length > 0 ? userActivity.serviceInterests[userActivity.serviceInterests.length - 1] : null);

    if (lastService) {
      return {
        text: `👋 I noticed you were exploring **${lastService}**!\nWe engineer custom high-performance builds with sub-second speed, zero monthly per-seat SaaS lock-in, and 100% source code ownership.\n\nTell me your requirements or say *"autofill form"* and I will prepare your project brief right now!`,
        actions: [
          { label: '⚡ Auto-fill Form for This', action: 'service', value: lastService },
          { label: '💬 Direct WhatsApp', action: 'whatsapp', isWa: true },
          { label: '🚀 View CADLAB Work', action: 'scroll', value: '#work' }
        ]
      };
    }

    if (sec === 'services') {
      return {
        text: `⚡ You are currently exploring our **Capabilities & Services**!\nAre you looking for a bespoke website, custom CRM/ERP workflow, or autonomous AI integrations?\n\nYou can chat with me or say *"my name is..., email..., phone..."* and I will automatically populate our project form on this page for you!`,
        actions: [
          { label: '🌐 Website Architecture', action: 'service', value: 'Website design & development' },
          { label: '📊 Custom CRM / ERP', action: 'service', value: 'Custom CRM system' },
          { label: '🤖 Autonomous AI Agents', action: 'service', value: 'AI chatbot' },
          { label: '📱 Android Applications', action: 'service', value: 'Android application' }
        ]
      };
    }

    if (sec === 'work') {
      return {
        text: `🚀 Reviewing our **CADLAB** flagship case study?\nWe built CADLAB's corporate web presence with clean responsive layouts and modern typography.\n\nWould you like a similar digital footprint for your brand?`,
        actions: [
          { label: 'Inspect CADLAB Live ↗', action: 'cadlab' },
          { label: '✍️ Request Similar Build', action: 'scroll', value: '#contact' },
          { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
        ]
      };
    }

    if (sec === 'founders' || sec === 'engineers') {
      return {
        text: `🤝 Meet our senior engineers: **Asutosh Sahu** (Lead Software Architect & Head of Engineering) and **Ananta Kishore Swain** (Lead AI & Systems Engineer).\n\nWhen you partner with A2Stacks Technologies, you collaborate directly with senior technical leads from day one — zero junior account managers.\n\nReady to discuss your technical architecture?`,
        actions: [
          { label: 'Book Kickoff Call 💬', action: 'whatsapp', isWa: true },
          { label: '✍️ Submit Project Brief', action: 'scroll', value: '#contact' },
          { label: "Ananta's GitHub ↗", action: 'link', value: 'https://github.com/ananta12-d' },
          { label: "Asutosh's GitHub ↗", action: 'link', value: 'https://github.com/Asutosh-0/' }
        ]
      };
    }

    if (sec === 'process') {
      return {
        text: `🛠 You're checking our **4-Phase Execution Blueprint**: Discovery ➔ Architecture ➔ Full-Stack Build ➔ Launch & Support.\n\nWe provide weekly milestone demonstrations and 100% intellectual property ownership.\n\nNeed a timeline or milestone quote for your scope?`,
        actions: [
          { label: '⏱ Ask Timelines', action: 'query', value: 'What are your project timelines?' },
          { label: '💰 Ask Pricing & Tiers', action: 'query', value: 'How does your pricing work?' },
          { label: '✍️ Start Project Brief', action: 'scroll', value: '#contact' }
        ]
      };
    }

    if (sec === 'faq') {
      return {
        text: `❓ Exploring our **Frequently Asked Questions**?\nIf you have questions about code ownership, timelines, AI integration, or pricing models, ask me right here!`,
        actions: [
          { label: 'Code & IP Ownership?', action: 'query', value: 'Do we own the source code?' },
          { label: 'AI Integration Scope?', action: 'query', value: 'Can you integrate AI into our existing system?' },
          { label: 'Agency vs Studio?', action: 'query', value: 'Why choose an independent studio over an agency?' }
        ]
      };
    }

    if (sec === 'contact') {
      return {
        text: `✨ Ready to bring your vision to life?\nYou can fill the Project Initiation Form right here on this page, or **tell me in chat** your name, phone, email, and requirements — I'll automatically fill the form for you and help you dispatch it via WhatsApp or Email!`,
        actions: [
          { label: '📲 Transmit on WhatsApp', action: 'whatsapp', isWa: true },
          { label: '👀 View Project Form', action: 'scroll', value: '#contact' },
          { label: '⚡ Auto-fill Example', action: 'query', value: 'Autofill form: Name Rohit, email rohit@domain.com, phone 9876543210, service Website design, budget Growth tier' }
        ]
      };
    }

    return {
      text: `Hello! I am the **A2Stacks Guided Assistant** — here to help you navigate our engineering studio led by **Asutosh Sahu** & **Ananta Kishore Swain**.\n\nI can point you to our technical capabilities, answer common project questions, or **help pre-fill your project inquiry form** from what you type here!\n\nHow can I help with your project today?`,
      actions: [
        { label: '⚡ Explore Capabilities', action: 'scroll', value: '#services' },
        { label: '🚀 CADLAB Case Study', action: 'scroll', value: '#work' },
        { label: '👤 Senior Engineers', action: 'scroll', value: '#engineers' },
        { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
      ]
    };
  }

  function openChatWindow() {
    isChatOpen = true;
    aaChatbotWindow?.classList.add('open');
    aaChatbotWindow?.setAttribute('aria-hidden', 'false');
    botTrigger?.classList.add('chat-open');
    botTrigger?.setAttribute('aria-expanded', 'true');
    botSpeechBubble?.classList.add('bubble-hidden');

    // Adaptively initialize with active section context if fresh
    if (!userActivity.hasInteractedWithBot) {
      initChatConversation();
    }

    if (chatInput) {
      setTimeout(() => chatInput.focus(), 250);
    }
  }

  function closeChatWindow() {
    isChatOpen = false;
    aaChatbotWindow?.classList.remove('open');
    aaChatbotWindow?.setAttribute('aria-hidden', 'true');
    botTrigger?.classList.remove('chat-open');
    botTrigger?.setAttribute('aria-expanded', 'false');
  }

  botTrigger?.addEventListener('click', () => {
    if (isChatOpen) {
      closeChatWindow();
    } else {
      openChatWindow();
    }
  });

  chatCloseBtn?.addEventListener('click', closeChatWindow);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isChatOpen) {
      closeChatWindow();
    }
  });

  // Client brief memory store
  let lastExtractedBrief = null;

  function flashFormElement(el) {
    if (!el) return;
    el.classList.remove('field-autofilled');
    void el.offsetWidth;
    el.classList.add('field-autofilled');
    setTimeout(() => {
      el.classList.remove('field-autofilled');
    }, 3800);
  }

  // Natural Language Entity Extractor
  function extractInquiryEntities(rawText) {
    const text = rawText.trim();
    const entities = {
      name: null,
      email: null,
      phone: null,
      service: null,
      budget: null,
      message: null,
      isAutoFillIntent: false
    };

    if (/autofill|fill\s+(?:the\s+)?form|populate\s+(?:the\s+)?form|add\s+data|put\s+(?:it\s+)?in\s+form|send\s+form/i.test(text)) {
      entities.isAutoFillIntent = true;
    }

    // 1. Email extraction
    const emailMatch = text.match(/\b([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/);
    if (emailMatch) {
      entities.email = emailMatch[1];
    }

    // 2. Phone extraction (at least 10 digits)
    const phoneMatch = text.match(/(?:\+?91[\s-]?)?[6789]\d{9}\b|\b(?:\+?\d{1,3}[\s-]?)?\(?\d{3,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/);
    if (phoneMatch) {
      const cleanPhone = phoneMatch[0].trim();
      if (cleanPhone.replace(/\D/g, '').length >= 10) {
        entities.phone = cleanPhone;
      }
    }

    // 3. Name extraction
    const nameExplicit = text.match(/(?:my name is|i am|i'm|name[:=\s]+)\s*([A-Za-z\s]{2,25})(?=[,\.\n]|$|\band\b|\bwith\b|\bemail\b|\bphone\b|\bcontact\b|\blooking\b|\bneed\b|\bfor\b)/i);
    if (nameExplicit) {
      entities.name = nameExplicit[1].trim();
    }

    // 4. Service mapping
    const serviceMap = [
      { key: /web(?:site)?(?:\s+design|\s+development|\s+architecture)?|landing\s+page|frontend/i, val: 'Website design & development' },
      { key: /portfolio|creator\s+site|personal\s+brand/i, val: 'Portfolio website' },
      { key: /crm|erp|customer\s+management|pipeline|lead\s+routing/i, val: 'Custom CRM system' },
      { key: /dashboard|analytics|kpi/i, val: 'AI-integrated dashboard' },
      { key: /ai\s+chatbot|bot|agent|llm|copilot/i, val: 'AI chatbot' },
      { key: /enterprise\s+software|web\s+software|inventory|billing/i, val: 'Web software' },
      { key: /android|mobile\s+app|apk|play\s+store/i, val: 'Android application' },
      { key: /r&d|mvp|prototype|audit|bespoke/i, val: 'Something else' }
    ];

    for (const item of serviceMap) {
      if (item.key.test(text)) {
        entities.service = item.val;
        break;
      }
    }

    // 5. Budget mapping
    if (/starter|mvp|basic|small|15k|20k|25k/i.test(text)) {
      entities.budget = 'Starter / MVP';
    } else if (/growth|custom|medium|40k|50k|60k|75k/i.test(text)) {
      entities.budget = 'Growth / Custom';
    } else if (/enterprise|scale|large|1l|1\s*lakh|2l|2\s*lakh/i.test(text)) {
      entities.budget = 'Enterprise Scale';
    } else if (/flexible|tbd|not\s+sure/i.test(text)) {
      entities.budget = 'Flexible / TBD';
    }

    // 6. Message extraction
    let cleanedMessage = text;
    if (entities.email) cleanedMessage = cleanedMessage.replace(entities.email, '');
    if (entities.phone) cleanedMessage = cleanedMessage.replace(entities.phone, '');
    cleanedMessage = cleanedMessage
      .replace(/(?:my name is|i am|i'm|name[:=\s]+)\s*[A-Za-z\s]{2,25}/gi, '')
      .replace(/autofill|fill\s+(?:the\s+)?form|populate/gi, '')
      .replace(/email[:=\s]+/gi, '')
      .replace(/phone[:=\s]+|whatsapp[:=\s]+/gi, '')
      .replace(/budget[:=\s]+(?:starter|growth|enterprise|flexible|custom|mvp|scale)/gi, '')
      .replace(/service[:=\s]+[A-Za-z\s]+/gi, '')
      .replace(/[,;:]+/g, ' ')
      .trim();

    if (cleanedMessage.length > 5) {
      entities.message = cleanedMessage;
    } else {
      entities.message = 'Client submitted project brief via A2Stacks Intelligent Digital Assistant.';
    }

    return entities;
  }

  // Populate page form fields directly
  function populatePageForm(entities) {
    let populatedCount = 0;
    const nameEl = document.getElementById('userName');
    const emailEl = document.getElementById('userEmail');
    const phoneEl = document.getElementById('userPhone');
    const serviceEl = document.getElementById('userService');
    const budgetInput = document.getElementById('budgetInput');
    const messageEl = document.getElementById('userMessage');

    if (entities.name && nameEl) {
      nameEl.value = entities.name;
      flashFormElement(nameEl);
      populatedCount++;
    }
    if (entities.email && emailEl) {
      emailEl.value = entities.email;
      flashFormElement(emailEl);
      populatedCount++;
    }
    if (entities.phone && phoneEl) {
      phoneEl.value = entities.phone;
      flashFormElement(phoneEl);
      populatedCount++;
    }
    if (entities.service && serviceEl) {
      serviceEl.value = entities.service;
      flashFormElement(serviceEl);
      populatedCount++;
    }
    if (entities.budget && budgetInput) {
      budgetInput.value = entities.budget;
      document.querySelectorAll('.budget-pill').forEach(pill => {
        if (pill.getAttribute('data-budget')?.toLowerCase().includes(entities.budget.toLowerCase().split(' ')[0])) {
          pill.classList.add('active');
          flashFormElement(pill);
        } else {
          pill.classList.remove('active');
        }
      });
      populatedCount++;
    }
    if (entities.message && messageEl) {
      messageEl.value = entities.message;
      flashFormElement(messageEl);
      populatedCount++;
    }

    lastExtractedBrief = {
      name: nameEl?.value || entities.name || 'Valued Client',
      email: emailEl?.value || entities.email || '',
      phone: phoneEl?.value || entities.phone || '',
      service: serviceEl?.value || entities.service || 'General Project Consultation',
      budget: budgetInput?.value || entities.budget || 'Flexible / TBD',
      message: messageEl?.value || entities.message || 'Ready to discuss requirements'
    };

    return populatedCount;
  }

  // Action Click Handler inside Bot Messages
  function handleActionClick(actionType, val) {
    if (actionType === 'scroll') {
      const targetEl = document.querySelector(val);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth < 768) {
          closeChatWindow();
        }
      }
    } else if (actionType === 'cadlab') {
      window.open('https://cadlab.co.in', '_blank', 'noopener,noreferrer');
    } else if (actionType === 'link') {
      window.open(val, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'whatsapp') {
      const text = encodeURIComponent("Hello A2Stacks Technologies, I would like to discuss a project.");
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'service') {
      const sel = document.getElementById('userService');
      if (sel && val) {
        sel.value = val;
        flashFormElement(sel);
      }
      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
      if (window.innerWidth < 768) {
        closeChatWindow();
      }
    } else if (actionType === 'transmit_whatsapp') {
      const data = lastExtractedBrief || getFormData();
      if (data && data.name) {
        sendViaWhatsApp(data);
      } else {
        const text = encodeURIComponent("Hello A2Stacks Technologies, I would like to discuss a project.");
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
      }
    } else if (actionType === 'transmit_email') {
      const data = lastExtractedBrief || getFormData();
      if (data && data.name) {
        sendViaEmail(data);
      } else {
        const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Project Inquiry // A2Stacks Technologies")}`;
        window.open(mailtoUrl, '_blank', 'noopener,noreferrer');
      }
    } else if (actionType === 'view_form') {
      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
      const wrap = document.querySelector('.form-wrapper');
      if (wrap) flashFormElement(wrap);
      if (window.innerWidth < 768) {
        closeChatWindow();
      }
    } else if (actionType === 'query') {
      handleUserSubmit(val);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSafeBotText(rawText) {
    let safe = escapeHtml(rawText);
    safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#00f0ff;text-decoration:underline;">$1</a>');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  }

  // Append Message Helper (XSS-Safe)
  function appendMessage(sender, text, actions = []) {
    if (!chatMessages) return;

    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg ${sender === 'user' ? 'user' : 'bot'}`;

    const avatarEl = document.createElement('div');
    avatarEl.className = 'msg-avatar';
    if (sender === 'bot') {
      avatarEl.innerHTML = `<svg width="18" height="18" viewBox="0 0 48 48" fill="none"><path d="M24 38L8 30L24 22L40 30L24 38Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.2)"/><path d="M24 28L8 20L24 12L40 20L24 28Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.3)"/><path d="M24 18L12 12L24 6L36 12L24 18Z" stroke="#00f0ff" stroke-width="3.5" fill="rgba(0,240,255,0.4)"/><circle cx="24" cy="12" r="3" fill="#00f0ff"/></svg>`;
    } else {
      avatarEl.textContent = 'YOU';
    }

    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'msg-bubble';

    const textDiv = document.createElement('div');
    if (sender === 'user') {
      textDiv.textContent = text;
    } else {
      textDiv.innerHTML = formatSafeBotText(text);
    }
    bubbleEl.appendChild(textDiv);

    if (actions && actions.length > 0) {
      const actionsRow = document.createElement('div');
      actionsRow.className = 'msg-actions-row';
      actions.forEach(act => {
        const btn = document.createElement('button');
        btn.type = 'button';
        let btnCls = 'msg-action-btn';
        if (act.isWa || act.action === 'transmit_whatsapp') btnCls += ' wa-btn';
        if (act.action === 'transmit_email') btnCls += ' email-btn';
        if (act.action === 'view_form') btnCls += ' view-form-btn';
        btn.className = btnCls;
        btn.textContent = act.label;
        btn.addEventListener('click', function () {
          handleActionClick(act.action, act.value || '');
        });
        actionsRow.appendChild(btn);
      });
      bubbleEl.appendChild(actionsRow);
    }

    msgEl.appendChild(avatarEl);
    msgEl.appendChild(bubbleEl);
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Typing Indicator Helper
  function showTypingIndicator() {
    if (!chatMessages) return null;
    const indicator = document.createElement('div');
    indicator.className = 'chat-msg bot typing-wrapper';
    indicator.id = 'botTypingIndicator';
    indicator.innerHTML = `
      <div class="msg-avatar"><svg width="18" height="18" viewBox="0 0 48 48" fill="none"><path d="M24 38L8 30L24 22L40 30L24 38Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.2)"/><path d="M24 28L8 20L24 12L40 20L24 28Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.3)"/><path d="M24 18L12 12L24 6L36 12L24 18Z" stroke="#00f0ff" stroke-width="3.5" fill="rgba(0,240,255,0.4)"/><circle cx="24" cy="12" r="3" fill="#00f0ff"/></svg></div>
      <div class="bot-typing-dots">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return indicator;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('botTypingIndicator');
    indicator?.remove();
  }

  // Comprehensive Knowledge Base
  const knowledgeBase = [
    {
      keywords: ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good evening', 'who are you', 'what are you', 'about you'],
      reply: "Hello! I am the **A2Stacks Guided Assistant** — your interactive guide to our senior engineering studio. Led by **Asutosh Sahu** (Lead Software Architect & Head of Engineering) and **Ananta Kishore Swain** (Lead AI & Systems Engineer), we craft bespoke websites, custom CRM systems, AI-powered automation, and native Android apps.\n\nHow can I help with your project today?",
      actions: [
        { label: '⚡ Our Capabilities', action: 'scroll', value: '#services' },
        { label: '🚀 CADLAB Case Study', action: 'cadlab' },
        { label: '👤 Senior Engineers', action: 'scroll', value: '#engineers' },
        { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['service', 'services', 'capabilities', 'what do you do', 'what can you do', 'offer', 'disciplines', 'build'],
      reply: "We offer 8 core engineering disciplines designed for performance and scale:\n\n• **01. Website Architecture**: High-speed, luxury, conversion-tuned websites.\n• **02. Executive Portfolios**: Distinctive digital footprints for industry leaders.\n• **03. Custom CRM & ERP**: Tailored business workflow engines without monthly SaaS fees.\n• **04. AI Dashboards**: Real-time KPI control rooms with predictive analytics.\n• **05. Autonomous AI Chatbots**: 24/7 intelligent domain-trained agents.\n• **06. Enterprise Software**: Inventory, operations, and custom internal SaaS.\n• **07. Android Applications**: Native touch UI with offline sync resilience.\n• **08. Bespoke R&D**: Custom MVP prototyping and architecture audits.",
      actions: [
        { label: 'View Capabilities Grid ↗', action: 'scroll', value: '#services' },
        { label: 'Start Project Enquiry ✍️', action: 'scroll', value: '#contact' },
        { label: 'Direct WhatsApp 💬', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['website', 'web design', 'landing page', 'redesign', 'frontend', 'responsive', 'seo'],
      reply: "Our websites are engineered with semantic HTML5, modern CSS3, and clean JavaScript. We focus on:\n\n• **Fast loading speeds** with lean, unbloated assets\n• **Technical SEO foundations** (metadata, schema, XML sitemaps)\n• **Custom brand design** tailored to your business\n• **Fluid mobile & desktop responsiveness**",
      actions: [
        { label: 'Select Website Service ✍️', action: 'service', value: 'Website design & development' },
        { label: 'Inspect CADLAB Case Study ↗', action: 'cadlab' }
      ]
    },
    {
      keywords: ['crm', 'erp', 'software', 'business software', 'inventory', 'management', 'workflow', 'pipeline'],
      reply: "Instead of paying \$50/month per user for generic CRMs that don't match how your team works, we engineer **custom CRM and ERP software** shaped exactly to your operations.\n\n• **Zero recurring per-user license fees**\n• **Automated lead routing & pipeline tracking**\n• **Custom invoicing, GST & inventory sync**\n• **Role-based security permissions & full data privacy**",
      actions: [
        { label: 'Select Custom CRM ✍️', action: 'service', value: 'Custom CRM system' },
        { label: 'Discuss Your Workflow 💬', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['ai', 'chatbot', 'bot', 'artificial intelligence', 'llm', 'gemini', 'openai', 'agent', 'automation'],
      reply: "We build state-of-the-art AI into everyday business tools:\n\n• **Domain-Trained Chatbots** (just like me!) that handle support & qualify leads 24/7\n• **Autonomous Workflow Agents** for document processing & data entry\n• **AI Analytics Dashboards** powered by Gemini and custom vector databases\n• **WhatsApp AI Bots** integrated into your company database",
      actions: [
        { label: 'Select AI Integration ✍️', action: 'service', value: 'AI chatbot' },
        { label: 'Chat with Engineers 💬', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['portfolio', 'personal website', 'creator', 'executive', 'personal brand'],
      reply: "We design commanding, cinematic portfolio platforms for consultants, executives, and creative directors looking to establish undeniable industry authority with fluid typography and interactive 3D physics.",
      actions: [
        { label: 'Select Portfolio Service ✍️', action: 'service', value: 'Portfolio website' }
      ]
    },
    {
      keywords: ['android', 'app', 'apps', 'mobile', 'apk', 'play store', 'ios', 'smartphone'],
      reply: "We develop high-performance Android applications featuring intuitive interfaces, smooth native gestures, background data synchronization, and resilient offline capabilities.",
      actions: [
        { label: 'Select Android Service ✍️', action: 'service', value: 'Android application' }
      ]
    },
    {
      keywords: ['cadlab', 'case study', 'portfolio work', 'proof', 'past project', 'client'],
      reply: "Our featured client project is **CADLAB** ([cadlab.co.in](https://cadlab.co.in)), where we engineered the corporate web architecture, brand positioning, and responsive frontend.\n\nYou can also explore our full engineering case studies including Creative Techno College, Student Zone Android App, and NyayaVakil AI.",
      actions: [
        { label: 'Visit CADLAB Live ↗', action: 'cadlab' },
        { label: 'Jump to Case Studies Section', action: 'scroll', value: '#work' }
      ]
    },
    {
      keywords: ['founder', 'founders', 'asutosh', 'ananta', 'sahu', 'swain', 'team', 'who made', 'leadership', 'engineers', 'profiles', 'github', 'linkedin'],
      reply: "**A2Stacks Technologies** is driven directly by senior software architects and engineers:\n\n• **Asutosh Sahu** (Lead Software Architect & Head of Engineering Dept)\n  Specialties: Full-Stack Architecture · Distributed Systems · Enterprise Software\n  Projects: Creative Techno College Web & Creative Student Zone Android App\n  Profiles: [LinkedIn](https://www.linkedin.com/in/asutosh-sahu-b3219426b/) · [GitHub](https://github.com/Asutosh-0/)\n\n• **Ananta Kishore Swain** (Lead AI & Systems Engineer)\n  Specialties: Autonomous AI Workflows · Systems Integration · Cloud Infrastructure\n  Projects: NyayaVakil AI Co-Pilot, CTC Staff Management System (SMS), AI Academic Success Tracker & NeuroTraceAI\n  Profiles: [LinkedIn](https://www.linkedin.com/in/ananta-kishore-swain-6282472bb/) · [GitHub](https://github.com/ananta12-d) · [Portfolio](https://ananta-portfolio-beta.vercel.app/)\n\nYou collaborate directly with senior technical leads from day one — zero junior account managers.",
      actions: [
        { label: 'Meet Senior Engineers ↗', action: 'scroll', value: '#engineers' },
        { label: "Ananta's LinkedIn ↗", action: 'link', value: 'https://www.linkedin.com/in/ananta-kishore-swain-6282472bb/' },
        { label: "Ananta's GitHub ↗", action: 'link', value: 'https://github.com/ananta12-d' },
        { label: "Asutosh's LinkedIn ↗", action: 'link', value: 'https://www.linkedin.com/in/asutosh-sahu-b3219426b/' },
        { label: "Asutosh's GitHub ↗", action: 'link', value: 'https://github.com/Asutosh-0/' }
      ]
    },
    {
      keywords: ['time', 'timeline', 'how long', 'duration', 'weeks', 'delivery', 'schedule', 'turnaround', 'fast'],
      reply: "Our typical execution timelines:\n\n• **High-Impact Corporate Websites**: 2 to 4 weeks\n• **Custom CRM & Enterprise Software**: 4 to 8 weeks\n• **AI Chatbots & Integrations**: 2 to 5 weeks\n• **Rapid MVPs & Prototypes**: 2 to 3 weeks\n\nWe provide weekly milestone demonstrations and live staging links throughout the build.",
      actions: [
        { label: 'Our 4-Phase Blueprint ↗', action: 'scroll', value: '#process' },
        { label: 'Book Kickoff Call 💬', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['price', 'pricing', 'cost', 'how much', 'budget', 'quote', 'rate', 'fee', 'charges', 'packages'],
      reply: "Because all our builds are tailored to your exact requirements, our pricing is shaped by scope, complexity, and timeline. We offer transparent, milestone-based pricing with zero hidden fees:\n\n• **Starter / MVP Tier**: For high-impact websites & landing pages\n• **Growth / Custom Tier**: For custom CRM software & automated workflows\n• **Enterprise Scale**: For full-stack platforms with AI integration\n\nShare a few details in our project form or on WhatsApp, and we will send a formal proposal within 12 hours!",
      actions: [
        { label: 'Open Project Builder ✍️', action: 'scroll', value: '#contact' },
        { label: 'Quick WhatsApp Quote 💬', action: 'whatsapp', isWa: true }
      ]
    },
    {
      keywords: ['ownership', 'intellectual property', 'ip', 'code', 'license', 'lock-in', 'contract', 'rights'],
      reply: "**You retain 100% intellectual property ownership.** Upon final project completion, all source code, database architectures, and design assets belong entirely to you with zero vendor lock-in.",
      actions: [
        { label: 'Read FAQ Section ↗', action: 'scroll', value: '#faq' }
      ]
    },
    {
      keywords: ['contact', 'email', 'phone', 'whatsapp', 'call', 'address', 'location', 'office', 'where are you', 'odisha', 'angul', 'bhubaneswar', 'bharatpur'],
      reply: "Direct engineering communication channels:\n\n• **Email**: a2stacksofficial@gmail.com\n• **Call / WhatsApp**: +91 79789 91323\n• **Operational Hubs**: Angul, Odisha · Bharatpur, Bhubaneswar, Odisha\n\nWe guarantee a direct engineering response within 12 business hours!",
      actions: [
        { label: 'Chat on WhatsApp 💬', action: 'whatsapp', isWa: true },
        { label: 'Fill Inquiry Form ✍️', action: 'scroll', value: '#contact' }
      ]
    },
    {
      keywords: ['hire', 'start', 'book', 'collaborate', 'work with you', 'proposal', 'kickoff', 'meet'],
      reply: "We are currently accepting select commissions for this quarter! Let's get started:\n\n1. Use our Project Initiation Suite on this page to share your scope\n2. Message our engineers directly on WhatsApp at **+91 79789 91323** for an immediate response.",
      actions: [
        { label: 'Go to Project Form ✍️', action: 'scroll', value: '#contact' },
        { label: 'WhatsApp Instant Brief 💬', action: 'whatsapp', isWa: true }
      ]
    }
  ];

  function findBotReply(userQuery) {
    const q = userQuery.toLowerCase().trim();

    for (const item of knowledgeBase) {
      for (const kw of item.keywords) {
        if (q.includes(kw)) {
          return { reply: item.reply, actions: item.actions || [] };
        }
      }
    }

    return {
      reply: "That sounds like a distinctive and intriguing project requirement! While I am trained on A2Stacks Technologies' core disciplines, our engineering leads **Asutosh Sahu** and **Ananta Kishore Swain** specialize in solving custom technical puzzles.\n\nWould you like me to connect you with them directly on WhatsApp or prepare a project brief?",
      actions: [
        { label: 'Connect on WhatsApp 💬', action: 'whatsapp', isWa: true },
        { label: 'Fill Project Form ✍️', action: 'scroll', value: '#contact' },
        { label: 'Explore Capabilities ↗', action: 'scroll', value: '#services' }
      ]
    };
  }

  function handleUserSubmit(queryText) {
    const text = queryText || chatInput?.value?.trim();
    if (!text) return;

    if (chatInput) chatInput.value = '';

    userActivity.hasInteractedWithBot = true;

    // Append user message
    appendMessage('user', text);

    // Show typing indicator
    showTypingIndicator();

    const responseDelay = Math.floor(Math.random() * 200) + 350;

    setTimeout(() => {
      removeTypingIndicator();

      const lower = text.toLowerCase().trim();

      // Check for direct dispatch triggers
      if (/^(?:send|open|transmit|direct)\s*(?:on\s*)?whatsapp$/i.test(lower) || lower === 'whatsapp') {
        const data = lastExtractedBrief || getFormData();
        if (data && data.name) {
          sendViaWhatsApp(data);
          appendMessage('bot', `📲 **WhatsApp draft ready.** Open the draft and send it to **+91 79789 91323**.`);
          return;
        }
      }
      if (/^(?:send|open|mail|transmit)\s*(?:via\s*)?(?:email|mail)$/i.test(lower) || lower === 'email') {
        const data = lastExtractedBrief || getFormData();
        if (data && data.name) {
          sendViaEmail(data);
          appendMessage('bot', `✉️ **Email brief formatted!** Opening your mail client addressed to **${CONTACT_EMAIL}**.`);
          return;
        }
      }

      // Check for entity extraction & auto-fill
      const entities = extractInquiryEntities(text);
      if (entities.email || entities.phone || entities.isAutoFillIntent || (entities.name && (entities.service || entities.budget))) {
        populatePageForm(entities);
        const nameVal = entities.name || document.getElementById('userName')?.value || 'Valued Partner';
        const emailVal = entities.email || document.getElementById('userEmail')?.value || 'Not specified';
        const phoneVal = entities.phone || document.getElementById('userPhone')?.value || 'Not specified';
        const serviceVal = entities.service || document.getElementById('userService')?.value || 'Website design & development';
        const budgetVal = entities.budget || document.getElementById('budgetInput')?.value || 'Growth / Custom';

        const replyMsg = `✨ **I have automatically populated your Project Initiation Form on the page!**\n\n• **Client:** ${nameVal}\n• **Email:** ${emailVal}\n• **Phone:** ${phoneVal}\n• **Scope:** ${serviceVal}\n• **Budget:** ${budgetVal}\n• **Overview:** ${entities.message}\n\nYou can review the glowing fields in the form on the page, or transmit this brief to leadership directly right now:`;

        appendMessage('bot', replyMsg, [
          { label: '📲 Transmit via WhatsApp Now', action: 'transmit_whatsapp', isWa: true },
          { label: '✉️ Transmit via Email Now', action: 'transmit_email' },
          { label: '👀 View Form on Page', action: 'view_form' }
        ]);
        return;
      }

      const botResponse = findBotReply(text);
      appendMessage('bot', botResponse.reply, botResponse.actions);
    }, responseDelay);
  }

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserSubmit();
  });

  // Quick Chips click handler
  chatChips.forEach(chip => {
    chip.addEventListener('click', function () {
      const chipKey = this.getAttribute('data-chip');
      const chipQueries = {
        services: "What services do you offer?",
        cadlab: "Tell me about your CADLAB project",
        timelines: "What is your project timeline?",
        pricing: "How does your pricing work?",
        founders: "Who are the senior engineers?",
        engineers: "Who are the senior engineers?",
        ai: "Can you build AI agents for our business?",
        whatsapp: "I want to chat with your engineers on WhatsApp"
      };

      const query = chipQueries[chipKey] || this.textContent.trim();
      handleUserSubmit(query);
    });
  });

  // Reset Conversation
  function initChatConversation() {
    if (!chatMessages) return;
    chatMessages.innerHTML = '';
    const greeting = getContextualGreeting();
    appendMessage(
      'bot',
      greeting.text,
      greeting.actions
    );
  }

  chatResetBtn?.addEventListener('click', () => {
    userActivity.hasInteractedWithBot = false;
    initChatConversation();
  });

  // Initialize conversation once on load
  initChatConversation();

})();

