/**
 * Visual Animations, Background Canvas, Cursor, 3D Tilt, Spotlight,
 * Hero Terminal Simulator, Counters, Reveal Observer, CADLAB Mockup & FAQ.
 */

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Background Constellation Canvas (paused on < 768px, hidden tabs, or reduced-motion)
  const canvas = document.getElementById('bgCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const particles = [];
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
        this.isGold = Math.random() > 0.35;
        this.baseAlpha = Math.random() * 0.4 + 0.2;
        this.alpha = this.baseAlpha;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0) this.x = width;
        else if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        else if (this.y > height) this.y = 0;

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
          ctx.fillStyle = this.isGold
            ? `rgba(184, 134, 45, ${this.alpha * 0.75})`
            : `rgba(2, 132, 199, ${this.alpha * 0.7})`;
          ctx.shadowColor = this.isGold ? 'rgba(184, 134, 45, 0.3)' : 'rgba(2, 132, 199, 0.3)';
        } else {
          ctx.fillStyle = this.isGold ? `rgba(217, 181, 109, ${this.alpha})` : `rgba(56, 189, 248, ${this.alpha})`;
          ctx.shadowColor = this.isGold ? 'rgba(217, 181, 109, 0.5)' : 'rgba(56, 189, 248, 0.5)';
        }
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    for (let i = 0; i < particleCount; i++) particles.push(new Particle());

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
              ctx.strokeStyle = particles[i].isGold ? `rgba(184, 134, 45, ${alpha})` : `rgba(2, 132, 199, ${alpha})`;
            } else {
              ctx.strokeStyle = particles[i].isGold ? `rgba(217, 181, 109, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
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
      if (window.innerWidth < 768 || document.hidden) {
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
      if (window.innerWidth >= 768 && !document.hidden) {
        if (!isRunning) {
          isRunning = true;
          render();
        }
      } else {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
        if (window.innerWidth < 768) ctx.clearRect(0, 0, width, height);
        isRunning = false;
      }
    }

    checkAnimationState();
    document.addEventListener('visibilitychange', checkAnimationState);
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

  // 2. Custom Luxury Trailing Cursor (stops rAF when idle to avoid continuous DOM updates)
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  if (cursorDot && cursorRing && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = -100,
      mouseY = -100,
      ringX = -100,
      ringY = -100;
    let cursorRaf = null;
    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) {
        cursorRaf = requestAnimationFrame(animateRing);
      } else {
        cursorRaf = null;
      }
    }
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
      if (!cursorRaf) cursorRaf = requestAnimationFrame(animateRing);
    });
    document
      .querySelectorAll('a, button, .service-card, .founder-card, .faq-trigger, input, select, textarea')
      .forEach((el) => {
        el.addEventListener('mouseenter', () => {
          cursorRing.classList.add('hover-active');
          cursorDot.classList.add('hover-active');
        });
        el.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('hover-active');
          cursorDot.classList.remove('hover-active');
        });
      });
  }

  // 3. Hero Interactive 3D Tech Console
  const consoleCode = document.getElementById('consoleCode');
  const consoleTabs = document.querySelectorAll('.console-tab');
  const codeSnippets = {
    architecture: [
      { ln: '01', html: '<span class="code-comment">// A2Stacks Core Architecture Engine</span>' },
      {
        ln: '02',
        html: '<span class="code-keyword">import</span> { <span class="code-fn">PerformanceCore</span>, <span class="code-fn">EdgeDeploy</span> } <span class="code-keyword">from</span> <span class="code-str">"@a2stacks/sdk"</span>;'
      },
      {
        ln: '03',
        html: '<span class="code-keyword">export async function</span> <span class="code-fn">architectSystem</span>(clientVision) {'
      },
      {
        ln: '04',
        html: '  <span class="code-keyword">const</span> stack = <span class="code-keyword">await</span> <span class="code-fn">PerformanceCore</span>.init({ latency: <span class="code-str">"&lt; 25ms"</span> });'
      },
      {
        ln: '05',
        html: '  <span class="code-keyword">return</span> stack.deploy({ ownership: <span class="code-str">"100% Client IP"</span> });'
      },
      { ln: '06', html: '}' },
      { ln: '07', html: '<span class="code-comment">// Status: Production Ready // Zero Bloat</span>' }
    ],
    ai_agent: [
      { ln: '01', html: '<span class="code-comment"># Autonomous Domain AI Agent Workflow</span>' },
      {
        ln: '02',
        html: '<span class="code-keyword">from</span> a2stacks.ai <span class="code-keyword">import</span> NeuralAgent, GeminiEngine'
      },
      {
        ln: '03',
        html: '<span class="code-keyword">class</span> <span class="code-fn">EnterpriseAgent</span>(NeuralAgent):'
      },
      {
        ln: '04',
        html: '    <span class="code-keyword">def</span> <span class="code-fn">__init__</span>(self, knowledge_base):'
      },
      { ln: '05', html: '        self.engine = GeminiEngine(model=<span class="code-str">"custom-finetuned"</span>)' },
      { ln: '06', html: '        self.orchestrate(realtime_sync=<span class="code-keyword">True</span>)' },
      {
        ln: '07',
        html: 'agent = <span class="code-fn">EnterpriseAgent</span>(dataset=<span class="code-str">"crm_vault"</span>)'
      }
    ],
    metrics: [
      { ln: '01', html: '<span class="code-comment">// Real-Time Studio Performance Telemetry</span>' },
      { ln: '02', html: '{' },
      {
        ln: '03',
        html: '  <span class="code-keyword">"senior_engineer_engagement"</span>: <span class="code-str">"100% Direct Access"</span>,'
      },
      {
        ln: '04',
        html: '  <span class="code-keyword">"architecture_standard"</span>: <span class="code-str">"Modular &amp; Maintainable"</span>,'
      },
      {
        ln: '05',
        html: '  <span class="code-keyword">"code_ownership"</span>: <span class="code-str">"100% Client IP Transfer"</span>,'
      },
      {
        ln: '06',
        html: '  <span class="code-keyword">"security"</span>: <span class="code-str">"HTTPS / CSP / Zero Lock-in"</span>'
      },
      { ln: '07', html: '}' }
    ]
  };

  let activeTab = 'architecture';
  let typingTimer = null;

  function renderTerminalLines(fileKey) {
    if (!consoleCode) return;
    if (typingTimer) clearTimeout(typingTimer);
    const lines = codeSnippets[fileKey] || codeSnippets.architecture;
    consoleCode.innerHTML = '';
    if (prefersReducedMotion) {
      lines.forEach((line) => {
        const lineEl = document.createElement('div');
        lineEl.className = 'code-line';
        lineEl.innerHTML = `<span class="line-num">${line.ln}</span><span class="line-content">${line.html}</span>`;
        consoleCode.appendChild(lineEl);
      });
      return;
    }
    let i = 0;
    (function appendNextLine() {
      if (i < lines.length) {
        const lineEl = document.createElement('div');
        lineEl.className = 'code-line';
        lineEl.style.opacity = '0';
        lineEl.style.transform = 'translateX(-8px)';
        lineEl.style.transition = 'all 0.25s ease';
        lineEl.innerHTML = `<span class="line-num">${lines[i].ln}</span><span class="line-content">${lines[i].html}</span>`;
        consoleCode.appendChild(lineEl);
        requestAnimationFrame(() => {
          lineEl.style.opacity = '1';
          lineEl.style.transform = 'translateX(0)';
        });
        i++;
        typingTimer = setTimeout(appendNextLine, 120);
      }
    })();
  }

  renderTerminalLines(activeTab);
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

  // 4. 3D Tilt & Spotlight Glow (desktop fine pointer only, disabled for reduced-motion)
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const rotateX = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -7;
        const rotateY = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 7;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });

    const spotlightCards = document.querySelectorAll('.spotlight-card');
    document.addEventListener('mousemove', (e) => {
      spotlightCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  // 5. Animated Stats Counter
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
      (function update(currentTime) {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = target * eased;
        if (isDecimal) stat.textContent = val.toFixed(1);
        else {
          const rounded = Math.round(val);
          stat.textContent = padZero && rounded < 10 ? `0${rounded}` : rounded.toString();
        }
        if (progress < 1) requestAnimationFrame(update);
        else
          stat.textContent = isDecimal ? target.toFixed(1) : padZero && target < 10 ? `0${target}` : target.toString();
      })(performance.now());
    });
  }

  // 6. Scroll Reveal Observer (with reduced-motion & 1.5s fail-safe visibility)
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible', 'visible'));
    statNumbers.forEach((stat) => {
      const target = parseFloat(stat.getAttribute('data-target') || '0');
      const isDecimal = target % 1 !== 0;
      const padZero = stat.getAttribute('data-pad') === 'true';
      stat.textContent = isDecimal ? target.toFixed(1) : padZero && target < 10 ? `0${target}` : target.toString();
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible', 'visible');
            if (entry.target.classList.contains('hero-stats-console')) runStatsCounter();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    // Fail-safe: ensure no section remains hidden if observer misses
    setTimeout(() => {
      revealElements.forEach((el) => el.classList.add('is-visible', 'visible'));
      runStatsCounter();
    }, 1500);
  }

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
          <h4 class="mock-heading">Ideas Into<br><em>Tangible Reality.</em></h4>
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
          <span style="color: var(--gold-primary);">Frontend Core:</span><span style="color: #fff;">Semantic HTML5 &amp; Modern CSS Grid</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Interaction Engine:</span><span style="color: #fff;">Vanilla ES6+ Hardware Accelerated</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 6px;">
          <span style="color: var(--gold-primary);">Asset Optimization:</span><span style="color: #fff;">Modern WebP &amp; Compressed Vectors</span>
        </div>
        <div class="mock-tech-item" style="display: flex; justify-content: space-between;">
          <span style="color: var(--gold-primary);">Cloud Delivery:</span><span style="color: #fff;">High-Speed Global Edge CDN</span>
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
        mockTabs.forEach((t) => t.classList.remove('active'));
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
