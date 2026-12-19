// Background illustration videos: stay paused when the visitor prefers reduced motion.
(() => {
  const videos = document.querySelectorAll('video.banner-video');
  if (!videos.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const apply = () => videos.forEach((video) => {
    video.muted = true;
    if (reduced.matches) {
      video.pause();
      video.removeAttribute('autoplay');
    } else {
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    }
  });
  apply();
  if (reduced.addEventListener) reduced.addEventListener('change', apply);
})();
