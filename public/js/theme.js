(() => {
  const root = document.documentElement;
  const STORAGE_KEY = 'faith-portfolio-theme';
  let initial = null;
  try {
    initial = localStorage.getItem(STORAGE_KEY);
  } catch {}
  // Default to obsidian dark stage unless user explicitly saved light
  root.dataset.theme = initial === 'light' || initial === 'dark' ? initial : 'dark';

  const updateMetaTheme = theme => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090a0c' : '#f4f5f7');
  };

  const syncButtons = theme => {
    const isLight = theme === 'light';
    document.querySelectorAll('[data-squash-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      const label = btn.querySelector('.squash-label');
      if (label) label.textContent = isLight ? 'Light' : 'Dark';
    });
    updateMetaTheme(theme);
  };

  const triggerSquash = (nextTheme, originX, originY) => {
    const isLight = nextTheme === 'light';
    document.querySelectorAll('[data-squash-toggle]').forEach(btn => {
      btn.classList.remove('is-squashing', 'is-squashing-light', 'is-squashing-dark');
      void btn.offsetWidth;
      btn.classList.add('is-squashing', isLight ? 'is-squashing-light' : 'is-squashing-dark');
      window.setTimeout(() => {
        btn.classList.remove('is-squashing', 'is-squashing-light', 'is-squashing-dark');
      }, 250);
    });

    window.dispatchEvent(new CustomEvent('theme:squash', {
      detail: {
        theme: nextTheme,
        direction: isLight ? 1 : -1,
        originX,
        originY
      }
    }));
  };

  const setTheme = (nextTheme, originX, originY) => {
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {}
    syncButtons(nextTheme);
    triggerSquash(nextTheme, originX, originY);
  };

  syncButtons(root.dataset.theme);

  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-squash-toggle]');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const originX = event.clientX || (rect.left + rect.width / 2);
    const originY = event.clientY || (rect.top + rect.height / 2);
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next, originX, originY);
  });
})();