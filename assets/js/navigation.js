/**
 * Navigation, Mobile Drawer, ScrollSpy, Collapsible Mobile Accordions,
 * Back-to-Top, and Live IST Clock / Copyright Year.
 */

export function initNavigation(userActivity, onSectionChange) {
  // 1. Top Scroll Progress & Sticky Header Elevation
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.querySelector('.site-header');

  function updateScrollEffects() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${(scrollTop / docHeight) * 100}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 40);
    }
  }
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // 2. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');

  function openDrawer() {
    mobileDrawer.inert = false;
    document.getElementById('chatCloseBtn')?.click();
    mobileDrawer.classList.add('open');
    mobileDrawer?.setAttribute('aria-hidden', 'false');
    menuToggle?.classList.add('active');
    menuToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    drawerClose.focus();
    for (const el of document.querySelectorAll('body > :is(header,main,footer,.skip-link,#mobileQuickDock,#botDock)'))
      el.inert = true;
  }

  function closeDrawer() {
    if (!mobileDrawer?.classList.contains('open')) return;
    for (const el of document.querySelectorAll('body > :is(header,main,footer,.skip-link,#mobileQuickDock,#botDock)'))
      el.inert = false;
    menuToggle.focus({ preventScroll: true });
    mobileDrawer.inert = true;
    mobileDrawer?.classList.remove('open');
    mobileDrawer?.setAttribute('aria-hidden', 'true');
    menuToggle?.classList.remove('active');
    menuToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  menuToggle?.addEventListener('click', () => {
    mobileDrawer?.classList.contains('open') ? closeDrawer() : openDrawer();
  });
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  mobileDrawer.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeDrawer();
  });

  mobileDrawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') {
      const links = [...mobileDrawer.querySelectorAll('a,button')].filter((el) => el.getClientRects().length);
      const first = links[0],
        last = links.at(-1);
      if (e.shiftKey && e.target === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.addEventListener('resize', () => {
    if (!menuToggle.getClientRects().length) closeDrawer();
  });
  // 3. Back to Top
  const backToTopBtn = document.getElementById('backToTop');
  backToTopBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  });

  // 4. Mobile Collapsible Accordions
  const expandServicesBtn = document.getElementById('expandServicesBtn');
  const servicesGrid = document.getElementById('servicesGrid');
  if (expandServicesBtn && servicesGrid) {
    expandServicesBtn.addEventListener('click', () => {
      const isExpanded = servicesGrid.classList.toggle('is-expanded');
      expandServicesBtn.setAttribute('aria-expanded', String(isExpanded));
      const textSpan = expandServicesBtn.querySelector('span:first-child');
      const arrowSpan = expandServicesBtn.querySelector('.arrow') || expandServicesBtn.querySelector('span:last-child');
      if (textSpan) textSpan.textContent = isExpanded ? 'Show Fewer Capabilities' : 'View All 8 Capabilities';
      if (arrowSpan) arrowSpan.textContent = isExpanded ? '▴' : '▾';
    });
  }

  const expandProjectsBtn = document.getElementById('expandProjectsBtn');
  const pipelineSection = document.querySelector('.pipeline-section');
  if (expandProjectsBtn && pipelineSection) {
    expandProjectsBtn.addEventListener('click', () => {
      const isExpanded = pipelineSection.classList.toggle('is-expanded');
      expandProjectsBtn.setAttribute('aria-expanded', String(isExpanded));
      const textSpan = expandProjectsBtn.querySelector('span:first-child');
      const arrowSpan = expandProjectsBtn.querySelector('.arrow') || expandProjectsBtn.querySelector('span:last-child');
      if (textSpan)
        textSpan.textContent = isExpanded ? 'Collapse Projects' : 'View Full Engineering Portfolio (6 Projects)';
      if (arrowSpan) arrowSpan.textContent = isExpanded ? '▴' : '▾';
    });
  }

  // 5. ScrollSpy
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links .nav-item');

  window.addEventListener(
    'scroll',
    () => {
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
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });

      if (current && userActivity) {
        userActivity.currentSection = current;
        userActivity.visitedSections.add(current);
        if (typeof onSectionChange === 'function') {
          onSectionChange(current);
        }
      }
    },
    { passive: true }
  );

  // 6. Live IST Clock & Copyright Year
  const istClock = document.getElementById('istClock');
  const currentYear = document.getElementById('currentYear');
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear().toString();
  }

  function updateISTClock() {
    if (!istClock) return;
    try {
      const formatter = new Intl.DateTimeFormat([], {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      istClock.textContent = `${formatter.format(new Date())} IST`;
    } catch {
      istClock.textContent = 'ODISHA (IST)';
    }
  }
  updateISTClock();
  setInterval(updateISTClock, 1000);
}
