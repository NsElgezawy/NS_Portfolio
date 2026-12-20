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

  /* ---------- Loading Screen ---------- */
  const loader = document.getElementById('loader');
  let loaderHidden = false;
  function hideLoader() {
    if (loaderHidden) return;
    loaderHidden = true;
    if (loader) loader.classList.add('loader-hidden');
  }
  window.addEventListener('load', () => setTimeout(hideLoader, 350));
  /* Fallback: never trap the visitor behind the loader if a slow
     third-party image delays the window load event. */
  setTimeout(hideLoader, 2500);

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
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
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

  function applyProjectFilters() {
    const query = (searchInput && searchInput.value || '').trim().toLowerCase();
    let visibleCount = 0;

    projectCards.forEach(card => {
      const categories = (card.getAttribute('data-category') || '').split(',');
      const text = card.textContent.toLowerCase();
      const matchesFilter = activeFilter === 'all' || categories.includes(activeFilter);
      const matchesSearch = query === '' || text.includes(query);
      const show = matchesFilter && matchesSearch;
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
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (videoModalClose) videoModalClose.focus();
  }

  function closeVideoModal() {
    if (!videoModal || !videoFrameWrap) return;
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
    if (e.key === 'Escape') closeVideoModal();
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
  window.addEventListener('scroll', () => {
    if (!hero || reducedMotion) return;
    const scrolled = window.pageYOffset;
    if (scrolled < window.innerHeight) {
      hero.style.backgroundPositionY = `${scrolled * 0.4}px`;
    }
  }, { passive: true });


  /* ---------- Language Toggle (EN / AR with RTL) ---------- */
  /* Dictionary keyed by the exact English string; originals are kept in a
     WeakMap so switching back to English restores the page byte-for-byte.
     Names, project titles, tech terms, numbers and URLs are intentionally
     not in the dictionary and stay as-is in both languages. */
  const AR_TEXT = {
  "Anas Mohamed El-Gezawy | NLP & Computer Vision Engineer": "أنس محمد الجيزاوي | مهندس معالجة لغة طبيعية ورؤية حاسوبية",
  "Skip to content": "تخطَّ إلى المحتوى",
  "Initializing Portfolio": "جارٍ تحميل الموقع",
  "Research Portfolio": "الموقع البحثي",
  "Home": "الرئيسية",
  "Now": "الآن",
  "About": "نبذة عني",
  "Education": "التعليم",
  "Experience": "الخبرة",
  "Skills": "المهارات",
  "Projects": "المشاريع",
  "Certifications": "الشهادات",
  "Contact": "تواصل",
  "Resume": "السيرة الذاتية",
  "Modes": "الأوضاع",
  "Professional Mode": "الوضع الاحترافي",
  "Default portfolio experience": "تجربة الموقع الافتراضية",
  "Creative Mode": "الوضع الإبداعي",
  "Minecraft-inspired Easter egg": "لمسة مستوحاة من Minecraft",
  "Research Mode": "الوضع البحثي",
  "Academic / arXiv-style look": "مظهر أكاديمي بأسلوب arXiv",
  "Download Resume": "تحميل السيرة الذاتية",
  "🎮 Creative Mode Enabled": "🎮 الوضع الإبداعي مفعّل",
  "Alexandria, Egypt": "الإسكندرية، مصر",
  "Building Explainable AI Systems for Real-World Impact": "أبني أنظمة ذكاء اصطناعي قابلة للتفسير ذات أثر حقيقي",
  "AI engineer and final-year Artificial Intelligence student specializing in Natural Language Processing and Computer Vision, with hands-on experience turning research into deployed, real-world applications.": "مهندس ذكاء اصطناعي وطالب في السنة الأخيرة بكلية الذكاء الاصطناعي، متخصص في معالجة اللغة الطبيعية والرؤية الحاسوبية، ولديّ خبرة عملية في تحويل البحث إلى تطبيقات واقعية منشورة.",
  "View Projects": "عرض المشاريع",
  "View GitHub Profile": "عرض حساب GitHub",
  "AI Projects": "مشروع ذكاء اصطناعي",
  "Completed Quests": "مهمة مكتملة",
  "Internships": "تدريبات",
  "Guilds Joined": "نقابات انضممت إليها",
  "Achievements": "الإنجازات",
  "Years Learning AI": "سنوات في تعلّم الذكاء الاصطناعي",
  "Years Exploring AI": "سنوات في استكشاف الذكاء الاصطناعي",
  "Currently": "حاليًا",
  "Updated December 2026": "آخر تحديث: ديسمبر 2026",
  "Building QALAM": "أبني QALAM",
  "A smart pen that writes with real ink on ordinary paper and digitizes handwriting over BLE, built around a Seeed XIAO nRF52840 with an integrated IMU and an FSR 402 pressure sensor.": "قلم ذكي يكتب بحبر حقيقي على ورق عادي ويحوّل الكتابة اليدوية إلى بيانات رقمية عبر BLE، مبني حول Seeed XIAO nRF52840 مع IMU مدمج وحساس ضغط FSR 402.",
  "Graduation Research": "بحث التخرج",
  "Knowledge Graphs & Graph Neural Networks, in the direction of Arabic ClaimGraph and CredibilityGraphAI.": "الرسوم المعرفية والشبكات العصبية الرسومية، في اتجاه Arabic ClaimGraph وCredibilityGraphAI.",
  "Studying": "الدراسة",
  "Data Science student at the Faculty of Artificial Intelligence, Menoufia University, Class of 2027, based in Alexandria, Egypt.": "طالب علم بيانات في كلية الذكاء الاصطناعي، جامعة المنوفية، دفعة 2027، مقيم في الإسكندرية، مصر.",
  "Daily GitHub Streak": "سلسلة GitHub اليومية",
  "One real improvement to one of my projects, every day.": "تحسين حقيقي واحد في أحد مشاريعي، كل يوم.",
  "Open To": "متاح لـ",
  "AI internships, research collaboration, and interesting problems.": "تدريبات الذكاء الاصطناعي، والتعاون البحثي، والمشكلات المثيرة للاهتمام.",
  "Get in touch": "تواصل معي",
  "Get to Know Me": "تعرّف عليّ",
  "About Me": "نبذة عني",
  "My path into AI started with curiosity about how machines could understand language and images the way people do. That curiosity turned into a structured pursuit: a Bachelor's degree in Artificial Intelligence, an AI Engineer track with Microsoft through the Digital Egypt Pioneers Initiative, internships spanning banking and research, and a growing portfolio of projects across NLP, Computer Vision, and Reinforcement Learning.": "بدأت رحلتي مع الذكاء الاصطناعي من فضول حول كيفية فهم الآلات للغة والصور كما يفهمها البشر. تحوّل هذا الفضول إلى مسار منظّم: بكالوريوس في الذكاء الاصطناعي، ومسار مهندس ذكاء اصطناعي مع Microsoft ضمن مبادرة رواد مصر الرقمية، وتدريبات في القطاع المصرفي والبحثي، ومحفظة متنامية من المشاريع في معالجة اللغة الطبيعية والرؤية الحاسوبية والتعلم المعزز.",
  "Today, I am focused on building AI systems that are not just accurate, but explainable and trustworthy — work that comes through clearly in my graduation research on credibility assessment and contradiction detection in criminal interrogations, combining NLP, Knowledge Graphs, and Graph Neural Networks.": "اليوم أركّز على بناء أنظمة ذكاء اصطناعي لا تكون دقيقة فقط، بل قابلة للتفسير وجديرة بالثقة — وهو ما يظهر بوضوح في بحث تخرجي حول تقييم المصداقية واكتشاف التناقضات في الاستجوابات الجنائية، جامعًا بين معالجة اللغة الطبيعية والرسوم المعرفية والشبكات العصبية الرسومية.",
  "Current Focus Areas": "مجالات التركيز الحالية",
  "Machine Learning": "تعلم الآلة",
  "Deep Learning": "التعلم العميق",
  "Natural Language Processing": "معالجة اللغة الطبيعية",
  "Computer Vision": "الرؤية الحاسوبية",
  "Data Analytics": "تحليلات البيانات",
  "Explainable AI": "الذكاء الاصطناعي القابل للتفسير",
  "Location": "الموقع",
  "University": "الجامعة",
  "Menoufia University": "جامعة المنوفية",
  "Graduation": "التخرج",
  "Expected Jul 2027": "المتوقع: يوليو 2027",
  "Academic Background": "الخلفية الأكاديمية",
  "Bachelor of Artificial Intelligence": "بكالوريوس الذكاء الاصطناعي",
  "Menoufia University — Data Science Specialization": "جامعة المنوفية — تخصص علم البيانات",
  "Expected Graduation: July 2027": "التخرج المتوقع: يوليو 2027",
  "GPA": "المعدل التراكمي",
  "Specialization": "التخصص",
  "Data Science": "علم البيانات",
  "Expected Graduation": "التخرج المتوقع",
  "Jul 2027": "يوليو 2027",
  "Core Coursework": "المقررات الأساسية",
  "• Machine Learning Algorithms": "• خوارزميات تعلم الآلة",
  "• Data Structures & Algorithms": "• هياكل البيانات والخوارزميات",
  "• Statistical Analysis": "• التحليل الإحصائي",
  "• Database Systems": "• أنظمة قواعد البيانات",
  "• Probability & Linear Algebra": "• الاحتمالات والجبر الخطي",
  "Specialized Areas": "المجالات المتخصصة",
  "• Deep Learning & Neural Networks": "• التعلم العميق والشبكات العصبية",
  "• Computer Vision": "• الرؤية الحاسوبية",
  "• Natural Language Processing": "• معالجة اللغة الطبيعية",
  "• Knowledge Graphs & Graph Neural Networks": "• الرسوم المعرفية والشبكات العصبية الرسومية",
  "• Data Mining & Analytics": "• التنقيب عن البيانات والتحليلات",
  "Academic Achievements": "الإنجازات الأكاديمية",
  "• Vice Head of EduGate Student Activity (2023–2025), leading a 20+ member academic support team": "• نائب رئيس نشاط EduGate الطلابي (2023–2025)، وقائد فريق دعم أكاديمي يضم أكثر من 20 عضوًا",
  "• Recognized as Top Team Leader in the DEPI Leadership Program (2025)": "• تم تكريمي كأفضل قائد فريق في برنامج القيادة بمبادرة رواد مصر الرقمية (2025)",
  "• Guest Speaker for a Git & GitHub workshop at Menoufia University (2026)": "• متحدث ضيف في ورشة Git وGitHub بجامعة المنوفية (2026)",
  "• Currently leading a graduation research project on Explainable AI for Criminal Interrogation Analysis": "• أقود حاليًا مشروع بحث تخرج حول الذكاء الاصطناعي القابل للتفسير لتحليل الاستجوابات الجنائية",
  "Toolkit": "الأدوات",
  "Skills & Expertise": "المهارات والخبرات",
  "Programming Languages": "لغات البرمجة",
  "Data Analysis": "تحليل البيانات",
  "Model Training & Evaluation": "تدريب النماذج وتقييمها",
  "Feature Engineering": "هندسة الخصائص",
  "NLP & Computer Vision": "معالجة اللغة والرؤية الحاسوبية",
  "Image & Signal Processing": "معالجة الصور والإشارات",
  "Tools & Soft Skills": "الأدوات والمهارات الشخصية",
  "Leadership & Teamwork": "القيادة والعمل الجماعي",
  "Career Path": "المسار المهني",
  "Work Experience": "الخبرة العملية",
  "AI Engineer — Microsoft Track": "مهندس ذكاء اصطناعي — مسار Microsoft",
  "May 2025 – Nov 2025": "مايو 2025 – نوفمبر 2025",
  "Digital Egypt Pioneers Initiative (DEPI)": "مبادرة رواد مصر الرقمية (DEPI)",
  "Hybrid, Cairo, Egypt": "هجين، القاهرة، مصر",
  "Responsibilities": "المسؤوليات",
  "• Built 10+ AI projects spanning NLP, Computer Vision, and Predictive Modeling": "• بنيت أكثر من 10 مشاريع ذكاء اصطناعي في معالجة اللغة والرؤية الحاسوبية والنمذجة التنبؤية",
  "• Managed data preparation, model development, evaluation, and deployment": "• أدرت إعداد البيانات وتطوير النماذج وتقييمها ونشرها",
  "Technologies Used": "التقنيات المستخدمة",
  "Key Achievements": "أهم الإنجازات",
  "• Recognized as Top Team Leader of the DEPI Leadership Program": "• تم تكريمي كأفضل قائد فريق في برنامج القيادة بمبادرة رواد مصر الرقمية",
  "• Delivered 5+ end-to-end AI/ML projects with full evaluation pipelines": "• سلّمت أكثر من 5 مشاريع ذكاء اصطناعي/تعلم آلة متكاملة مع خطوط تقييم كاملة",
  "Impact / Results": "الأثر / النتائج",
  "• Worked across datasets containing 10,000+ records on Azure": "• عملت على مجموعات بيانات تضم أكثر من 10,000 سجل على Azure",
  "• Applied ML/DL techniques to real-world business problems": "• طبّقت تقنيات تعلم الآلة والتعلم العميق على مشكلات أعمال واقعية",
  "Summer Intern": "متدرب صيفي",
  "Jul 2025 – Aug 2025": "يوليو 2025 – أغسطس 2025",
  "Agricultural Bank of Egypt": "البنك الزراعي المصري",
  "Damanhour, Egypt": "دمنهور، مصر",
  "• Analyzed structured financial data and banking operations": "• حلّلت بيانات مالية منظمة وعمليات مصرفية",
  "• Managed email communications and assisted in client services": "• أدرت مراسلات البريد الإلكتروني وساعدت في خدمة العملاء",
  "Banking Systems": "الأنظمة المصرفية",
  "Data Entry": "إدخال البيانات",
  "• Improved data-entry accuracy across banking workflows": "• حسّنت دقة إدخال البيانات في سير العمل المصرفي",
  "• Processed 500+ high-value client checks weekly at 99.8% accuracy": "• عالجت أكثر من 500 شيك عميل عالي القيمة أسبوعيًا بدقة 99.8%",
  "• Expedited deposit timelines by two business days": "• سرّعت مواعيد الإيداع بمقدار يومي عمل",
  "AI Intern": "متدرب ذكاء اصطناعي",
  "Oct 2024 – Jan 2025": "أكتوبر 2024 – يناير 2025",
  "Remote": "عن بُعد",
  "• Developed ML models for classification tasks": "• طوّرت نماذج تعلم آلة لمهام التصنيف",
  "• Applied statistical analysis to financial datasets": "• طبّقت التحليل الإحصائي على مجموعات بيانات مالية",
  "• Improved model performance through feature engineering": "• حسّنت أداء النماذج عبر هندسة الخصائص",
  "• Achieved up to 95% accuracy on real-world datasets": "• حققت دقة تصل إلى 95% على مجموعات بيانات واقعية",
  "• Worked with financial datasets of 50,000+ records": "• عملت على مجموعات بيانات مالية تضم أكثر من 50,000 سجل",
  "Programming Instructor (Peer Teaching)": "مدرّب برمجة (تعليم الأقران)",
  "2024 – Present": "2024 – حتى الآن",
  "Menofia University": "جامعة المنوفية",
  "• Delivered peer-led programming and data science sessions": "• قدّمت جلسات برمجة وعلم بيانات بقيادة الأقران",
  "• Explained programming fundamentals, statistics, and intro ML concepts": "• شرحت أساسيات البرمجة والإحصاء ومفاهيم تعلم الآلة التمهيدية",
  "Statistics": "الإحصاء",
  "Teaching Tools": "أدوات التدريس",
  "• Mentored classmates through coding exercises and problem-solving": "• أرشدت زملائي خلال تمارين البرمجة وحل المشكلات",
  "• Ongoing peer-teaching role supporting multiple student cohorts": "• دور مستمر في تعليم الأقران يدعم دفعات طلابية متعددة",
  "Live Dashboard": "لوحة حية",
  "GitHub Activity": "نشاط GitHub",
  "Live stats pulled from": "إحصائيات حية من",
  "Selected Work": "أعمال مختارة",
  "Featured Projects": "المشاريع المميزة",
  "Search projects": "ابحث في المشاريع",
  "All": "الكل",
  "Reinforcement Learning": "التعلم المعزز",
  "ML Pipelines": "خطوط تعلم الآلة",
  "Complete": "مكتمل",
  "Watch Demo": "شاهد العرض",
  "In Progress": "قيد التنفيذ",
  "Problem:": "المشكلة:",
  "Dataset:": "البيانات:",
  "Architecture:": "المعمارية:",
  "Metrics:": "المقاييس:",
  "Status:": "الحالة:",
  "Approach:": "المنهجية:",
  "Remote Sensing": "الاستشعار عن بُعد",
  "Repository": "المستودع",
  "Watch on YouTube": "شاهد على YouTube",
  "GitHub Profile": "حساب GitHub",
  "Classify terrain types from satellite imagery for environmental monitoring.": "تصنيف أنواع التضاريس من صور الأقمار الصناعية للرصد البيئي.",
  "EuroSAT Sentinel-2, 27,000+ image samples, 10 land-cover classes.": "EuroSAT Sentinel-2، أكثر من 27,000 صورة، 10 فئات للغطاء الأرضي.",
  "CNN-based deep learning classifier with image preprocessing pipeline.": "مصنّف تعلم عميق قائم على CNN مع خط معالجة مسبقة للصور.",
  "92% accuracy · 89% F1-score.": "دقة 92% · درجة F1 قدرها 89%.",
  "Turn an image into a translated story through one automated pipeline.": "تحويل صورة إلى قصة مترجمة عبر خط آلي واحد.",
  "Real-time user-uploaded images via web app.": "صور يرفعها المستخدمون لحظيًا عبر تطبيق ويب.",
  "Azure Computer Vision + Hugging Face Transformers + Azure Translator, modular multi-stage workflow.": "Azure Computer Vision + محولات Hugging Face + مترجم Azure، في سير عمل معياري متعدد المراحل.",
  "Real-time, multilingual end-to-end generation.": "توليد لحظي متعدد اللغات من البداية للنهاية.",
  "Enable touchless computer interaction through hand gestures.": "تمكين التفاعل مع الحاسوب دون لمس عبر إيماءات اليد.",
  "Live webcam feed, 21-point hand landmark detection.": "بث مباشر من كاميرا الويب، مع اكتشاف 21 نقطة علامة لليد.",
  "MediaPipe landmark tracking + OpenCV gesture mapping.": "تتبع نقاط العلامات بـ MediaPipe + ربط الإيماءات بـ OpenCV.",
  "10 real-time gesture-based commands.": "10 أوامر لحظية قائمة على الإيماءات.",
  "Classify, verify, and summarize news at scale, including fake-news detection.": "تصنيف الأخبار والتحقق منها وتلخيصها على نطاق واسع، بما في ذلك اكتشاف الأخبار المزيفة.",
  "200,000+ news articles across 15 categories.": "أكثر من 200,000 مقال إخباري عبر 15 فئة.",
  "Ensemble of DistilBERT + RoBERTa with an LLM-based verification stage.": "تجميع من DistilBERT + RoBERTa مع مرحلة تحقق قائمة على نموذج لغوي كبير.",
  "84% F1-score on multi-class categorization.": "درجة F1 قدرها 84% في التصنيف متعدد الفئات.",
  "Train cooperative multi-agent football strategies with reinforcement learning.": "تدريب استراتيجيات كرة قدم تعاونية متعددة الوكلاء بالتعلم المعزز.",
  "Custom 20×20 grid-based simulated environment.": "بيئة محاكاة مخصصة قائمة على شبكة 20×20.",
  "DQN, Double DQN, and Dueling DQN across a 4-stage curriculum (24 checkpoints).": "DQN وDouble DQN وDueling DQN عبر منهج من 4 مراحل (24 نقطة حفظ).",
  "Up to 74% goal rate with emergent cooperative gameplay.": "معدل أهداف يصل إلى 74% مع لعب تعاوني ناشئ.",
  "Multi-Agent": "متعدد الوكلاء",
  "Explainable Credibility & Contradiction Detection": "اكتشاف المصداقية والتناقض القابل للتفسير",
  "Detect linguistic inconsistencies and credibility signals in criminal interrogation statements.": "اكتشاف التناقضات اللغوية ومؤشرات المصداقية في أقوال الاستجوابات الجنائية.",
  "Columbia-SRI-Colorado Corpus, LIAR Dataset, Deceptive Opinion Spam Corpus.": "مدونة Columbia-SRI-Colorado، ومجموعة LIAR، ومدونة آراء الخداع المزعجة.",
  "NLP + Knowledge Graphs + Graph Neural Networks with Explainable AI (XAI) layers.": "معالجة لغة طبيعية + رسوم معرفية + شبكات عصبية رسومية مع طبقات ذكاء اصطناعي قابل للتفسير (XAI).",
  "Graduation project — Stage 1 in progress (dataset collection & analysis).": "مشروع تخرج — المرحلة الأولى قيد التنفيذ (جمع البيانات وتحليلها).",
  "Knowledge Graphs": "الرسوم المعرفية",
  "Explore unsupervised representation learning for clustering high-dimensional data.": "استكشاف تعلم التمثيلات غير الموجّه لتجميع البيانات عالية الأبعاد.",
  "Deep Embedded Clustering (DEC) and Improved DEC using autoencoders.": "التجميع العميق المضمّن (DEC) وDEC المحسّن باستخدام المشفرات التلقائية.",
  "Autoencoders": "المشفرات التلقائية",
  "Unsupervised Learning": "التعلم غير الموجّه",
  "An end-to-end ML pipeline with automated training and evaluation.": "خط تعلم آلة متكامل مع تدريب وتقييم آليين.",
  "Configurable pipeline covering preprocessing through model evaluation.": "خط قابل للضبط يغطي من المعالجة المسبقة حتى تقييم النموذج.",
  "ML Pipeline": "خط تعلم آلة",
  "Automation": "الأتمتة",
  "Advanced image processing app with multiple filters and enhancement effects.": "تطبيق متقدم لمعالجة الصور مع مرشحات وتأثيرات تحسين متعددة.",
  "Classical and deep-learning-based image enhancement techniques.": "تقنيات تحسين صور كلاسيكية وقائمة على التعلم العميق.",
  "Image Enhancement": "تحسين الصور",
  "Customer complaints need traceable, evidence-based replies grounded in official policy, not free-form guesses.": "شكاوى العملاء تحتاج ردودًا قابلة للتتبع وقائمة على الأدلة ومستندة إلى السياسات الرسمية، لا تخمينات حرة.",
  "Policy PDF extraction & chunking, bge-m3 embeddings with a FAISS index, citation-backed retrieval, and a five-agent pipeline with guardrails and human-approval routing.": "استخراج ملفات PDF الخاصة بالسياسات وتقسيمها، وتضمينات bge-m3 مع فهرس FAISS، واسترجاع مدعوم بالاستشهادات، وخط من خمسة وكلاء مع ضوابط وتوجيه للموافقة البشرية.",
  "Data preparation and retrieval complete; agent integration built, interface and evaluation in progress.": "اكتمل إعداد البيانات والاسترجاع؛ وبُني تكامل الوكلاء، والواجهة والتقييم قيد التنفيذ.",
  "Extract claims and build claim graphs from Arabic online discussions without manual annotation.": "استخراج الادعاءات وبناء رسوم الادعاءات من المناقشات العربية عبر الإنترنت دون تعليق يدوي.",
  "ExaASC-derived Twitter data: 6,826 replies across 340 main posts with support / deny / comment labels.": "بيانات تويتر مشتقة من ExaASC: 6,826 ردًا عبر 340 منشورًا رئيسيًا مع وسوم تأييد / إنكار / تعليق.",
  "Preprocessing complete — audited, cleaned, leakage-checked grouped splits, 66/66 validation checks passed. Claim extraction and graph construction planned.": "اكتملت المعالجة المسبقة — تدقيق وتنظيف وتقسيمات مجمعة مُتحقق من عدم التسرب، ونجاح 66/66 فحص تحقق. استخراج الادعاءات وبناء الرسم مخطط لهما.",
  "Arabic NLP": "معالجة اللغة العربية",
  "Data Pipeline": "خط البيانات",
  "Detect and classify manufacturing defects on printed circuit boards.": "اكتشاف عيوب التصنيع في لوحات الدوائر المطبوعة وتصنيفها.",
  "SURF template registration, morphological candidate detection, CNN crop classification, and a validation-selected hybrid fusion policy.": "تسجيل قوالب SURF، واكتشاف مرشحين بالمورفولوجيا، وتصنيف قصاصات بـ CNN، وسياسة دمج هجينة مختارة بالتحقق.",
  "96.08% detection F1 @ IoU 0.30 on validation; 90.24% matched-box classification Macro-F1.": "درجة F1 للاكتشاف 96.08% عند IoU قدره 0.30 على بيانات التحقق؛ وMacro-F1 لتصنيف الصناديق المطابقة 90.24%.",
  "Screenshots are not enough when explaining an idea live — you need to draw over anything on screen.": "لقطات الشاشة لا تكفي عند شرح فكرة مباشرة — تحتاج أن ترسم فوق أي شيء على الشاشة.",
  "Local-first Windows app: transparent click-through overlay with pen/highlighter/laser tools, plus a layered vector canvas with undo/redo and PNG/SVG/PDF export. Fully offline, no account or telemetry.": "تطبيق Windows محلي أولًا: طبقة شفافة تنفذ عبرها النقرات مع أدوات قلم/تظليل/ليزر، إضافة إلى لوحة متجهات طبقية مع تراجع/إعادة وتصدير PNG/SVG/PDF. يعمل دون اتصال بالكامل، دون حساب أو قياس عن بُعد.",
  "188 automated tests; packaged Windows executable with CI releases.": "188 اختبارًا آليًا؛ وملف Windows تنفيذي مُحزّم مع إصدارات CI.",
  "Desktop App": "تطبيق سطح مكتب",
  "Lung & Colon Cancer Classification": "تصنيف سرطان الرئة والقولون",
  "Classify lung and colon histopathology tissue types with explainable, uncertainty-aware predictions.": "تصنيف أنواع أنسجة الرئة والقولون النسيجية بتنبؤات قابلة للتفسير وواعية بعدم اليقين.",
  "25,000 histopathology images, five tissue classes.": "25,000 صورة نسيجية، خمس فئات أنسجة.",
  "Custom CNN, VGG16, ResNet50, and ViT with a soft-voting ensemble, Grad-CAM explainability, out-of-distribution detection, and MC-Dropout uncertainty.": "CNN مخصصة وVGG16 وResNet50 وViT مع تجميع بالتصويت الناعم، وقابلية تفسير Grad-CAM، واكتشاف خارج التوزيع، وعدم يقين MC-Dropout.",
  "QALAM — Smart Pen": "QALAM — قلم ذكي",
  "Digitize handwriting without giving up real ink on ordinary paper.": "رقمنة الكتابة اليدوية دون التخلي عن الحبر الحقيقي على الورق العادي.",
  "A smart pen with a real-ink refill, Seeed XIAO nRF52840 with integrated IMU, FSR 402 pressure sensing, and BLE streaming for handwriting capture.": "قلم ذكي بأنبوبة حبر حقيقي، وSeeed XIAO nRF52840 مع IMU مدمج، واستشعار ضغط FSR 402، وبث BLE لالتقاط الكتابة اليدوية.",
  "Hardware prototype in development.": "نموذج العتاد الأولي قيد التطوير.",
  "Embedded": "أنظمة مدمجة",
  "Hardware": "عتاد",
  "No projects match your search.": "لا توجد مشاريع مطابقة لبحثك.",
  "Track Record": "سجل الإنجاز",
  "🏆 Advancements": "🏆 التقدّمات",
  "Completed the DEPI Microsoft Machine Learning Engineer Track": "أكملت مسار مهندس تعلم الآلة من Microsoft ضمن مبادرة رواد مصر الرقمية",
  "AI Intern at IEEE Delta, achieving up to 95% model accuracy": "متدرب ذكاء اصطناعي في IEEE Delta، بدقة نموذج تصل إلى 95%",
  "Summer Internship at Agricultural Bank of Egypt": "تدريب صيفي في البنك الزراعي المصري",
  "Built 20+ AI & Data Science projects across NLP, CV, and RL": "بنيت أكثر من 20 مشروع ذكاء اصطناعي وعلم بيانات في معالجة اللغة والرؤية الحاسوبية والتعلم المعزز",
  "Recognized as Top Team Leader in the DEPI Leadership Program": "تم تكريمي كأفضل قائد فريق في برنامج القيادة بمبادرة رواد مصر الرقمية",
  "Earned multiple AI & Machine Learning certifications": "حصلت على شهادات متعددة في الذكاء الاصطناعي وتعلم الآلة",
  "Quick Highlights": "أبرز النقاط",
  "20+ AI Projects Completed": "أكثر من 20 مشروع ذكاء اصطناعي مكتمل",
  "3+ Professional Internships": "أكثر من 3 تدريبات مهنية",
  "10+ Technical Certifications": "أكثر من 10 شهادات تقنية",
  "AI Student at Menoufia University": "طالب ذكاء اصطناعي بجامعة المنوفية",
  "Focused on ML, NLP, and Computer Vision": "أركّز على تعلم الآلة ومعالجة اللغة والرؤية الحاسوبية",
  "Open to Internships and Junior AI Roles": "متاح للتدريبات ووظائف الذكاء الاصطناعي للمبتدئين",
  "Credentials": "الاعتمادات",
  "DEPI AI & Machine Learning Engineer Program": "برنامج مهندس الذكاء الاصطناعي وتعلم الآلة بمبادرة رواد مصر الرقمية",
  "Issuer: Digital Egypt Pioneers Initiative (Microsoft Track)": "الجهة المانحة: مبادرة رواد مصر الرقمية (مسار Microsoft)",
  "Issued: Nov 2025": "صدرت: نوفمبر 2025",
  "DEPI Leadership Certificate": "شهادة القيادة من مبادرة رواد مصر الرقمية",
  "Issuer: Digital Egypt Pioneers Initiative": "الجهة المانحة: مبادرة رواد مصر الرقمية",
  "Issued: 2025 — Top Team Leader Recognition": "صدرت: 2025 — تكريم أفضل قائد فريق",
  "Summer Internship Certificate": "شهادة التدريب الصيفي",
  "Issuer: Agricultural Bank of Egypt": "الجهة المانحة: البنك الزراعي المصري",
  "Issued: Aug 2025": "صدرت: أغسطس 2025",
  "AI Internship Certificate": "شهادة تدريب الذكاء الاصطناعي",
  "Issuer: IEEE Delta": "الجهة المانحة: IEEE Delta",
  "Issued: Jan 2025": "صدرت: يناير 2025",
  "Additional course-based certifications in Python, statistics, and data analytics complete the credential set.": "شهادات إضافية قائمة على الدورات في Python والإحصاء وتحليلات البيانات تُكمل مجموعة الاعتمادات.",
  "Beyond the Code": "ما وراء الكود",
  "Open Source & Community": "المصدر المفتوح والمجتمع",
  "Open Source Projects": "مشاريع المصدر المفتوح",
  "Maintains and publishes all major projects publicly on": "أصون وأنشر جميع مشاريعي الرئيسية علنًا على",
  "Active contributor to peer and university project repositories": "مساهم نشط في مستودعات مشاريع الزملاء والجامعة",
  "Repositories span NLP, Computer Vision, and Reinforcement Learning": "تمتد المستودعات عبر معالجة اللغة والرؤية الحاسوبية والتعلم المعزز",
  "Community Involvement": "المشاركة المجتمعية",
  "Vice Head, EduGate Student Activity — led a 20+ member team (2023–2025)": "نائب رئيس نشاط EduGate الطلابي — قُدت فريقًا يضم أكثر من 20 عضوًا (2023–2025)",
  "Programming Instructor (Peer Teaching), Menofia University": "مدرّب برمجة (تعليم الأقران)، جامعة المنوفية",
  "Guest Speaker, Git & GitHub Workshop, NEX Student Activity (2026)": "متحدث ضيف، ورشة Git وGitHub، نشاط NEX الطلابي (2026)",
  "Team Leader, DEPI Leadership Program": "قائد فريق، برنامج القيادة بمبادرة رواد مصر الرقمية",
  "Let's Work Together": "لنعمل معًا",
  "Ready to bring your AI and data science projects to life?": "هل أنت مستعد لإحياء مشاريعك في الذكاء الاصطناعي وعلم البيانات؟",
  "Email Me": "راسلني",
  "Connect on LinkedIn": "تواصل عبر LinkedIn",
  "Email": "البريد الإلكتروني",
  "Download PDF": "تحميل PDF",
  "© 2026 Anas Mohamed El-Gezawy. All rights reserved.": "© 2026 أنس محمد الجيزاوي. جميع الحقوق محفوظة.",
  "Built with focus on AI, NLP, and Computer Vision": "بُني بتركيز على الذكاء الاصطناعي ومعالجة اللغة والرؤية الحاسوبية",
  "Contribution Calendar": "تقويم المساهمات",
  "Live from GitHub — updated daily": "مباشرة من GitHub — يُحدّث يوميًا",
  "Search projects...": "ابحث في المشاريع...",
  "Toggle theme": "تبديل المظهر",
  "Toggle menu": "تبديل القائمة",
  "Switch portfolio mode": "تبديل وضع الموقع",
  "Portfolio modes": "أوضاع الموقع",
  "Creative Mode active": "الوضع الإبداعي مفعّل",
  "Play project demo video": "تشغيل فيديو عرض المشروع",
  "Project demo video": "فيديو عرض المشروع",
  "Close video": "إغلاق الفيديو",
  "Back to top": "العودة إلى الأعلى",
  "GitHub contribution calendar for NsElgezawy": "تقويم مساهمات GitHub لـ NsElgezawy",
  "GitHub contribution activity graph for NsElgezawy": "رسم نشاط مساهمات GitHub لـ NsElgezawy",
  "GitHub stats for NsElgezawy": "إحصائيات GitHub لـ NsElgezawy",
  "GitHub streak stats for NsElgezawy": "إحصائيات سلسلة GitHub لـ NsElgezawy",
  "Most used languages for NsElgezawy": "اللغات الأكثر استخدامًا لـ NsElgezawy",
  "Switch to Arabic": "التبديل إلى العربية",
  "Switch to English": "التبديل إلى الإنجليزية",
  "AI News Intelligence System demo thumbnail": "صورة مصغرة لعرض نظام ذكاء الأخبار",
  "AI Vision Pipeline demo thumbnail": "صورة مصغرة لعرض خط الرؤية بالذكاء الاصطناعي",
  "Anas Mohamed El-Gezawy": "أنس محمد الجيزاوي",
  "Deep Clustering DEC IDEC thumbnail": "صورة مصغرة للتجميع العميق DEC IDEC",
  "Digital Image Processing Suite thumbnail": "صورة مصغرة لحزمة معالجة الصور الرقمية",
  "Explainable Credibility and Contradiction Detection thumbnail": "صورة مصغرة لاكتشاف المصداقية والتناقض القابل للتفسير",
  "GoalNet-RL Multi-Agent Football RL demo thumbnail": "صورة مصغرة لعرض GoalNet-RL لكرة القدم متعددة الوكلاء",
  "Hand Gesture System Control demo thumbnail": "صورة مصغرة لعرض التحكم في النظام بإيماءات اليد",
  "Land Type Classification Sentinel-2 demo thumbnail": "صورة مصغرة لعرض تصنيف أنواع الأراضي Sentinel-2",
  "VizionaryML thumbnail": "صورة مصغرة لـ VizionaryML",
  "Send a Message": "أرسل رسالة",
  "Your name": "اسمك",
  "Your email": "بريدك الإلكتروني",
  "Subject": "الموضوع",
  "Message": "الرسالة",
  "Write your message...": "اكتب رسالتك...",
  "Send Message": "إرسال الرسالة",
  "Sending...": "جارٍ الإرسال...",
  "Message sent successfully. I'll get back to you soon!": "تم إرسال الرسالة بنجاح. سأرد عليك قريبًا!",
  "Something went wrong. Please try again or email me directly.": "حدث خطأ ما. حاول مرة أخرى أو راسلني مباشرة عبر البريد الإلكتروني."
};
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
