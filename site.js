// Site-wide enhancements: header state, back-to-top, scroll reveals, footer year.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const backToTop = document.querySelector('.back-to-top');

  // Header shadow once the page is scrolled, and back-to-top visibility.
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (backToTop) {
        const show = y > window.innerHeight * 0.9;
        if (show && backToTop.hidden) backToTop.hidden = false;
        backToTop.classList.toggle('is-visible', show);
        if (!show && !backToTop.hidden) {
          // Keep an invisible control out of the tab order.
          if (document.activeElement === backToTop) {
            const fallback = document.querySelector('.site-header .brand');
            if (fallback) fallback.focus({ preventScroll: true });
          }
          window.setTimeout(() => {
            if (!backToTop.classList.contains('is-visible')) backToTop.hidden = true;
          }, 240);
        }
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      const brand = document.querySelector('.site-header .brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  // Scroll reveals: only elements that start below the fold are hidden, so
  // nothing already on screen flashes, and content stays visible without JS.
  const targets = document.querySelectorAll(
    '.about, .services .ruled-title, .service-grid > li, .works, .contact, .catalog-card, .service-detail-copy, .service-media, .related-service-nav, .contact-details, .contact-inquiry, .not-found-links'
  );
  if ('IntersectionObserver' in window && !reduceMotion.matches && targets.length) {
    const pending = [];
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add('reveal');
        pending.push(el);
      }
    });
    // Small stagger between siblings that enter together (cards in a grid).
    document.querySelectorAll('.service-grid, .service-catalog').forEach((grid) => {
      Array.from(grid.children).forEach((child, i) => {
        const item = child.classList.contains('reveal') ? child : child.querySelector('.reveal');
        if (item) item.style.setProperty('--reveal-delay', `${Math.min(i, 5) * 60}ms`);
      });
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    pending.forEach((el) => observer.observe(el));
  }

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
