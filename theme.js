// Resolve the saved appearance before first paint on every route.
(() => {
  const root = document.documentElement;
  try {
    const {theme, specialMode, lang} = localStorage;
    root.classList.toggle('dark', theme === 'dark' || (!theme && matchMedia('(prefers-color-scheme:dark)').matches));
    if (specialMode === 'creative') root.classList.add('minecraft-mode');
    if (specialMode === 'research') root.classList.add('research-mode');
    if (lang === 'ar') {
      root.lang = 'ar';
      root.dir = 'rtl';
    }
  } catch {}
})();
