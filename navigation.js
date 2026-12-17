const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');
const header = document.querySelector('.site-header');
const mobileLayout = window.matchMedia('(max-width: 780px)');
const serviceMenu = navigation.querySelector('.service-menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
  if (!open) serviceMenu.open = false;
}

toggle.hidden = false;
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
mobileLayout.addEventListener('change', () => setMenu(false));

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!serviceMenu.contains(event.target)) serviceMenu.open = false;
  if (!header.contains(event.target) || (link && navigation.contains(link))) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (serviceMenu.open && !mobileLayout.matches) {
    serviceMenu.open = false;
    serviceMenu.querySelector('summary').focus();
  } else if (toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});

// On the home page, mark the section currently in view in the navigation.
if (document.body.id === 'home' && 'IntersectionObserver' in window) {
  const homeLink = navigation.querySelector('a[href="#home"]');
  const aboutLink = navigation.querySelector('a[href="#about"]');
  const about = document.getElementById('about');
  if (homeLink && aboutLink && about) {
    const set = (inAbout) => {
      if (inAbout) {
        aboutLink.setAttribute('aria-current', 'location');
        homeLink.removeAttribute('aria-current');
      } else {
        homeLink.setAttribute('aria-current', 'location');
        aboutLink.removeAttribute('aria-current');
      }
    };
    set(false);
    new IntersectionObserver((entries) => {
      entries.forEach((e) => set(e.isIntersecting));
    }, { rootMargin: '-40% 0px -50% 0px' }).observe(about);
  }
}
