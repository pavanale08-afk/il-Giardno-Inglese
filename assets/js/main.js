// Movimenti del sito, senza librerie esterne
const en = document.documentElement.lang === 'en';
const still = matchMedia('(prefers-reduced-motion: reduce)');

const clamp = v => Math.min(1, Math.max(0, v));
let draw = () => {}, measure = () => {};

// Il cancello: l'arco si apre scorrendo (solo nella home)
const gate = document.querySelector('[data-gate]');
if (gate) {
  const stage = gate.querySelector('.gate__stage');
  const photo = gate.querySelector('.gate__photo');
  const img = photo.querySelector('img');
  const slot = gate.querySelector('.gate__slot');
  const petals = gate.querySelector('.petals');
  const intro = gate.querySelector('.gate__intro');
  const inside = gate.querySelector('.gate__inside');

  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  // Riempie un rettangolo con la foto (3:4) tenendo i fiori in vista
  const cover = (x, y, w, h, fx, fy) => {
    const iw = Math.max(w, h * .75), ih = iw / .75;
    return [x - (iw - w) * fx, y - (ih - h) * fy, iw];
  };

  let from, to, box, W, H;
  measure = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    const s = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
    box = { l: r.left - s.left, t: r.top - s.top, w: r.width, h: r.height };
    from = cover(box.l, box.t, box.w, box.h, .6, .4);
    // Su schermi larghi i fiori vanno a destra, così la scritta resta sul verde
    to = W > H ? cover(0, 0, W * 1.12, H, 0, .3) : cover(0, 0, W, H, .6, .32);
    draw();
  }
  const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0 ? 'visible' : 'hidden'; };
  draw = () => {
    const g = gate.getBoundingClientRect();
    const p = still.matches ? 0 : clamp(-g.top / (g.height - H || 1));
    const t = ease(clamp(p / .72)), k = 1 - t;
    const [x, y, w] = from.map((v, i) => mix(v, to[i], t));
    const R = box.w / 2 * k;
    photo.style.clipPath = `inset(${box.t * k}px ${(W - box.l - box.w) * k}px ${(H - box.t - box.h) * k}px ${box.l * k}px round ${R}px ${R}px 0 0)`;
    img.style.transform = `translate(${x}px, ${y}px) scale(${w / 1000})`;
    photo.style.setProperty('--shade', clamp((p - .45) / .25));
    show(intro, 1 - clamp(p / .14));
    petals.style.opacity = 1 - clamp(p / .3);
    show(inside, clamp((p - .66) / .12));
  }
  new ResizeObserver(measure).observe(stage);
  document.fonts?.ready.then(measure);
  measure();
  photo.classList.add('is-ready');
}
// Pagine con testata trasparente: diventa piena appena si scorre

// Mappa e fiori crescono con lo scorrimento e restano fermi quando ci si ferma
const growing = [...document.querySelectorAll('[data-grow]')];
function grow() {
  const vh = innerHeight;
  growing.forEach(el => {
    const r = el.getBoundingClientRect();
    const [start, end] = el.dataset.grow === 'map' ? [.8, .3] : el.dataset.grow === 'steps' ? [.8, .35] : [.88, .4];
    el.style.setProperty('--g', still.matches ? 1 : clamp((start - r.top / vh) / (start - end)).toFixed(3));
  });
}
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; draw(); grow(); });
}, { passive: true });
still.addEventListener('change', () => { measure(); grow(); });
addEventListener('resize', grow);
draw();
grow();

// Quattro parole, quattro foto: clic, passaggio del mouse o frecce
const tabs = [...document.querySelectorAll('[role="tab"]')];
function pick(tab) {
  document.querySelector('.works__note').textContent = tab.dataset.note;
  tabs.forEach(b => {
    const on = b === tab;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-on', on);
  });
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => pick(b));
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(b); });
  b.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    pick(next); next.focus();
  });
});

// Aperto ora? Sempre con l'ora italiana
const open = document.querySelector('[data-open]');
if (open) {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Rome' }));
  const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes(), work = d >= 2 && d <= 6;
  const isOpen = work && ((m >= 540 && m < 750) || (m >= 900 && m < 1140));
  open.classList.toggle('is-open', isOpen);
  open.textContent = isOpen ? (en ? 'Open now' : 'Aperto ora')
    : work && m < 540 ? (en ? 'We open at 9 am' : 'Apriamo alle 9:00')
    : work && m >= 750 && m < 900 ? (en ? 'We reopen at 3 pm' : 'Riapriamo alle 15:00')
    : (d >= 2 && d <= 5) || d === 1 ? (en ? 'Closed, we reopen tomorrow at 9 am' : 'Chiuso, riapriamo domani alle 9:00')
    : (en ? 'Closed, we reopen on Tuesday at 9 am' : 'Chiuso, riapriamo martedì alle 9:00');
}

// Richiesta di preventivo: invio diretto. Se qualcosa non va, il testo scritto resta nel modulo
const ask = document.querySelector('[data-ask]');
if (ask) {
  const btn = ask.querySelector('.btn'), status = ask.querySelector('.ask__status'), label = btn.textContent;
  ask.elements.data.min = new Date().toLocaleDateString('sv-SE');
  ask.addEventListener('submit', async e => {
    e.preventDefault();
    if (btn.disabled) return;
    status.textContent = en ? 'This is a test version: the form does not send yet. Message us on WhatsApp or call +39 378 304 9069.' : 'Questa è una versione di prova: il modulo non invia ancora. Scriveteci su WhatsApp o chiamate il 378 304 9069.';
  });
  // Tornando indietro dalla pagina di conferma il pulsante deve essere di nuovo attivo
  addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = label; });
}

// Petali e foglie nella prima schermata: sempre dietro a testi e foto, fermi quando non si vedono
document.querySelectorAll('.petals').forEach(canvas => {
  if (still.matches) return;
  const ctx = canvas.getContext('2d');
  const colors = (canvas.dataset.colors || '#F6E3DE,#FFFDFB,#E8B4AA,#B9C989').split(',');
  let w, h, list = [], on = true, last = 0, quiet = [];
  // Vicino alle scritte i petali sfumano: il testo resta sempre pulito
  const near = (x, y) => quiet.reduce((m, r) => Math.min(m, Math.hypot(Math.max(r.l - x, 0, x - r.r), Math.max(r.t - y, 0, y - r.b)) / 46), 1);
  const make = top => ({
    x: Math.random() * w, y: top ? -30 : Math.random() * h, s: 7 + Math.random() * 9,
    v: 22 + Math.random() * 30, r: Math.random() * 6.3, vr: -.6 + Math.random() * 1.2,
    k: Math.random() * 6.3, c: colors[Math.floor(Math.random() * colors.length)], a: .45 + Math.random() * .4,
  });
  const fit = () => {
    const d = Math.min(devicePixelRatio, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const o = canvas.getBoundingClientRect();
    quiet = [...canvas.parentElement.querySelectorAll('h1, .gate__text p, .hero__text p, .btn')].map(el => {
      const r = el.getBoundingClientRect();
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top };
    });
    list = Array.from({ length: w < 700 ? 12 : 26 }, () => make(false));
  };
  new ResizeObserver(fit).observe(canvas);
  document.fonts?.ready.then(fit);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(canvas);
  const frame = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (on && w) {
      ctx.clearRect(0, 0, w, h);
      list.forEach((p, i) => {
        p.y += p.v * dt; p.x += Math.sin(t / 1300 + p.k) * 22 * dt; p.r += p.vr * dt;
        if (p.y > h + 30) list[i] = make(true);
        const a = p.a * near(p.x, p.y);
        if (a < .02) return;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .45 + .55 * Math.abs(Math.sin(t / 1500 + p.k)));
        ctx.globalAlpha = a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.moveTo(-p.s, 0);
        ctx.bezierCurveTo(-p.s * .5, -p.s, p.s * .8, -p.s * .8, p.s, 0);
        ctx.bezierCurveTo(p.s * .8, p.s * .8, -p.s * .5, p.s, -p.s, 0);
        ctx.fill(); ctx.restore();
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});

// Il fiore che accompagna il puntatore: solo con il mouse, mai sui campi da compilare
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !still.matches) {
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  const petal = [0, 72, 144, 216, 288].map(a => `<ellipse rx="6" ry="9.5" cy="-8.5" transform="rotate(${a})"/>`).join('');
  el.innerHTML = `<svg viewBox="-20 -20 40 40"><g fill="#F6E3DE" stroke="#A25E56">${petal}</g><circle r="4" fill="#E5B65A"/></svg>`;
  document.body.append(el);
  let x = 0, y = 0, cx = 0, cy = 0, angle = 0, moving = false;
  const step = () => {
    const dx = x - cx, dy = y - cy;
    cx += dx * .2; cy += dy * .2; angle += Math.hypot(dx, dy) * .5;
    el.style.transform = `translate(${cx + 20}px, ${cy + 22}px) rotate(${angle}deg)`;
    moving = Math.abs(dx) + Math.abs(dy) > .2;
    if (moving) requestAnimationFrame(step);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!el.classList.contains('is-on')) { cx = e.clientX; cy = e.clientY; }
    x = e.clientX; y = e.clientY;
    el.classList.toggle('is-on', !e.target.closest('input, textarea'));
    el.classList.toggle('is-big', !!e.target.closest('a, button'));
    if (!moving) { moving = true; requestAnimationFrame(step); }
  });
  document.documentElement.addEventListener('mouseleave', () => el.classList.remove('is-on'));
}
