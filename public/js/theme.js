(() => {
  const root = document.documentElement;
  const key = 'faith-portfolio-theme';
  const getPreferred = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  let saved = null;
  try { saved = localStorage.getItem(key); } catch {}
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : getPreferred();

  const updateButton = button => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.setAttribute('aria-pressed', String(dark));
    button.innerHTML = dark ? '<span aria-hidden="true">☼</span> Light' : '<span aria-hidden="true">◐</span> Dark';
  };
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    updateButton(button);
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
      updateButton(button);
    });
  });
})();