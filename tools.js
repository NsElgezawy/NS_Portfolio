(() => {
  const $ = selector => document.querySelector(selector);
  const home = !!$('#projects');
  const root = document.documentElement;
  const ar = () => root.lang === 'ar';
  const path = hash => (home ? '' : 'index.html') + hash;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const updateChrome = () => {
      themeMeta.content = getComputedStyle(root).getPropertyValue('--background').trim();
    };
    new MutationObserver(updateChrome).observe(root,{attributes:true,attributeFilter:['class']});
    updateChrome();
  }
  const themeButton = $('#theme-toggle');
  const themeName = () => root.classList.contains('dark') ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', themeName() === 'dark');
  themeButton.onclick = () => {
    root.classList.toggle('dark');
    const theme = themeName();
    themeButton.setAttribute('aria-pressed', theme === 'dark');
    try { localStorage.theme = theme; } catch {}
    $('.giscus-frame')?.contentWindow.postMessage({giscus:{setConfig:{theme}}}, 'https://giscus.app');
  };
  if (!home) {
    try {

      if (localStorage.lang === 'ar') {
        root.lang = 'ar';
        root.dir = 'rtl';
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const key = node.data.trim();
          if (Object.hasOwn(AR_TEXT, key)) node.data = node.data.replace(key, AR_TEXT[key]);
        }
        $('#language').textContent = 'EN';
      }
    } catch {}
    $('#language').onclick = () => {
      localStorage.lang = ar() ? 'en' : 'ar';
      location.reload();
    };
  }

  const progress = document.createElement('div');
  progress.id = 'reading-progress';
  document.body.append(progress);
  const nav = [...document.querySelectorAll('.nav-links a, #mobile-menu a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  let current;
  function track() {
    const height = root.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (height > 0 ? Math.min(1,scrollY / height) : 0) + ')';
    if (!home) return;
    const active = sections.filter(s => s.getBoundingClientRect().top <= 130).pop();
    if (active === current) return;
    current = active;
    for (const link of nav) {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',track,{passive:true});
  new ResizeObserver(track).observe(document.body);
  track();

  document.querySelectorAll('.gh-stat-card img').forEach(img => {
    const fallback = () => {
      const link = document.createElement('a');
      link.href = 'https://github.com/NsElgezawy';
      link.textContent = img.alt + ' ↗';
      img.replaceWith(link);
    };
    img.addEventListener('error',fallback,{once:true});
    if (img.complete && !img.naturalWidth) fallback();
  });

  document.querySelectorAll('[data-copy],[data-share]').forEach(button => {
    button.onclick = async () => {
      const value = button.hasAttribute('data-copy') ? 'nselgezawy@gmail.com' : location.href;
      try {
        await navigator.clipboard.writeText(value);
        const original = button.textContent;
        button.disabled = true;
        button.textContent = ar() ? 'تم النسخ' : 'Copied ✓';
        setTimeout(()=>{button.disabled=false; button.textContent=original},1500);
      } catch { prompt(ar() ? 'انسخ النص' : 'Copy',value); }
    };
  });

  const dialog = document.createElement('dialog');
  dialog.id = 'commands';
  dialog.innerHTML = '<form method="dialog"><input type="search" autocomplete="off"><button aria-label="Close">×</button></form><div></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const list = dialog.querySelector('div');
  let actions;
  function render() {
    list.replaceChildren();
    for (const [title,url] of actions) {
      if (!title.toLowerCase().includes(input.value.trim().toLowerCase())) continue;
      const link = document.createElement('a');
      link.href = url;
      link.textContent = title;
      link.onclick = () => dialog.close();
      list.append(link);
    }
    if (!list.childElementCount) list.textContent = ar() ? 'لا توجد نتائج' : 'No matches';
  }
  function open() {
    if (document.querySelector('dialog[open]')) return;
    actions = [['Recruiter Mode','recruiter.html'],['Projects',path('#projects')],['Technical Blog',path('#blog')],['Experience',path('#experience')],['Contact',path('#contact')],['Preview Resume','assets/Anas%27%20Resume.pdf']].map(([t,u])=>[ar()? AR_TEXT[t] || t:t,u]);
    document.querySelectorAll('.project-card').forEach(c=>actions.push([c.querySelector('h3').textContent,c.querySelector('.case').href]));
    input.placeholder = ar() ? 'ابحث عن مشروع أو قسم' : 'Find a project or section';
    input.setAttribute('aria-label',input.placeholder);
    dialog.setAttribute('aria-label',input.placeholder);
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
  }
  input.oninput = render;
  input.form.onsubmit = e => { if (!e.submitter || e.submitter !== document.activeElement) {e.preventDefault(); list.querySelector('a')?.click()} };
  dialog.onkeydown = e => {
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const items = [input,...list.querySelectorAll('a')];
    items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  };
  document.querySelectorAll('[data-palette]').forEach(b=>b.onclick=open);
  document.addEventListener('keydown',e=>{
    if ((e.ctrlKey || e.metaKey) && e.code==='KeyK') {e.preventDefault(); open()}
  });
})();

// Keep the local preview visible until an external frame loads.
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  document.querySelectorAll('.frames').forEach(layer => {
    const card = layer.closest('.project-card');
    card.addEventListener('pointerenter', () => {
      layer.dataset.frames.split('|').forEach(url => {
        const image = new Image();
        image.alt = '';
        image.onload = () => {
          if (image.naturalWidth > 120) layer.append(image);
        };
        image.src = url;
      });
    }, {once:true});
  });
}
const article = new URLSearchParams(location.search).get('feedback');
if (article && document.querySelector('#cf-subject')) {
  const note = [...document.querySelectorAll('#blog a')].find(a => a.getAttribute('href') === 'note-' + article + '.html');
  if (note) document.querySelector('#cf-subject').value = note.querySelector('strong').textContent;
}

// Each article points at the same public thread with or without the embed.
const thread = document.querySelector('[data-discussion]');
if (thread && location.protocol.startsWith('http')) {
  const client = document.createElement('script');
  client.src = 'https://giscus.app/client.js';
  client.async = true;
  client.crossOrigin = 'anonymous';
  Object.assign(client.dataset, {
    repo: 'NsElgezawy/NS_Portfolio', repoId: 'R_kgDOPtCBqg',
    category: 'General', categoryId: 'DIC_kwDOPtCBqs4DOyKR',
    mapping: 'number', term: thread.dataset.discussion,
    reactionsEnabled: '1', emitMetadata: '1', inputPosition: 'top',
    lang: document.documentElement.lang,
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    loading: 'lazy'
  });
  thread.classList.add('giscus');
  window.addEventListener('message', event => {
    if (event.origin !== 'https://giscus.app' ||
        event.source !== thread.querySelector('iframe')?.contentWindow) return;
    if (event.data?.giscus?.error) thread.hidden = true;
  });
  thread.append(client);
}
