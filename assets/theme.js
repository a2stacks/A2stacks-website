(function () {
  'use strict';

  const preference = window.matchMedia('(prefers-color-scheme: light)');
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let selectedTheme;

  try {
    for (const key of ['aa_theme_mode', 'a2stacks_theme', 'aa_theme']) {
      const storedTheme = localStorage.getItem(key);
      if (storedTheme === 'light' || storedTheme === 'dark') {
        selectedTheme = storedTheme;
        break;
      }
    }
  } catch {
    // The system preference is still available when browser storage is blocked.
  }

  function updateBody() {
    const isLight = root.dataset.theme === 'light';
    document.body.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('dark-theme', !isLight);
  }

  function applyTheme() {
    const theme = selectedTheme ?? (preference.matches ? 'light' : 'dark');
    const isLight = theme === 'light';
    root.dataset.theme = theme;
    root.classList.toggle('theme-preload-light', isLight);
    themeColor?.setAttribute('content', isLight ? '#f6f5f0' : '#050914');
    if (document.body) updateBody();
    document.dispatchEvent(new Event('a2stacks-theme-change'));
  }

  document.addEventListener('DOMContentLoaded', updateBody, { once: true });
  preference.addEventListener('change', applyTheme);
  window.a2stacksTheme = {
    toggle() {
      selectedTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme();
      try {
        localStorage.setItem('aa_theme_mode', selectedTheme);
      } catch {
        // Keep the current page's selection when it cannot be saved.
      }
    }
  };
  applyTheme();
})();
