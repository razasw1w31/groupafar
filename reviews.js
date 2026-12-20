(() => {
  const scroller = document.getElementById('review-list');
  if (!scroller) return;
  const track = scroller.querySelector('.review-track');
  if (!track) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SPEED = 38;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startScroll = 0;
  let lastTs = 0;
  let pointerId = null;

  function noMotion() {
    return reducedMotion.matches || document.documentElement.classList.contains('a11y-no-motion');
  }

  function loopEnabled() {
    const clone = track.querySelector('.review-group[aria-hidden="true"]');
    return !clone || window.getComputedStyle(clone).display !== 'none';
  }

  function wrap() {
    if (!loopEnabled()) return;
    const first = track.querySelector('.review-group');
    const cycle = first ? first.offsetWidth : track.scrollWidth / 2;
    if (!cycle) return;
    if (scroller.scrollLeft >= cycle) scroller.scrollLeft -= cycle;
    else if (scroller.scrollLeft < 0) scroller.scrollLeft += cycle;
  }

  function startDrag(event) {
    dragging = true;
    pointerId = event.pointerId;
    startScroll = scroller.scrollLeft;
    scroller.classList.add('is-dragging');
    try { scroller.setPointerCapture(event.pointerId); } catch { /* ignore */ }
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    pointerId = null;
    scroller.classList.remove('is-dragging');
    wrap();
  }

  scroller.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    startX = event.clientX;
    startY = event.clientY;
    startScroll = scroller.scrollLeft;
    pointerId = event.pointerId;
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') startDrag(event);
  });

  scroller.addEventListener('pointermove', (event) => {
    if (pointerId !== event.pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!dragging) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        pointerId = null;
        return;
      }
      startDrag(event);
    }
    if (event.cancelable) event.preventDefault();
    scroller.scrollLeft = startScroll - dx;
    wrap();
  }, { passive: false });

  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', endDrag);
  scroller.addEventListener('lostpointercapture', endDrag);
  scroller.addEventListener('scroll', wrap, { passive: true });

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(48, ts - lastTs);
    lastTs = ts;
    if (!dragging && !noMotion()) {
      scroller.scrollLeft += SPEED * dt / 1000;
      wrap();
    }
    window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
})();
