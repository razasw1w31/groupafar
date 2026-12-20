/* דרך ארץ גרופ – נגישות, העדפות תצוגה ואפקטי קול (עברית / RTL) */
(() => {
  'use strict';

  const STORAGE_KEY = 'groupIsraelA11y';
  const MIN_SCALE = 90;
  const MAX_SCALE = 150;
  const STEP = 10;
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const defaults = {
    contrast: false,
    dark: false,
    gray: false,
    links: false,
    readable: false,
    noMotion: false,
    cursor: false,
    sound: true,
    fontScale: 100,
  };

  const classMap = {
    contrast: 'a11y-contrast',
    dark: 'a11y-dark',
    gray: 'a11y-gray',
    links: 'a11y-links',
    readable: 'a11y-readable',
    noMotion: 'a11y-no-motion',
    cursor: 'a11y-cursor',
  };

  function loadState() {
    const state = { ...defaults };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return state;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return state;
      for (const key of Object.keys(defaults)) {
        if (key === 'fontScale') {
          const value = Number(saved.fontScale);
          if (Number.isFinite(value)) {
            state.fontScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value / STEP) * STEP));
          }
        } else if (typeof saved[key] === 'boolean') {
          state[key] = saved[key];
        }
      }
    } catch {
      /* localStorage may be blocked – keep defaults */
    }
    return state;
  }

  let state = loadState();
  let saveTimer = 0;

  function saveState() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        /* ignore storage errors */
      }
    }, 80);
  }

  function applyMotionPreference() {
    const videos = document.querySelectorAll('video.banner-video, video.hero-video');
    videos.forEach((video) => {
      video.muted = true;
      if (state.noMotion) {
        try { video.pause(); } catch { /* ignore */ }
        video.removeAttribute('autoplay');
      } else if (!reducedMotion.matches) {
        const playing = video.play();
        if (playing && playing.catch) playing.catch(() => {});
      }
    });
  }

  function applyState() {
    for (const [key, className] of Object.entries(classMap)) {
      root.classList.toggle(className, Boolean(state[key]));
    }
    root.classList.toggle('a11y-scaled', state.fontScale !== 100);
    root.style.setProperty('--a11y-zoom', String(state.fontScale / 100));
    applyMotionPreference();
  }

  /* ---------------------------------------------------------------- sounds */
  let audioCtx = null;

  function getAudio(force) {
    if (!force && !state.sound) return null;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }

  function tone(frequency, options = {}, force = false) {
    const ctx = getAudio(force);
    if (!ctx) return;
    const {
      duration = 0.08,
      type = 'sine',
      gain = 0.035,
      when = 0,
      slideTo = null,
    } = options;
    try {
      const start = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(amp).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    } catch {
      /* audio is optional */
    }
  }

  const sounds = {
    hover: (force) => tone(1040, { duration: 0.045, gain: 0.016 }, force),
    click: (force) => tone(620, { duration: 0.07, type: 'triangle', gain: 0.04, slideTo: 880 }, force),
    open: (force) => tone(520, { duration: 0.09, gain: 0.032, slideTo: 780 }, force),
    close: (force) => tone(680, { duration: 0.09, gain: 0.028, slideTo: 460 }, force),
    toggleOn: (force) => {
      tone(660, { duration: 0.08, gain: 0.036 }, force);
      tone(990, { duration: 0.11, gain: 0.03, when: 0.07 }, force);
    },
    toggleOff: (force) => {
      tone(720, { duration: 0.08, gain: 0.032 }, force);
      tone(480, { duration: 0.11, gain: 0.028, when: 0.07 }, force);
    },
    reset: (force) => {
      tone(600, { duration: 0.08, gain: 0.032 }, force);
      tone(760, { duration: 0.08, gain: 0.032, when: 0.08 }, force);
      tone(980, { duration: 0.12, gain: 0.028, when: 0.16 }, force);
    },
  };

  function playSound(name, force = false) {
    if (!force && !state.sound) return;
    if (typeof sounds[name] === 'function') sounds[name](force);
  }

  /* ------------------------------------------------- site-wide sound events */
  const INTERACTIVE = 'a, button, summary, input, textarea, select, [role="switch"], [role="button"], label, .service-card, .catalog-card';

  const wakeAudio = () => { getAudio(false); };
  document.addEventListener('pointerdown', wakeAudio, { passive: true, capture: true });
  document.addEventListener('keydown', wakeAudio, { capture: true });

  let lastHovered = null;
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const target = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
    if (!target || target === lastHovered) return;
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
    lastHovered = target;
    if (!audioCtx || audioCtx.state !== 'running' || !state.sound) return;
    playSound('hover');
  });
  document.addEventListener('pointerout', (event) => {
    if (!lastHovered) return;
    if (event.relatedTarget instanceof Node && lastHovered.contains(event.relatedTarget)) return;
    lastHovered = null;
  });
  document.addEventListener('click', (event) => {
    if (!state.sound) return;
    const target = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
    if (!target || target.closest('.a11y-widget')) return;
    playSound('click');
  }, true);

  /* --------------------------------------------------------------- widget UI */
  const ICONS = {
    contrast: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
    gray: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" opacity=".35"/></svg>',
    links: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/></svg>',
    readable: '<span class="a11y-glyph" aria-hidden="true">א</span>',
    noMotion: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 8.5v7M14.5 8.5v7"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5 19 12l-5.6 1.4L16.3 19l-2.6 1.2-2.9-5.6L7 18.5Z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
  };

  const TOGGLES = [
    ['contrast', 'ניגודיות גבוהה'],
    ['dark', 'מצב כהה'],
    ['gray', 'גווני אפור'],
    ['links', 'הדגשת קישורים'],
    ['readable', 'גופן קריא'],
    ['noMotion', 'עצירת אנימציות'],
    ['cursor', 'סמן גדול'],
    ['sound', 'אפקטי קול'],
  ];

  const toggleMarkup = TOGGLES.map(([key, label]) => `
    <button type="button" class="a11y-toggle" role="switch" aria-checked="false" data-setting="${key}">
      <span class="a11y-toggle-icon" aria-hidden="true">${ICONS[key]}</span>
      <span class="a11y-toggle-label">${label}</span>
    </button>`).join('');

  const widget = document.createElement('div');
  widget.className = 'a11y-widget';
  widget.setAttribute('data-a11y-widget', '');
  widget.innerHTML = `
    <div class="a11y-panel" id="a11y-panel" role="dialog" aria-labelledby="a11y-panel-title" aria-describedby="a11y-panel-desc" hidden>
      <div class="a11y-panel-head">
        <div>
          <h2 id="a11y-panel-title">הגדרות נגישות</h2>
          <p id="a11y-panel-desc">התאימו את האתר לצרכים שלכם</p>
        </div>
        <button type="button" class="a11y-close" aria-label="סגירת תפריט הנגישות">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div class="a11y-panel-body">
        <div class="a11y-font-row" role="group" aria-labelledby="a11y-font-label">
          <span class="a11y-font-label" id="a11y-font-label">גודל טקסט</span>
          <div class="a11y-font-controls">
            <button type="button" class="a11y-step" data-action="font-down" aria-label="הקטנת גודל הטקסט">A−</button>
            <output class="a11y-font-value" id="a11y-font-value">100%</output>
            <button type="button" class="a11y-step" data-action="font-up" aria-label="הגדלת גודל הטקסט">A+</button>
          </div>
        </div>
        <div class="a11y-options" role="group" aria-label="אפשרויות נגישות ותצוגה">
          ${toggleMarkup}
        </div>
        <button type="button" class="a11y-reset">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M20 20v-6h-6"/><path d="M5.5 15a7.5 7.5 0 0 0 12.8 2.5M18.5 9A7.5 7.5 0 0 0 5.7 6.5"/></svg>
          <span>איפוס כל ההגדרות</span>
        </button>
        <p class="a11y-note">ההעדפות נשמרות אוטומטית בדפדפן</p>
        <div class="a11y-panel-links">
          <a href="/accessibility/">הצהרת הנגישות</a>
        </div>
      </div>
    </div>
    <button type="button" class="a11y-launcher" title="נגישות" aria-expanded="false" aria-controls="a11y-panel" aria-label="פתיחת תפריט נגישות">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="4.2" r="1.85" fill="currentColor" stroke="none"/>
        <path d="M8 9.7h7.2"/>
        <path d="M12 6.4v5.8"/>
        <path d="M12 12.2 16.5 13.5l1.45 4.35"/>
        <circle cx="12" cy="16.9" r="4.15"/>
      </svg>
    </button>
    <p class="a11y-sr" role="status" aria-live="polite" aria-atomic="true"></p>`;

  root.appendChild(widget);

  const launcher = widget.querySelector('.a11y-launcher');
  const panel = widget.querySelector('.a11y-panel');
  const closeButton = widget.querySelector('.a11y-close');
  const statusEl = widget.querySelector('.a11y-sr');
  const fontValueEl = widget.querySelector('.a11y-font-value');
  const fontDown = widget.querySelector('[data-action="font-down"]');
  const fontUp = widget.querySelector('[data-action="font-up"]');
  const resetButton = widget.querySelector('.a11y-reset');
  const toggleButtons = Array.from(widget.querySelectorAll('.a11y-toggle'));

  function announce(message) {
    statusEl.textContent = '';
    window.setTimeout(() => { statusEl.textContent = message; }, 40);
  }

  function syncWidget() {
    fontValueEl.textContent = `${state.fontScale}%`;
    fontDown.disabled = state.fontScale <= MIN_SCALE;
    fontUp.disabled = state.fontScale >= MAX_SCALE;
    toggleButtons.forEach((button) => {
      button.setAttribute('aria-checked', String(Boolean(state[button.dataset.setting])));
    });
  }

  function setSetting(key, value, label) {
    if (state[key] === value) return;
    state[key] = value;
    applyState();
    syncWidget();
    saveState();
    announce(`${label} ${value ? 'הופעל' : 'בוטל'}`);
    if (value) {
      playSound('toggleOn');
    } else {
      playSound('toggleOff', key === 'sound');
    }
  }

  function changeFontScale(delta) {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, state.fontScale + delta));
    if (next === state.fontScale) return;
    state.fontScale = next;
    applyState();
    syncWidget();
    saveState();
    announce(`גודל הטקסט ${next} אחוז`);
    playSound('click');
  }

  function resetSettings() {
    state = { ...defaults };
    applyState();
    syncWidget();
    saveState();
    announce('כל הגדרות הנגישות אופסו');
    playSound('reset', true);
  }

  function openPanel() {
    if (!panel.hidden) return;
    widget.classList.add('is-open');
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'סגירת תפריט נגישות');
    playSound('open');
    announce('תפריט הנגישות נפתח');
    closeButton.focus({ preventScroll: true });
  }

  function closePanel(returnFocus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    widget.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'פתיחת תפריט נגישות');
    playSound('close');
    announce('תפריט הנגישות נסגר');
    if (returnFocus) launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });
  closeButton.addEventListener('click', () => closePanel());
  toggleButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.setting;
      const label = button.querySelector('.a11y-toggle-label').textContent;
      setSetting(key, !state[key], label);
    });
  });
  fontDown.addEventListener('click', () => changeFontScale(-STEP));
  fontUp.addEventListener('click', () => changeFontScale(STEP));
  resetButton.addEventListener('click', resetSettings);

  document.addEventListener('pointerdown', (event) => {
    if (!panel.hidden && event.target instanceof Node && !widget.contains(event.target)) closePanel(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      closePanel();
    }
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = Array.from(panel.querySelectorAll('button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  applyState();
  syncWidget();

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', applyMotionPreference);
  }
})();
