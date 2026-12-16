/**
 * Light / Dark Theme Switcher & OS Preference Sync.
 */

export function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const drawerThemeToggle = document.getElementById('drawerThemeToggle');
  const drawerThemeState = document.getElementById('drawerThemeState');
  const drawerThemeIcon = document.getElementById('drawerThemeIcon');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function updateThemeUI(theme) {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('dark-theme', !isLight);
    document.documentElement.classList.toggle('theme-preload-light', isLight);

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
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isLight ? '#f4f6fa' : '#050914');
    }
  }

  function toggleTheme() {
    const isCurrentlyLight = document.documentElement.getAttribute('data-theme') === 'light';
    const nextTheme = isCurrentlyLight ? 'dark' : 'light';
    localStorage.setItem('a2stacks_theme', nextTheme);
    localStorage.setItem('aa_theme', nextTheme);
    updateThemeUI(nextTheme);
  }

  const savedTheme = localStorage.getItem('a2stacks_theme') || localStorage.getItem('aa_theme');
  const osPrefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = savedTheme || (osPrefersLight ? 'light' : 'dark');
  updateThemeUI(initialTheme);

  themeToggle?.addEventListener('click', toggleTheme);
  drawerThemeToggle?.addEventListener('click', toggleTheme);

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!localStorage.getItem('a2stacks_theme') && !localStorage.getItem('aa_theme')) {
        updateThemeUI(e.matches ? 'light' : 'dark');
      }
    });
  }
}
