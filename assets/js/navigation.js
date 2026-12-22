/**
 * Navigation, Accessible Mobile Drawer (Escape + Focus Restoration),
 * Scroll Progress, ScrollSpy, Back-to-Top, IST Clock & Copyright Year.
 */

export function initNavigation(userActivity, onSectionChange) {
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  function updateScrollEffects() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 24);
    }
  }
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Accessible Mobile Navigation Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerItems = mobileDrawer ? mobileDrawer.querySelectorAll('.drawer-item') : [];

  function getFocusableInDrawer() {
    if (!mobileDrawer) return [];
    return Array.from(mobileDrawer.querySelectorAll('a[href], button:not([disabled])')).filter(
      (el) => el.offsetParent !== null
    );
  }

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle?.setAttribute('aria-expanded', 'true');
    menuToggle?.setAttribute('aria-label', 'Close navigation menu');
    document.body.classList.add('drawer-open');
    drawerClose?.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!mobileDrawer || !mobileDrawer.classList.contains('open')) return;
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation menu');
    document.body.classList.remove('drawer-open');
    if (restoreFocus) menuToggle?.focus();
  }

  menuToggle?.addEventListener('click', () => {
    mobileDrawer?.classList.contains('open') ? closeDrawer(true) : openDrawer();
  });
  drawerBackdrop?.addEventListener('click', () => closeDrawer(true));
  drawerClose?.addEventListener('click', () => closeDrawer(true));
  drawerItems.forEach((item) => item.addEventListener('click', () => closeDrawer(false)));

  document.addEventListener('keydown', (e) => {
    if (!mobileDrawer?.classList.contains('open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableInDrawer();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Back to Top
  const backToTopBtn = document.getElementById('backToTop');
  backToTopBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  });

  // ScrollSpy for homepage sections
  const sections = document.querySelectorAll('main section[id]');
  if (sections.length > 0) {
    let lastSection = '';
    window.addEventListener(
      'scroll',
      () => {
        let current = '';
        const scrollPos = (window.pageYOffset || document.documentElement.scrollTop) + 180;
        sections.forEach((section) => {
          const top = section.offsetTop;
          if (scrollPos >= top && scrollPos < top + section.offsetHeight) {
            current = section.getAttribute('id') || '';
          }
        });
        if (current && current !== lastSection) {
          lastSection = current;
          if (userActivity) {
            userActivity.currentSection = current;
            userActivity.visitedSections.add(current);
          }
          if (typeof onSectionChange === 'function') {
            onSectionChange(current);
          }
        }
      },
      { passive: true }
    );
  }

  // Live IST Clock & Copyright Year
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
      istClock.textContent = 'Odisha (IST)';
    }
  }
  if (istClock) {
    let timer;
    const syncClock = () => {
      clearInterval(timer);
      if (document.hidden) return;
      updateISTClock();
      timer = setInterval(updateISTClock, 1000);
    };
    document.addEventListener('visibilitychange', syncClock);
    syncClock();
  }
}
