// The theme: System, Light or Dark. The page loads this file before it draws anything, so a chosen
// theme never shows up late. The choice stays in the visitor's browser; "System" removes it again.
// Without this file the page follows the system and shows no switch.
(() => {
  const KEY = 'theme';
  const root = document.documentElement;

  function saved() {
    try {
      const theme = localStorage.getItem(KEY);
      return theme === 'light' || theme === 'dark' ? theme : 'system';
    } catch {
      return 'system'; // the browser keeps nothing for this site
    }
  }

  function save(theme) {
    try {
      if (theme === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, theme);
    } catch {
      // The choice then lasts until the page closes.
    }
  }

  function show(theme) {
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
    // The browser's own bar around the page.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      const own = meta.dataset.theme;
      meta.media = theme === 'system' ? `(prefers-color-scheme: ${own})` : theme === own ? 'all' : 'not all';
    }
    for (const choice of document.querySelectorAll('.theme input')) choice.checked = choice.value === theme;
  }

  show(saved());

  document.addEventListener('DOMContentLoaded', () => {
    for (const box of document.querySelectorAll('.theme')) {
      box.hidden = false;
      box.addEventListener('change', ({ target }) => {
        save(target.value);
        show(target.value);
      });
    }
    show(saved());
  });
  // Another tab changed it, or the visitor comes back with the browser's back button.
  addEventListener('storage', () => show(saved()));
  addEventListener('pageshow', ({ persisted }) => persisted && show(saved()));
})();
