// Accessibility widget (built locally, no third-party scripts).
// Preferences are stored in localStorage under "deg-a11y" and applied on every page.
(() => {
  const KEY = 'deg-a11y';
  const root = document.documentElement;
  const script = document.currentScript || document.querySelector('script[src$="a11y.js"]');
  const base = script ? script.getAttribute('src').replace(/a11y\.js$/, '') : '';
  const TEXT_STEPS = [1, 1.1, 1.2, 1.3];
  const TOGGLES = [
    ['contrast', 'ניגודיות גבוהה'],
    ['grayscale', 'גווני אפור'],
    ['invert', 'היפוך צבעים'],
    ['links', 'הדגשת קישורים'],
    ['readable', 'גופן קריא'],
    ['nomotion', 'עצירת אנימציות'],
  ];
  const COLOR_MODES = ['contrast', 'grayscale', 'invert'];

  const defaults = () => ({ text: 0, contrast: false, grayscale: false, invert: false, links: false, readable: false, nomotion: false });
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      return Object.assign(defaults(), JSON.parse(raw));
    } catch (e) { return defaults(); }
  }
  function save(s) {
    try {
      if (JSON.stringify(s) === JSON.stringify(defaults())) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) { /* storage unavailable: settings apply for this page only */ }
  }
  let state = load();

  let panel, toggleBtn, textValue, live;
  function syncUI() {
    if (!panel) return;
    for (const [k] of TOGGLES) {
      const b = panel.querySelector('[data-a11y="' + k + '"]');
      if (b) b.setAttribute('aria-pressed', String(!!state[k]));
    }
    textValue.textContent = Math.round(TEXT_STEPS[state.text] * 100) + '%';
    panel.querySelector('[data-a11y="text-inc"]').disabled = state.text >= TEXT_STEPS.length - 1;
    panel.querySelector('[data-a11y="text-dec"]').disabled = state.text <= 0;
  }
  function announce(msg) { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); } }

  function apply() {
    state.text = Math.max(0, Math.min(TEXT_STEPS.length - 1, state.text | 0));
    root.style.zoom = state.text ? String(TEXT_STEPS[state.text]) : '';
    for (const [k] of TOGGLES) root.classList.toggle('a11y-' + k, !!state[k]);
    document.querySelectorAll('video[autoplay]').forEach((v) => { if (state.nomotion) v.pause(); });
    syncUI();
  }

  function build() {
    const wrap = document.createElement('div');
    wrap.className = 'a11y-widget';
    wrap.innerHTML =
      '<button class="a11y-toggle" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-label="תפריט נגישות">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.2" r="2.2" fill="currentColor"/><path d="M3.5 8.2c2.7.9 5.6 1.3 8.5 1.3s5.8-.4 8.5-1.3M12 9.5v4.3m0 0-2.6 6.7m2.6-6.7 2.6 6.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<div class="a11y-panel" id="a11y-panel" role="dialog" aria-labelledby="a11y-title" hidden>' +
        '<div class="a11y-panel-head">' +
          '<h2 id="a11y-title">התאמות נגישות</h2>' +
          '<button class="a11y-close" type="button" aria-label="סגירת תפריט הנגישות">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="a11y-text-row" role="group" aria-labelledby="a11y-text-label">' +
          '<span id="a11y-text-label">גודל טקסט</span>' +
          '<div class="a11y-text-controls">' +
            '<button type="button" data-a11y="text-dec" >א−<span class="visually-hidden"> הקטנת טקסט</span></button>' +
            '<output class="a11y-text-value" aria-live="polite">100%</output>' +
            '<button type="button" data-a11y="text-inc" >א+<span class="visually-hidden"> הגדלת טקסט</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="a11y-options">' +
          TOGGLES.map(([k, label]) => '<button type="button" class="a11y-option" data-a11y="' + k + '" aria-pressed="false"><span class="a11y-check" aria-hidden="true"></span>' + label + '</button>').join('') +
        '</div>' +
        '<button type="button" class="a11y-reset" data-a11y="reset">איפוס הגדרות</button>' +
        '<a class="a11y-statement" href="' + base + 'accessibility.html">להצהרת הנגישות</a>' +
        '<p class="a11y-live visually-hidden" aria-live="polite"></p>' +
      '</div>';
    document.body.appendChild(wrap);
    panel = wrap.querySelector('.a11y-panel');
    toggleBtn = wrap.querySelector('.a11y-toggle');
    textValue = wrap.querySelector('.a11y-text-value');
    live = wrap.querySelector('.a11y-live');

    const open = () => {
      panel.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      panel.querySelector('.a11y-close').focus();
    };
    const close = (returnFocus = true) => {
      if (panel.hidden) return;
      panel.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) toggleBtn.focus();
    };
    toggleBtn.addEventListener('click', () => (panel.hidden ? open() : close()));
    wrap.querySelector('.a11y-close').addEventListener('click', () => close());
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
    document.addEventListener('click', (e) => { if (!panel.hidden && !wrap.contains(e.target)) close(false); });
    panel.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = Array.from(panel.querySelectorAll('button:not([disabled]), a[href]'));
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });

    panel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a11y]');
      if (!b) return;
      const k = b.dataset.a11y;
      if (k === 'text-inc') state.text++;
      else if (k === 'text-dec') state.text--;
      else if (k === 'reset') { state = defaults(); announce('הגדרות הנגישות אופסו'); }
      else {
        state[k] = !state[k];
        if (state[k] && COLOR_MODES.includes(k)) COLOR_MODES.forEach((m) => { if (m !== k) state[m] = false; });
      }
      save(state);
      apply();
    });
    syncUI();
  }

  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { build(); apply(); });
  else { build(); apply(); }
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); apply(); } });
})();
