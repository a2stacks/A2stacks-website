/**
 * Unified Light / Dark Theme Switcher & OS Preference Sync.
 * Delegates storage & root attributes to window.a2stacksTheme when present.
 */

export function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const drawerThemeToggle = document.getElementById('drawerThemeToggle');
  const drawerThemeState = document.getElementById('drawerThemeState');
  const drawerThemeIcon = document.getElementById('drawerThemeIcon');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function getCurrentTheme() {
    if (window.a2stacksTheme?.get) return window.a2stacksTheme.get();
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'light' ? 'light' : 'dark';
  }

  function updateThemeUI(theme) {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.remove('theme-preload-light');
    document.body.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('dark-theme', !isLight);

    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme');
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.classList.toggle('is-light', isLight);
    }
    if (drawerThemeState) {
      drawerThemeState.textContent = isLight ? 'Warm Ivory' : 'Dark Obsidian';
    }
    if (drawerThemeIcon) {
      drawerThemeIcon.textContent = isLight ? '🌙' : '☀️';
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isLight ? '#faf9f6' : '#0a0e17');
    }
  }

  function toggleTheme() {
    if (window.a2stacksTheme?.toggle) {
      window.a2stacksTheme.toggle();
      updateThemeUI(getCurrentTheme());
      return;
    }
    const nextTheme = getCurrentTheme() === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('a2stacks_theme', nextTheme);
      localStorage.removeItem('aa_theme_mode');
      localStorage.removeItem('aa_theme');
    } catch {
      // Ignore storage errors.
    }
    updateThemeUI(nextTheme);
  }

  let initialTheme = getCurrentTheme();
  if (!window.a2stacksTheme) {
    let saved = null;
    try {
      saved =
        localStorage.getItem('a2stacks_theme') ||
        localStorage.getItem('aa_theme_mode') ||
        localStorage.getItem('aa_theme');
    } catch {
      saved = null;
    }
    const osPrefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    initialTheme = saved === 'light' || saved === 'dark' ? saved : osPrefersLight ? 'light' : 'dark';
  }
  updateThemeUI(initialTheme);

  themeToggle?.addEventListener('click', toggleTheme);
  drawerThemeToggle?.addEventListener('click', toggleTheme);
  document.addEventListener('a2stacks-theme-change', () => updateThemeUI(getCurrentTheme()));
}
