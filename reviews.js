const reviewList = document.getElementById('review-list');
const reviewTrack = reviewList && reviewList.querySelector('.review-track');
const reviewSlides = reviewTrack ? Array.from(reviewTrack.querySelectorAll('figure')) : [];
const reviewControls = document.querySelector('.review-controls');
const previousReview = reviewControls && reviewControls.querySelector('.review-previous');
const nextReview = reviewControls && reviewControls.querySelector('.review-next');
const reviewPosition = reviewControls && reviewControls.querySelector('.review-position');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeReview = 0;
let timer = 0;

function stepSize() {
  const slide = reviewSlides[0];
  if (!slide) return 0;
  const gap = parseFloat(getComputedStyle(reviewTrack).gap) || 0;
  return slide.getBoundingClientRect().width + gap;
}

function visibleCount() {
  const step = stepSize();
  if (!step) return 1;
  return Math.max(1, Math.floor((reviewList.clientWidth + 8) / step));
}

function maxIndex() {
  return Math.max(0, reviewSlides.length - visibleCount());
}

function renderReview() {
  const step = stepSize();
  reviewTrack.style.transform = `translateX(${-activeReview * step}px)`;
  if (reviewPosition) reviewPosition.textContent = `${activeReview + 1} מתוך ${maxIndex() + 1}`;
  if (previousReview) previousReview.setAttribute('aria-disabled', String(activeReview === 0));
  if (nextReview) nextReview.setAttribute('aria-disabled', String(activeReview === maxIndex()));
}

function moveReview(direction) {
  const last = maxIndex();
  activeReview += direction;
  if (activeReview > last) activeReview = 0;
  if (activeReview < 0) activeReview = last;
  renderReview();
}

function stopAuto() {
  if (timer) window.clearInterval(timer);
  timer = 0;
}

function startAuto() {
  stopAuto();
  if (reduceMotion.matches || reviewSlides.length < 2) return;
  timer = window.setInterval(() => moveReview(1), 4200);
}

if (reviewList && reviewTrack && reviewControls) {
  previousReview.addEventListener('click', () => { moveReview(-1); startAuto(); });
  nextReview.addEventListener('click', () => { moveReview(1); startAuto(); });
  reviewList.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveReview(event.key === 'ArrowLeft' ? 1 : -1);
    startAuto();
  });
  reviewList.addEventListener('mouseenter', stopAuto);
  reviewList.addEventListener('mouseleave', startAuto);
  reviewList.addEventListener('focusin', stopAuto);
  reviewList.addEventListener('focusout', startAuto);
  window.addEventListener('resize', () => {
    activeReview = Math.min(activeReview, maxIndex());
    renderReview();
  });
  reviewControls.hidden = false;
  renderReview();
  startAuto();
}
