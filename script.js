/* ============================================
   Anas Mohamed El-Gezawy — Portfolio Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  if (window.__portfolioInit) return;
  window.__portfolioInit = true;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme Toggle ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  const html = document.documentElement;

  if (store.get('theme') === 'dark') {
    html.classList.add('dark');
  } else if (!store.get('theme') &&
             window.matchMedia('(prefers-color-scheme: dark)').matches) {
    html.classList.add('dark');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      html.classList.toggle('dark');
      store.set('theme', html.classList.contains('dark') ? 'dark' : 'light');
    });
  }

  /* ---------- Mode Switcher (Professional / Creative / Research) ---------- */
  /* Only one special mode may be active at a time, selected from a single
     dropdown menu. Fully reversible and persisted independently from the
     dark/light theme. */
  const transitionOverlay = document.getElementById('theme-transition-overlay');
  const modeSwitcher = document.getElementById('mode-switcher');
  const modeMenuBtn = document.getElementById('mode-menu-btn');
  const modeMenuIcon = document.getElementById('mode-menu-icon');
  const modeMenuLabel = document.getElementById('mode-menu-label');
  const modeMenuDropdown = document.getElementById('mode-menu-dropdown');
  const modeOptions = document.querySelectorAll('.mode-option');

  const specialModes = {
    none: { className: null, icon: '&#127917;', label: 'Modes', labelAr: 'الأوضاع' },
    creative: { className: 'minecraft-mode', icon: '&#9935;&#65039;', label: 'Creative Mode', labelAr: 'الوضع الإبداعي' },
    research: { className: 'research-mode', icon: '&#128218;', label: 'Research Mode', labelAr: 'الوضع البحثي' }
  };

  function playBlockSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        const start = now + i * 0.045;
        osc.frequency.setValueAtTime(260 - i * 60, start);
        osc.frequency.exponentialRampToValueAtTime(70, start + 0.09);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.1);
      }

      setTimeout(() => ctx.close(), 400);
    } catch (err) {
      /* Audio not available — fail silently */
    }
  }

  function closeModeDropdown() {
    if (!modeMenuDropdown || !modeMenuBtn) return;
    modeMenuDropdown.classList.remove('open');
    modeMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function openModeDropdown() {
    if (!modeMenuDropdown || !modeMenuBtn) return;
    modeMenuDropdown.classList.add('open');
    modeMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function updateModeUI(activeKey) {
    const active = specialModes[activeKey] || specialModes.none;

    if (modeMenuIcon) modeMenuIcon.innerHTML = active.icon;
    if (modeMenuLabel) modeMenuLabel.textContent = (document.documentElement.lang === 'ar' ? active.labelAr : active.label);

    modeOptions.forEach(opt => {
      const isActive = opt.getAttribute('data-mode') === activeKey;
      opt.classList.toggle('active', isActive);
      opt.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  function applySpecialMode(activeKey) {
    Object.keys(specialModes).forEach(key => {
      const className = specialModes[key].className;
      if (className) html.classList.toggle(className, key === activeKey);
    });
    updateModeUI(activeKey);
  }

  function setSpecialMode(activeKey, persist) {
    applySpecialMode(activeKey);
    if (persist) {
      store.set('specialMode', activeKey || 'none');
    }
  }

  function migrateLegacySpecialMode() {
    const stored = store.get('specialMode');
    if (stored === 'terminal') return 'none';
    if (stored && specialModes[stored]) return stored;
    if (store.get('creativeMode') === 'on') return 'creative';
    return 'none';
  }

  const initialSpecialMode = migrateLegacySpecialMode();
  setSpecialMode(initialSpecialMode, false);

  if (modeMenuBtn) {
    modeMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = modeMenuDropdown && modeMenuDropdown.classList.contains('open');
      if (isOpen) {
        closeModeDropdown();
      } else {
        openModeDropdown();
      }
    });
  }

  modeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const nextKey = opt.getAttribute('data-mode') || 'none';
      const currentKey = store.get('specialMode') || 'none';

      closeModeDropdown();

      if (nextKey === currentKey) return;

      if (nextKey === 'creative') {
        playBlockSound();
      }

      if (transitionOverlay) transitionOverlay.classList.add('flash');

      setTimeout(() => {
        setSpecialMode(nextKey, true);
        if (transitionOverlay) transitionOverlay.classList.remove('flash');
      }, 180);
    });
  });

  document.addEventListener('click', (e) => {
    if (modeSwitcher && !modeSwitcher.contains(e.target)) {
      closeModeDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModeDropdown();
  });

  /* ---------- Mobile Menu ---------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      const icon = mobileMenuBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  /* ---------- Smooth Scrolling ---------- */
  let scrollFrame;
  function cancelJump() { cancelAnimationFrame(scrollFrame); }
  for (const event of ['touchstart', 'wheel', 'keydown']) {
    window.addEventListener(event, cancelJump, { passive: true });
  }
  function jumpTo(target) {
    cancelJump();
    if (reducedMotion || !matchMedia('(pointer:coarse)').matches) {
      target.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      return;
    }
    const start = scrollY;
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const distance = target.getBoundingClientRect().top - offset;
    const duration = Math.min(540, 240 + Math.abs(distance) / 10);
    const began = performance.now();
    function move(now) {
      const t = Math.max(0, Math.min(1, (now - began) / duration));
      window.scrollTo(0, start + distance * (t * t * (3 - 2 * t)));
      if (t < 1) scrollFrame = requestAnimationFrame(move);
    }
    scrollFrame = requestAnimationFrame(move);
  }
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        if (location.hash !== targetId) history.pushState(null,'',targetId);
        jumpTo(target);
      }
    });
  });

  /* ---------- Fade-in on Scroll ---------- */
  const fadeObserverOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, fadeObserverOptions);

  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

  /* ---------- Rotating Typing Animation ---------- */
  const typingEl = document.getElementById('typing-text');
  const typingWordsByLang = { en: ['Artificial Intelligence', 'Machine Learning', 'Natural Language Processing', 'Computer Vision'], ar: ["الذكاء الاصطناعي", "تعلم الآلة", "معالجة اللغة الطبيعية", "الرؤية الحاسوبية"] };
  const typingWords = () => typingWordsByLang[document.documentElement.lang === 'ar' ? 'ar' : 'en'];

  if (typingEl && reducedMotion) {
    typingEl.textContent = typingWords()[0];
  } else if (typingEl) {
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {
      const words = typingWords();
      const currentWord = words[wordIndex % words.length];

      if (!deleting) {
        charIndex++;
        typingEl.textContent = currentWord.slice(0, charIndex);
        if (charIndex === currentWord.length) {
          deleting = true;
          setTimeout(typeLoop, 1400);
          return;
        }
      } else {
        charIndex--;
        typingEl.textContent = currentWord.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % typingWords().length;
        }
      }
      setTimeout(typeLoop, deleting ? 45 : 90);
    }

    setTimeout(typeLoop, 700);
  }

  /* ---------- Animated Stat Counters ---------- */
  const statEls = document.querySelectorAll('.stat-number[data-count]');

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      if (reducedMotion) { el.textContent = target + suffix; countObserver.unobserve(el); return; }
      const duration = 1400;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });

  statEls.forEach(el => countObserver.observe(el));

  /* ---------- Project Filtering ---------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const searchInput = document.getElementById('project-search');
  const noResults = document.getElementById('no-results');
  let activeFilter = 'all';

  const expand = document.querySelector('#expand');
  let expanded = false;
  const facets = document.querySelector('#facets');
  const selects = ['tech','status','year'].map((key,i) => {
    const select = document.createElement('select');
    const label = ['Technology','Status','Repository year'][i];
    select.setAttribute('aria-label', label);
    select.add(new Option(label,''));
    const options = [...new Set([...projectCards].flatMap(c=>c.dataset[key].split('|')))].sort();
    options.filter(Boolean).forEach(v=>select.add(new Option(v,v)));
    select.onchange = applyProjectFilters;
    facets.append(select);
    return select;
  });
  expand.onclick = () => {
    expanded = !expanded;
    applyProjectFilters();
    if (!expanded) document.querySelector('#projects').scrollIntoView();
  };
  function applyProjectFilters() {
    const query = (searchInput && searchInput.value || '').trim().toLowerCase();
    const filtering = query || activeFilter !== 'all' || selects.some(s=>s.value);
    expand.hidden = Boolean(filtering);
    expand.textContent = html.lang === 'ar' ? (expanded?'المشاريع المميزة':'عرض كل المشاريع') : (expanded?'Featured only':'View all projects');
    let visibleCount = 0;

    projectCards.forEach(card => {
      const categories = (card.getAttribute('data-category') || '').split(',');
      const text = [card.textContent,card.dataset.tech,card.dataset.status,card.dataset.year].join(' ').toLowerCase();
      const matchesFilter = activeFilter === 'all' || categories.includes(activeFilter);
      const matchesSearch = query === '' || text.includes(query);
      const show = matchesFilter && matchesSearch &&
        (filtering || expanded || card.hasAttribute('data-featured')) &&
        selects.every((s,i)=>!s.value || card.dataset[['tech','status','year'][i]].split('|').includes(s.value));
      card.classList.toggle('is-hidden', !show);
      if (show) visibleCount++;
    });

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount !== 0);
    }
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeFilter = btn.getAttribute('data-filter');
      applyProjectFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyProjectFilters);
  }

  /* ---------- Video Modal ---------- */
  const videoModal = document.getElementById('video-modal');
  const videoFrameWrap = document.getElementById('video-modal-frame');
  const videoModalClose = document.getElementById('video-modal-close');

  function openVideoModal(youtubeId) {
    if (!videoModal || !videoFrameWrap) return;
    videoFrameWrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0" title="Project demo video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    videoModal.showModal();
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (videoModalClose) videoModalClose.focus();
  }

  function closeVideoModal() {
    if (!videoModal || !videoFrameWrap) return;
    if (!videoModal.open) return;
    videoModal.close();
    videoModal.classList.remove('open');
    videoFrameWrap.innerHTML = '';
    document.body.style.overflow = '';
    if (lastVideoTrigger) lastVideoTrigger.focus();
  }

  let lastVideoTrigger = null;
  document.querySelectorAll('[data-youtube-id]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      lastVideoTrigger = trigger;
      openVideoModal(trigger.getAttribute('data-youtube-id'));
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lastVideoTrigger = trigger;
        openVideoModal(trigger.getAttribute('data-youtube-id'));
      }
    });
  });

  if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal.open) closeVideoModal();
  });

  /* ---------- Back to Top ---------- */
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      backToTop && backToTop.classList.add('show');
    } else {
      backToTop && backToTop.classList.remove('show');
    }
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Hero Parallax ---------- */
  const hero = document.querySelector('#home');
  if (hero && !reducedMotion && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      if (scrolled < window.innerHeight) {
        hero.style.backgroundPositionY = `${scrolled * 0.4}px`;
      }
    }, { passive: true });
  }


  /* ---------- Language Toggle (EN / AR with RTL) ---------- */
  /* Dictionary keyed by the exact English string; originals are kept in a
     WeakMap so switching back to English restores the page byte-for-byte.
     Names, project titles, tech terms, numbers and URLs are intentionally
     not in the dictionary and stay as-is in both languages. */
  const originalText = new WeakMap();
  const originalAttrs = new WeakMap();
  const TRANSLATED_ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  function collectTextNodes() {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE') return NodeFilter.FILTER_REJECT;
        if (parent.id === 'typing-text' || parent.id === 'lang-toggle-label') return NodeFilter.FILTER_REJECT;
        if (parent.closest && parent.closest('#lang-toggle')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    return nodes;
  }

  function applyLanguage(lang, persist) {
    const isAr = lang === 'ar';
    html.lang = isAr ? 'ar' : 'en';
    html.dir = isAr ? 'rtl' : 'ltr';
    if (persist) store.set('lang', isAr ? 'ar' : 'en');

    collectTextNodes().forEach(node => {
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const original = originalText.get(node);
      if (!isAr) { node.nodeValue = original; return; }
      const key = original.replace(/\s+/g, ' ').trim();
      const translated = AR_TEXT[key];
      if (translated) {
        const lead = original.match(/^\s*/)[0];
        const trail = original.match(/\s*$/)[0];
        node.nodeValue = lead + translated + trail;
      }
    });

    document.querySelectorAll('*').forEach(el => {
      TRANSLATED_ATTRS.forEach(attr => {
        if (!el.hasAttribute || !el.hasAttribute(attr)) return;
        let saved = originalAttrs.get(el);
        if (!saved) { saved = {}; originalAttrs.set(el, saved); }
        if (!(attr in saved)) saved[attr] = el.getAttribute(attr);
        const original = saved[attr];
        el.setAttribute(attr, isAr && AR_TEXT[original] ? AR_TEXT[original] : original);
      });
    });

    applyProjectFilters();
    const titleKey = 'Anas Mohamed El-Gezawy | NLP & Computer Vision Engineer';
    document.title = isAr ? AR_TEXT[titleKey] : titleKey;

    const langToggle = document.getElementById('lang-toggle');
    const langLabel = document.getElementById('lang-toggle-label');
    if (langLabel) langLabel.textContent = isAr ? 'EN' : 'عربي';
    if (langToggle) {
      const label = isAr ? AR_TEXT['Switch to English'] : 'Switch to Arabic';
      langToggle.setAttribute('aria-label', label);
      langToggle.setAttribute('title', label);
    }

    /* Mode button label is set by updateModeUI; refresh it in the new language */
    const activeMode = specialModes[store.get('specialMode')] || specialModes.none;
    if (modeMenuLabel) modeMenuLabel.textContent = isAr ? activeMode.labelAr : activeMode.label;
  }

  const langToggleBtn = document.getElementById('lang-toggle');
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      applyLanguage(html.lang === 'ar' ? 'en' : 'ar', true);
    });
  }
  applyLanguage(store.get('lang') === 'ar' ? 'ar' : 'en', false);

  /* ---------- Contact Form (Formspree, AJAX with no-JS fallback) ---------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const cfStatus = document.getElementById('cf-status');
    const cfSubmit = contactForm.querySelector('.contact-form-submit');
    const cfLabel = document.getElementById('cf-submit-label');
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const isAr = html.lang === 'ar';
      const t = (en) => isAr && AR_TEXT[en] ? AR_TEXT[en] : en;
      if (cfSubmit) cfSubmit.disabled = true;
      if (cfLabel) cfLabel.textContent = t('Sending...');
      if (cfStatus) { cfStatus.textContent = ''; cfStatus.className = 'contact-form-status'; }
      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });
        if (!res.ok) throw new Error('Formspree ' + res.status);
        contactForm.reset();
        if (cfStatus) {
          cfStatus.textContent = t("Message sent successfully. I'll get back to you soon!");
          cfStatus.classList.add('is-success');
        }
      } catch (err) {
        if (cfStatus) {
          cfStatus.textContent = t('Something went wrong. Please try again or email me directly.');
          cfStatus.classList.add('is-error');
        }
      } finally {
        if (cfSubmit) cfSubmit.disabled = false;
        if (cfLabel) cfLabel.textContent = t('Send Message');
      }
    });
  }

});
