// Il menu si chiude quando si sceglie una voce
const menu = document.getElementById('menu');
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover(); });

// Evidenzia nella testata la sezione che si sta guardando
const links = [...document.querySelectorAll('.top__nav a[href^="#"]')];
if (links.length && !document.querySelector('.top__nav [aria-current="page"]')) {
  const seen = new IntersectionObserver(entries => entries.forEach(en => {
    const a = links.find(l => l.hash === '#' + en.target.id);
    if (en.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => seen.observe(document.querySelector(a.hash)));
}
