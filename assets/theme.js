(function () {
  'use strict';

  const preference = window.matchMedia('(prefers-color-scheme: light)');
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let selectedTheme = null;

  try {
    for (const key of ['a2stacks_theme', 'aa_theme_mode', 'aa_theme']) {
      const storedTheme = localStorage.getItem(key);
      if (storedTheme === 'light' || storedTheme === 'dark') {
        selectedTheme = storedTheme;
        break;
      }
    }
  } catch {
    // System preference remains active when storage is unavailable.
  }

  function syncBody(theme) {
    if (!document.body) return;
    const isLight = theme === 'light';
    document.body.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('dark-theme', !isLight);
  }

  function applyTheme(theme) {
    const resolved = theme === 'light' || theme === 'dark' ? theme : preference.matches ? 'light' : 'dark';
    root.dataset.theme = resolved;
    root.classList.remove('theme-preload-light');
    if (themeColor) {
      themeColor.setAttribute('content', resolved === 'light' ? '#faf9f6' : '#0a0e17');
    }
    syncBody(resolved);
    document.dispatchEvent(new CustomEvent('a2stacks-theme-change', { detail: { theme: resolved } }));
  }

  function persistTheme(theme) {
    try {
      localStorage.setItem('a2stacks_theme', theme);
      localStorage.removeItem('aa_theme_mode');
      localStorage.removeItem('aa_theme');
    } catch {
      // Ignore storage errors.
    }
  }

  document.addEventListener('DOMContentLoaded', () => syncBody(root.dataset.theme), { once: true });
  preference.addEventListener('change', (e) => {
    if (!selectedTheme) {
      applyTheme(e.matches ? 'light' : 'dark');
    }
  });

  window.a2stacksTheme = {
    get() {
      return root.dataset.theme === 'light' ? 'light' : 'dark';
    },
    set(theme) {
      selectedTheme = theme === 'light' ? 'light' : 'dark';
      persistTheme(selectedTheme);
      applyTheme(selectedTheme);
    },
    toggle() {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      selectedTheme = next;
      persistTheme(next);
      applyTheme(next);
    }
  };

  applyTheme(selectedTheme ?? (preference.matches ? 'light' : 'dark'));
})();
