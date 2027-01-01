/* everydaytally.org — Evening Desk Theme Controller */
(function () {
  var THEME_KEY = 'et_theme';
  var root = document.documentElement;

  function detectInitialTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (e) {
      // Ignore storage errors in restricted/private contexts
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function syncThemeMeta(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#161513' : '#1b4332');
    }
  }

  function syncButton(theme) {
    var btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    var isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('title', isDark ? 'Switch to light paper mode' : 'Toggle Evening Desk dark mode');
    btn.textContent = isDark ? '\u2600 Paper' : '\u263E Dark';
  }

  function setTheme(next, persist) {
    var theme = next === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    syncThemeMeta(theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        // Ignore storage errors in restricted/private contexts
      }
    }
    syncButton(theme);
    try {
      window.dispatchEvent(new CustomEvent('et-theme-change', { detail: { theme: theme } }));
    } catch (e) {
      // Ignore CustomEvent issues in legacy environments
    }
  }

  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
  }

  // Apply before first paint to prevent light/dark flash
  root.setAttribute('data-theme', detectInitialTheme());

  window.ETTheme = {
    get: getTheme,
    set: setTheme,
    toggle: toggleTheme
  };

  document.addEventListener('DOMContentLoaded', function () {
    var current = getTheme();
    syncThemeMeta(current);
    syncButton(current);
    var btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.addEventListener('click', toggleTheme);
    }
  });

  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {
        // Silently ignore registration issues
      });
    });
  }
})();
