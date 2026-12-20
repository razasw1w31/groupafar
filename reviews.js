(() => {
  const scroller = document.getElementById('review-list');
  if (!scroller) return;
  const track = scroller.querySelector('.review-track');
  if (!track) return;

  scroller.classList.add('is-js');

  const SPEED = 42;
  let x = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startOffset = 0;
  let lastTs = 0;
  let pointerId = null;

  function noMotion() {
    return document.documentElement.classList.contains('a11y-no-motion');
  }

  function cycleWidth() {
    const first = track.querySelector('.review-group');
    return first ? first.offsetWidth : 0;
  }

  function wrap() {
    const width = cycleWidth();
    if (!width) return;
    while (x <= -width) x += width;
    while (x > 0) x -= width;
  }

  function paint() {
    wrap();
    track.style.transform = `translate3d(${x}px,0,0)`;
  }

  function startDrag(event) {
    dragging = true;
    pointerId = event.pointerId;
    startOffset = x;
    scroller.classList.add('is-dragging');
    try { scroller.setPointerCapture(event.pointerId); } catch { /* ignore */ }
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    pointerId = null;
    scroller.classList.remove('is-dragging');
    paint();
  }

  scroller.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    startX = event.clientX;
    startY = event.clientY;
    startOffset = x;
    pointerId = event.pointerId;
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
    x = startOffset + dx;
    paint();
  }, { passive: false });

  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', endDrag);
  scroller.addEventListener('lostpointercapture', endDrag);

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(48, ts - lastTs);
    lastTs = ts;
    if (!dragging && !noMotion()) {
      x -= SPEED * dt / 1000;
      paint();
    }
    window.requestAnimationFrame(tick);
  }

  paint();
  window.requestAnimationFrame(tick);
})();
