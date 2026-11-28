/**
 * Theme Engine — Editorial Warm White (#F4F4F1) Default & Charcoal (#17191B) Mode
 * Persisted across all pages via localStorage
 */
(function() {
  const THEME_KEY = 'apm_editorial_theme_v1';

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);

    const toggles = document.querySelectorAll('[data-theme-toggle]');
    toggles.forEach(btn => {
      if (theme === 'light') {
        btn.innerHTML = '<span class="theme-dot theme-dot-dark" aria-hidden="true"></span> Charcoal Mode';
        btn.setAttribute('aria-label', 'Switch to Charcoal Dark Mode');
      } else {
        btn.innerHTML = '<span class="theme-dot theme-dot-light" aria-hidden="true"></span> Light Paper';
        btn.setAttribute('aria-label', 'Switch to Warm Light Mode');
      }
    });

    window.dispatchEvent(new CustomEvent('apm-theme-changed', { detail: { theme } }));
  }

  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getPreferredTheme());

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
      });
    });
  });

  window.APMTheme = {
    get: () => document.documentElement.getAttribute('data-theme') || 'light',
    set: applyTheme
  };
})();
