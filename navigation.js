const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');
const header = document.querySelector('.site-header');
const mobileLayout = window.matchMedia('(max-width: 780px)');
const navigationLinks = navigation.querySelectorAll('a[href^="#"]');
const serviceMenu = navigation.querySelector('.service-menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
  if (!open) serviceMenu.open = false;
}

function markCurrentSection() {
  const current = window.location.hash || '#home';
  for (const link of navigationLinks) {
    if (link.hash === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

toggle.hidden = false;
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
mobileLayout.addEventListener('change', () => setMenu(false));

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!serviceMenu.contains(event.target)) serviceMenu.open = false;
  if (link && navigation.contains(link) && mobileLayout.matches) {
    const destination = document.getElementById(link.hash.slice(1));
    destination.setAttribute('tabindex', '-1');
    destination.focus({ preventScroll: true });
    setMenu(false);
  } else if (!header.contains(event.target) || link) {
    setMenu(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (serviceMenu.open) {
    serviceMenu.open = false;
    serviceMenu.querySelector('summary').focus();
  } else if (toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});

window.addEventListener('hashchange', markCurrentSection);
markCurrentSection();

const heroVideo = document.querySelector('.hero-video');
if (heroVideo && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  heroVideo.removeAttribute('autoplay');
  heroVideo.pause();
}
