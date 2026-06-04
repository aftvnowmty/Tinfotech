(function () {
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  const year = document.querySelector('#year');

  if (year) year.textContent = new Date().getFullYear();

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal effect, applied automatically to main visual blocks.
  const revealSelectors = [
    '.section-heading', '.split > *', '.service-card', '.timeline-item', '.solution-card',
    '.story-grid > *', '.metric', '.tech-cloud span', '.use-case-grid article', '.contact-grid > *',
    '.carousel', '.logo-marquee'
  ];
  const revealItems = document.querySelectorAll(revealSelectors.join(','));
  revealItems.forEach((el, index) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('reveal-visible'));
  }

  // Animated counters, similar to corporate numeric indicators.
  const counters = document.querySelectorAll('.counter');
  const runCounter = (counter) => {
    if (counter.dataset.done === 'true') return;
    counter.dataset.done = 'true';
    const target = Number(counter.dataset.target || 0);
    const suffix = counter.dataset.suffix || '';
    const duration = prefersReducedMotion ? 1 : 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.counter').forEach(runCounter);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.counter-scope').forEach((scope) => counterObserver.observe(scope));
  } else {
    counters.forEach(runCounter);
  }

  // Lightweight carousel with arrows, dots and optional autoplay.
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const prev = carousel.querySelector('.carousel-prev');
    const next = carousel.querySelector('.carousel-next');
    const dotsWrap = carousel.querySelector('.carousel-dots');
    let active = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
    let timer;

    if (!slides.length) return;

    const dots = slides.map((_, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Ir al slide ${i + 1}`);
      button.addEventListener('click', () => show(i, true));
      dotsWrap && dotsWrap.appendChild(button);
      return button;
    });

    const show = (index, userAction) => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === active));
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === active));
      if (userAction) restart();
    };

    const restart = () => {
      if (timer) clearInterval(timer);
      if (carousel.dataset.carousel === 'auto' && !prefersReducedMotion) {
        const interval = Number(carousel.dataset.interval || 5000);
        timer = setInterval(() => show(active + 1, false), interval);
      }
    };

    prev && prev.addEventListener('click', () => show(active - 1, true));
    next && next.addEventListener('click', () => show(active + 1, true));
    carousel.addEventListener('mouseenter', () => timer && clearInterval(timer));
    carousel.addEventListener('mouseleave', restart);
    show(active, false);
    restart();
  });

  // Bottom-right scroll progress wheel. It fills and rotates as the visitor scrolls.
  const scrollProgress = document.querySelector('.scroll-progress');
  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(100, Math.max(0, (scrollTop / scrollable) * 100));
    scrollProgress.style.setProperty('--progress', progress.toFixed(2));
    scrollProgress.style.setProperty('--rotation', `${progress * 7.2}deg`);
    scrollProgress.classList.toggle('is-at-top', progress < 2);
  };

  if (scrollProgress) {
    scrollProgress.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
  }

})();


(function () {
  const saveBtn = document.querySelector('#save-json-btn');
  const loadBtn = document.querySelector('#load-json-btn');
  const loadFileInput = document.querySelector('#load-json-file');
  const toast = document.querySelector('#json-toast');
  const paletteSelect = document.querySelector('#palette-select');
  const paletteDots = document.querySelector('#palette-dots');
  const skipSelectors = '.site-header img, .hero-art, .scroll-progress, .json-actions, .json-action-btn, .json-file-input, .json-toast, svg, script, style';
  const editableSelectors = [
    'title',
    '.main-nav a',
    '.hero-copy .eyebrow', '.hero-copy h1', '.hero-copy .hero-text', '.hero-actions .btn', '.trust-row span:not(.counter)',
    '.intro-section .eyebrow', '.intro-section h2', '.intro-section .split > p',
    '.section-heading .eyebrow', '.section-heading h2', '.section-heading > p',
    '.carousel-slide .slide-kicker', '.carousel-slide h3', '.carousel-slide p',
    '.service-card .card-icon', '.service-card h3', '.service-card p',
    '.timeline-item span', '.timeline-item h3', '.timeline-item p',
    '.solution-card h3', '.solution-card p', '.solution-card li',
    '.story-grid .eyebrow', '.story-grid h2', '.story-grid > p',
    '.metric span:not(.counter)', '.tech-cloud span',
    '.use-case-grid article h3', '.use-case-grid article p',
    '.marquee-track span', '.story-person strong', '.story-person span', '.story-person em', '.testimonial-card > p',
    '.contact-grid .eyebrow', '.contact-grid h2', '.contact-grid p', '.contact-details a', '.contact-details span',
    '.contact-form label', '.contact-form option', '.contact-form button', '.form-note',
    '.site-footer h3', '.site-footer a', '.site-footer p', '.footer-bottom span'
  ];

  const blockTags = new Set(['H1','H2','H3','P','ARTICLE','DIV','LI','FORM','LABEL']);
  const saved = {};

  const palettes = {
    theseus: {
      name: 'Theseus original',
      colors: {
        '--navy-950': '#07172f', '--navy-900': '#0b1f3a', '--navy-800': '#123b63',
        '--gold-500': '#c9a227', '--gold-400': '#e2bd43',
        '--slate-900': '#111827', '--slate-700': '#374151', '--slate-500': '#6b7280',
        '--slate-200': '#e5e7eb', '--slate-100': '#f4f6f8', '--white': '#ffffff'
      }
    },
    sapphire: {
      name: 'Azul ejecutivo',
      colors: {
        '--navy-950': '#061525', '--navy-900': '#08284a', '--navy-800': '#0f5f99',
        '--gold-500': '#3bb2ff', '--gold-400': '#78d4ff',
        '--slate-900': '#0f172a', '--slate-700': '#334155', '--slate-500': '#64748b',
        '--slate-200': '#e2e8f0', '--slate-100': '#f1f5f9', '--white': '#ffffff'
      }
    },
    graphite: {
      name: 'Grafito premium',
      colors: {
        '--navy-950': '#0b0d10', '--navy-900': '#171a20', '--navy-800': '#303744',
        '--gold-500': '#b89b5e', '--gold-400': '#dec27b',
        '--slate-900': '#15171a', '--slate-700': '#41464f', '--slate-500': '#747b86',
        '--slate-200': '#e7e5e1', '--slate-100': '#f6f4f0', '--white': '#ffffff'
      }
    },
    emerald: {
      name: 'Verde sistemas',
      colors: {
        '--navy-950': '#061d1a', '--navy-900': '#08332d', '--navy-800': '#0b5a4d',
        '--gold-500': '#38d39f', '--gold-400': '#7be7c4',
        '--slate-900': '#10201d', '--slate-700': '#36534d', '--slate-500': '#6b7f7a',
        '--slate-200': '#dfe8e5', '--slate-100': '#f1f8f5', '--white': '#ffffff'
      }
    },
    copper: {
      name: 'Cobre tecnológico',
      colors: {
        '--navy-950': '#1f120b', '--navy-900': '#3a2114', '--navy-800': '#704326',
        '--gold-500': '#d97732', '--gold-400': '#f4a261',
        '--slate-900': '#1f1712', '--slate-700': '#4b3f38', '--slate-500': '#7a6f68',
        '--slate-200': '#eadfd7', '--slate-100': '#faf3ee', '--white': '#ffffff'
      }
    }
  };
  let activePalette = 'theseus';

  function applyPalette(name) {
    const palette = palettes[name] || palettes.theseus;
    activePalette = palettes[name] ? name : 'theseus';
    Object.entries(palette.colors).forEach(([key, value]) => document.documentElement.style.setProperty(key, value));
    if (paletteSelect) paletteSelect.value = activePalette;
    if (paletteDots) {
      const previewKeys = ['--navy-950', '--navy-800', '--gold-500', '--slate-100', '--white'];
      paletteDots.innerHTML = previewKeys.map((key) => `<span class="palette-dot" style="background:${palette.colors[key]}"></span>`).join('');
    }
  }

  applyPalette(activePalette);
  paletteSelect && paletteSelect.addEventListener('change', () => {
    applyPalette(paletteSelect.value);
    showToast('Paleta actualizada');
  });

  const cleanText = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

  const makeKey = (el, index) => {
    const section = el.closest('section, header, footer');
    const sectionId = section ? (section.id || Array.from(section.classList).join('-') || section.tagName.toLowerCase()) : 'document';
    const tag = el.tagName.toLowerCase();
    const seed = cleanText(el).slice(0, 40).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    return `${sectionId}.${tag}.${index}.${seed || 'text'}`;
  };

  const unwrapLabelText = (label) => {
    // Labels often contain inputs. To avoid making form controls editable, wrap only the first text node.
    const firstText = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (!firstText) return label;
    const span = document.createElement('span');
    span.textContent = firstText.textContent.trim();
    span.className = 'label-text-inline';
    label.insertBefore(span, firstText);
    label.removeChild(firstText);
    return span;
  };

  let rawItems = [];
  editableSelectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (el.matches(skipSelectors) || el.closest('.hero-art, .scroll-progress, .json-actions, .json-action-btn, .json-toast')) return;
      if (el.tagName === 'LABEL') {
        rawItems.push(unwrapLabelText(el));
      } else {
        rawItems.push(el);
      }
    });
  });

  const items = Array.from(new Set(rawItems)).filter((el) => cleanText(el).length > 0);

  items.forEach((el, index) => {
    if (el.dataset.editReady === 'true') return;
    const key = makeKey(el, index);
    el.dataset.editKey = key;
    el.dataset.editReady = 'true';

    if (saved[key] && typeof saved[key].text === 'string') {
      el.textContent = saved[key].text;
    }

    const isBlockEditable = blockTags.has(el.tagName) || getComputedStyle(el).display === 'block';
    const wrap = document.createElement(isBlockEditable ? 'div' : 'span');
    wrap.className = 'editable-wrap';
    if (isBlockEditable) wrap.classList.add('block-edit');
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);

    el.classList.add('editable-text');
    el.setAttribute('spellcheck', 'true');

    const pencil = document.createElement('button');
    pencil.type = 'button';
    pencil.className = 'inline-edit-pencil';
    pencil.innerHTML = '✎';
    pencil.setAttribute('aria-label', 'Editar texto');
    wrap.appendChild(pencil);

    const finish = () => {
      el.contentEditable = 'false';
      el.classList.remove('is-editing');
      pencil.classList.remove('is-active');
    };

    pencil.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      el.contentEditable = 'true';
      el.classList.add('is-editing');
      pencil.classList.add('is-active');
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      el.focus();
    });

    el.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish();
      }
      if (event.key === 'Enter' && !event.shiftKey && !['P','LI'].includes(el.tagName)) {
        event.preventDefault();
        finish();
      }
    });
    el.addEventListener('blur', finish);
  });

  function collectContent() {
    const fields = items.map((el, index) => ({
      key: el.dataset.editKey || makeKey(el, index),
      tag: el.tagName.toLowerCase(),
      text: cleanText(el)
    }));

    const formFields = Array.from(document.querySelectorAll('input, textarea, select')).map((el) => ({
      name: el.getAttribute('name') || '',
      type: el.tagName.toLowerCase() === 'select' ? 'select' : (el.getAttribute('type') || el.tagName.toLowerCase()),
      placeholder: el.getAttribute('placeholder') || '',
      value: el.value || ''
    }));

    return {
      brand: 'Theseus Infotech',
      businessLine: 'Consultoría de SAP y de sistemas',
      exportedAt: new Date().toISOString(),
      page: {
        title: document.title,
        language: document.documentElement.lang || 'es-MX'
      },
      palette: {
        id: activePalette,
        name: (palettes[activePalette] || palettes.theseus).name,
        colors: (palettes[activePalette] || palettes.theseus).colors
      },
      fields,
      formFields
    };
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function applyImportedContent(content) {
    if (!content || !Array.isArray(content.fields)) {
      showToast('JSON no compatible');
      return;
    }

    const byKey = new Map(content.fields.map((field) => [field.key, field]));
    const byIndex = content.fields;

    items.forEach((el, index) => {
      const key = el.dataset.editKey || makeKey(el, index);
      const imported = byKey.get(key) || byIndex[index];
      if (imported && typeof imported.text === 'string') {
        el.textContent = imported.text;
      }
    });

    if (Array.isArray(content.formFields)) {
      const formElements = Array.from(document.querySelectorAll('input:not(.json-file-input), textarea, select'));
      formElements.forEach((el, index) => {
        const name = el.getAttribute('name') || '';
        const imported = content.formFields.find((field) => field.name && field.name === name) || content.formFields[index];
        if (imported && typeof imported.value === 'string') el.value = imported.value;
      });
    }

    if (content.palette && content.palette.id) {
      applyPalette(content.palette.id);
    }

    showToast('JSON cargado');
  }

  function loadJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const content = JSON.parse(String(reader.result || '{}'));
        applyImportedContent(content);
      } catch (error) {
        showToast('JSON inválido');
      } finally {
        if (loadFileInput) loadFileInput.value = '';
      }
    };
    reader.onerror = () => showToast('No se pudo leer el archivo');
    reader.readAsText(file);
  }

  function downloadJson() {
    const content = collectContent();
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = `theseus-infotech-contenido-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('JSON descargado');
  }

  saveBtn && saveBtn.addEventListener('click', downloadJson);
  loadBtn && loadBtn.addEventListener('click', () => loadFileInput && loadFileInput.click());
  loadFileInput && loadFileInput.addEventListener('change', (event) => loadJsonFile(event.target.files && event.target.files[0]));
})();
