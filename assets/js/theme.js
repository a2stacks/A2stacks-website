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

  const sync = () => updateThemeUI(document.documentElement.dataset.theme);
  document.addEventListener('a2stacks-theme-change', sync);
  sync();
  for (const button of [themeToggle, drawerThemeToggle])
    button?.addEventListener('click', () => window.a2stacksTheme.toggle());
}
