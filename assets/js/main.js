// Il Giardino Inglese
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Header ---------- */
const header = $('.site-header');
let lastY = 0;
function onScroll(y) {
  header.classList.toggle('is-scrolled', y > 40);
  header.classList.toggle('is-hidden', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
  lastY = y;
}
const toggle = $('.menu-toggle');
toggle?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
});
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  document.body.classList.remove('menu-open');
  toggle?.setAttribute('aria-expanded', 'false');
}));

/* ---------- Aperto ora? Mar–Sab 9:00–12:30 / 15:00–19:00 ---------- */
$$('[data-open-now]').forEach(el => {
  const now = new Date(), day = now.getDay(), min = now.getHours() * 60 + now.getMinutes();
  const workday = day >= 2 && day <= 6;
  const open = workday && ((min >= 540 && min < 750) || (min >= 900 && min < 1140));
  el.classList.toggle('is-open', open);
  el.textContent = open ? 'Aperto ora'
    : workday && min < 540 ? 'Apriamo alle 9:00'
    : workday && min >= 750 && min < 900 ? 'Riapriamo alle 15:00'
    : day >= 2 && day <= 5 ? 'Chiuso, riapriamo domani alle 9:00'
    : 'Chiuso, riapriamo martedì alle 9:00';
});

/* ---------- Mappa Google: si carica solo dopo il clic (privacy) ---------- */
$$('[data-gmap]').forEach(box => {
  $('button', box).addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = box.dataset.gmap;
    frame.title = 'Mappa: Il Giardino Inglese, Viale Pedavena 8a, Feltre';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    box.append(frame);
    box.classList.add('is-loaded');
  });
});

/* ---------- Modulo matrimonio: apre una mail precompilata ---------- */
const form = $('[data-wedding-form]');
form?.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form);
  const body = [
    `Nomi: ${d.get('nomi')}`, `Data: ${d.get('data') || 'da definire'}`, `Location: ${d.get('location') || 'da definire'}`,
    `Ospiti: ${d.get('ospiti') || '-'}`, `Telefono: ${d.get('telefono') || '-'}`, '', d.get('messaggio'),
  ].join('\n');
  location.href = `mailto:info@ilgiardinoinglese.it?subject=${encodeURIComponent('Matrimonio — ' + d.get('nomi'))}&body=${encodeURIComponent(body)}`;
  $('.form-done', form).hidden = false;
});

/* ---------- Cursore a forma di fiore ---------- */
const flower = $('.flower-cursor');
if (flower && finePointer && !reduce) {
  let x = -100, y = -100, cx = x, cy = y, angle = 0;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; flower.classList.add('is-visible'); });
  document.addEventListener('mouseleave', () => flower.classList.remove('is-visible'));
  (function loop() {
    const dx = x - cx, dy = y - cy;
    cx += dx * .2; cy += dy * .2; angle += Math.hypot(dx, dy) * .08;
    flower.style.transform = `translate(${cx + 14}px, ${cy + 14}px) rotate(${angle}deg)`;
    requestAnimationFrame(loop);
  })();
  $$('a, button, [data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => flower.classList.add('is-big'));
    el.addEventListener('mouseleave', () => flower.classList.remove('is-big'));
  });
}

/* ---------- Petali nel hero ---------- */
function petals(canvas, colors) {
  const ctx = canvas.getContext('2d');
  let w, h;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  const make = top => ({
    x: Math.random() * w, y: top ? -20 : Math.random() * h,
    s: 5 + Math.random() * 8, vy: .3 + Math.random() * .5, vx: -.2 + Math.random() * .5,
    r: Math.random() * Math.PI, vr: -.02 + Math.random() * .04, sway: Math.random() * 100,
    c: colors[Math.floor(Math.random() * colors.length)], a: .4 + Math.random() * .4,
  });
  const list = Array.from({ length: w < 700 ? 8 : 14 }, () => make(false));
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
  (function frame(t) {
    if (visible) {
      ctx.clearRect(0, 0, w, h);
      list.forEach((p, k) => {
        p.y += p.vy; p.x += p.vx + Math.sin(t / 1400 + p.sway) * .35; p.r += p.vr;
        if (p.y > h + 20) list[k] = make(true);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
    }
    requestAnimationFrame(frame);
  })(0);
}
const petalCanvas = $('.hero__petals');
if (petalCanvas && !reduce) petals(petalCanvas, petalCanvas.dataset.colors.split(','));

/* ---------- Animazioni ---------- */
const hideLoader = () => $('.loader')?.remove();
const splitLines = el => {
  el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(p => `<span class="split-line"><span>${p.trim()}</span></span>`).join('');
  return $$('.split-line > span', el);
};
// Prepara un tratto SVG per essere "disegnato"
const prepDraw = paths => paths.forEach(p => {
  const len = p.getTotalLength();
  p.style.strokeDasharray = len;
  p.style.strokeDashoffset = len;
});

if (!hasGsap || reduce) {
  hideLoader();
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);
} else {
  gsap.registerPlugin(ScrollTrigger);

  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({ duration: 1.1 });
    lenis.on('scroll', e => { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href*="#"]').forEach(a => a.addEventListener('click', e => {
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = $(url.hash);
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -20 }); }
    }));
  } else {
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  }
  onScroll(scrollY);

  // Titoli riga per riga e testi che salgono
  $$('[data-split]').forEach(el => {
    const lines = splitLines(el);
    gsap.set(lines, { yPercent: 110 });
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(lines, { yPercent: 0, duration: 1.2, stagger: .12, ease: 'expo.out' }) });
  });
  gsap.set('[data-reveal]', { opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.fromTo(els, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .1, ease: 'power3.out', overwrite: true }),
  });

  // Foto ad arco che si aprono dal basso
  $$('[data-arch]').forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 8px 8px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 999px 999px 8px 8px)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-pop]').forEach(el => {
    gsap.from(el, { scale: 0, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $$('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Rami che legano le sezioni: crescono mentre si scorre, poi sboccia il fiore
  $$('.vine').forEach(vine => {
    const lines = $$('.draw', vine);
    const blooms = $$('.bloom, .bloom-core', vine);
    prepDraw(lines);
    gsap.set(blooms, { scale: 0, transformOrigin: 'center', transformBox: 'fill-box' });
    gsap.timeline({ scrollTrigger: { trigger: vine, start: 'top 85%', end: 'top 35%', scrub: .6 } })
      .to(lines, { strokeDashoffset: 0, ease: 'none', stagger: .1 })
      .to(blooms, { scale: 1, ease: 'back.out(2)', stagger: .05, duration: .4 });
  });

  // Mappa: le sagome entrano e la linea si disegna da Londra a Feltre
  const map = $('.map');
  if (map) {
    gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 75%' } })
      .from('.map__uk', { x: -40, opacity: 0, duration: 1.2, ease: 'power3.out' })
      .from('.map__it', { x: 40, opacity: 0, duration: 1.2, ease: 'power3.out' }, '<.15')
      .from('.map__country', { opacity: 0, y: 12, duration: .8, stagger: .15 }, '<.4')
      .from('.map__pin, .map__label', { opacity: 0, scale: 0, transformOrigin: 'center', duration: .5 }, '<.2')
      .fromTo('.map__reveal', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' })
      .from('.map__end', { scale: 0, transformOrigin: 'center', duration: .7, ease: 'back.out(2.5)' }, '-=.3');
  }

  // Metodo: la linea scorre e accende i passi
  $$('[data-steps]').forEach(list => {
    const steps = $$('.step', list);
    gsap.to($('.steps__line i', list), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: s => steps.forEach((st, k) => st.classList.toggle('is-on', s.progress >= k / steps.length + .02)) } });
    gsap.from(steps, { y: 50, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: list, start: 'top 85%' } });
  });

  // Hero: loader, titolo, archi e rametto che cresce
  const heroLines = $$('.hero h1 .split-line > span');
  const heroIn = $$('[data-hero-in]');
  const heroArches = $$('.arches > *');
  const sprigLines = $$('.hero__sprig .draw');
  const sprigBlooms = $$('.hero__sprig .bloom, .hero__sprig .bloom-core');
  prepDraw(sprigLines);
  gsap.set(sprigBlooms, { scale: 0, transformOrigin: 'center', transformBox: 'fill-box' });
  gsap.set(heroLines, { yPercent: 115 });
  gsap.set(heroIn, { y: 24, opacity: 0 });
  gsap.set(heroArches, { yPercent: 30, opacity: 0 });
  const intro = gsap.timeline({ paused: true });
  intro
    .to('.loader img', { scale: .9, opacity: 0, duration: .5, ease: 'power2.in', delay: .4 })
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', onComplete: hideLoader }, '-=.1')
    .to(heroLines, { yPercent: 0, duration: 1.3, stagger: .12, ease: 'expo.out' }, '-=.45')
    .to(heroArches, { yPercent: 0, opacity: 1, duration: 1.4, stagger: .1, ease: 'expo.out' }, '-=1.1')
    .to(heroIn, { y: 0, opacity: 1, duration: .9, stagger: .07, ease: 'power3.out' }, '-=1.1')
    .to(sprigLines, { strokeDashoffset: 0, duration: 2, stagger: .15, ease: 'power2.inOut' }, '-=1')
    .to(sprigBlooms, { scale: 1, duration: .6, stagger: .05, ease: 'back.out(2)' }, '-=.6');
  let started = false;
  const start = () => { if (!started) { started = true; intro.play(); } };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  setTimeout(start, 2200);

  // Gli archi del hero seguono il mouse
  const hero = $('.hero');
  if (hero && finePointer) heroArches.forEach((el, k) => {
    const depth = [14, 30, 40][k] || 20;
    const xTo = gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' });
    hero.addEventListener('mousemove', e => { xTo((e.clientX / innerWidth - .5) * depth); yTo((e.clientY / innerHeight - .5) * depth); });
  });

  // Pulsanti magnetici
  if (finePointer) $$('.btn').forEach(b => {
    const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
    const yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35);
    });
    b.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
}
