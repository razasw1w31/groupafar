const reviewTrack = document.getElementById('review-list');
const reviewSlides = Array.from(reviewTrack.querySelectorAll('figure'));
const reviewControls = document.querySelector('.review-controls');
const previousReview = reviewControls.querySelector('.review-previous');
const nextReview = reviewControls.querySelector('.review-next');
const reviewPosition = reviewControls.querySelector('.review-position');
let activeReview = -1;

function updateReviewControls() {
  const index = Math.min(reviewSlides.length - 1, Math.round(Math.abs(reviewTrack.scrollLeft) / reviewTrack.clientWidth));
  if (index === activeReview) return;

  activeReview = index;
  reviewPosition.textContent = `${index + 1} מתוך ${reviewSlides.length}`;
  previousReview.setAttribute('aria-disabled', String(index === 0));
  nextReview.setAttribute('aria-disabled', String(index === reviewSlides.length - 1));
  reviewSlides.forEach((slide, position) => slide.setAttribute('aria-hidden', String(position !== index)));
}

function moveReview(direction) {
  const target = reviewSlides[activeReview + direction];
  if (target) reviewTrack.scrollTo({ left: target.offsetLeft - reviewSlides[0].offsetLeft });
}

previousReview.addEventListener('click', () => moveReview(-1));
nextReview.addEventListener('click', () => moveReview(1));
reviewTrack.addEventListener('scroll', updateReviewControls, { passive: true });
reviewTrack.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveReview(event.key === 'ArrowLeft' ? 1 : -1);
});

updateReviewControls();
reviewControls.hidden = false;
