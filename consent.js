/* דרך ארץ גרופ – הודעת עוגיות והסכמה (ללא עוגיות מעקב) */
(() => {
  'use strict';

  const STORAGE_KEY = 'groupIsraelCookieConsent';
  const VERSION = 1;
  const root = document.documentElement;
  let banner = null;
  let resizeObserver = null;

  function loadConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== VERSION) return null;
      if (data.choice !== 'all' && data.choice !== 'essential') return null;
      return data;
    } catch {
      return null;
    }
  }

  function measureBanner() {
    if (!banner || banner.hidden) return;
    root.style.setProperty('--cookie-banner-height', `${banner.offsetHeight}px`);
  }

  function hideBanner() {
    if (!banner) return;
    banner.hidden = true;
    root.classList.remove('cookie-banner-open');
    root.style.removeProperty('--cookie-banner-height');
  }

  function saveConsent(choice) {
    const data = { version: VERSION, choice, date: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable – the banner will appear again on the next page */
    }
    hideBanner();
  }

  function buildBanner() {
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.id = 'cookie-banner';
    banner.hidden = true;
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'הודעת שימוש בעוגיות ובאחסון מקומי');
    banner.innerHTML = `
      <div class="cookie-banner-inner">
        <span class="cookie-banner-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9 3.4 3.4 0 0 1-4.4-4.4A3.4 3.4 0 0 1 12 3Z"/><circle cx="8.4" cy="10" r=".8" fill="currentColor" stroke="none"/><circle cx="11.5" cy="15.6" r=".8" fill="currentColor" stroke="none"/><circle cx="15.6" cy="12.6" r=".8" fill="currentColor" stroke="none"/></svg>
        </span>
        <div class="cookie-banner-copy">
          <h2>אנחנו משתמשים בקובצי Cookie ובאחסון מקומי</h2>
          <p>האתר משתמש באחסון הכרחי בלבד: שמירת העדפות הנגישות והבחירה שלכם. אין עוגיות פרסום, ניתוח או מעקב. פרטים נוספים ב<a href="/cookies/">מדיניות העוגיות</a> וב<a href="/privacy/">מדיניות הפרטיות</a>.</p>
        </div>
        <div class="cookie-banner-actions">
          <button type="button" class="cookie-accept" data-cookie-choice="all">אישור והמשך</button>
          <button type="button" class="cookie-essential" data-cookie-choice="essential">רק הכרחי</button>
        </div>
      </div>`;
    root.appendChild(banner);

    banner.querySelector('.cookie-accept').addEventListener('click', () => saveConsent('all'));
    banner.querySelector('.cookie-essential').addEventListener('click', () => saveConsent('essential'));

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(measureBanner);
      resizeObserver.observe(banner);
    }
  }

  function showBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
    root.classList.add('cookie-banner-open');
    measureBanner();
    window.requestAnimationFrame(measureBanner);
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target instanceof Element ? event.target.closest('[data-cookie-settings]') : null;
    if (!trigger) return;
    event.preventDefault();
    showBanner();
    if (banner) {
      const firstButton = banner.querySelector('.cookie-accept');
      if (firstButton) firstButton.focus({ preventScroll: true });
    }
  });

  window.addEventListener('resize', measureBanner, { passive: true });
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && loadConsent()) hideBanner();
  });

  if (!loadConsent()) showBanner();
})();
