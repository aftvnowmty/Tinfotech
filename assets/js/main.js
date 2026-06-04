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
