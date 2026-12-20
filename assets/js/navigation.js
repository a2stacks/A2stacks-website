/**
 * Navigation, Mobile Drawer, ScrollSpy, Collapsible Mobile Accordions,
 * Back-to-Top, and Live IST Clock / Copyright Year.
 */

export function initNavigation(userActivity, onSectionChange) {
  // 1. Top Scroll Progress & Sticky Header Elevation
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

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
  const drawerItems = document.querySelectorAll('.drawer-item');

  function openDrawer() {
    mobileDrawer?.classList.add('open');
    mobileDrawer?.setAttribute('aria-hidden', 'false');
    menuToggle?.classList.add('active');
    menuToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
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
  drawerItems.forEach((item) => item.addEventListener('click', closeDrawer));

  // 3. Back to Top
  const backToTopBtn = document.getElementById('backToTop');
  backToTopBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  });

  // 4. Mobile Collapsible Accordions
  const expandServicesBtn = document.getElementById('expandServicesBtn');
  const servicesGrid = document.getElementById('servicesGrid');
  if (expandServicesBtn && servicesGrid) {
    expandServicesBtn.addEventListener('click', () => {
      const isExpanded = servicesGrid.classList.toggle('is-expanded');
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
