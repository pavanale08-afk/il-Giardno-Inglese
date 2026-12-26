// Selettore di lingua: la cartina si trasforma nell'altro Paese, poi si apre la pagina nell'altra lingua
const lingua = document.querySelector('.lingua');
const forma = lingua.querySelector('.lingua__forma');
const partenza = [...lingua.querySelectorAll('[data-verso]')].map(el => [el, el === forma ? el.getAttribute('d') : el.textContent]);

// Due contorni con lo stesso numero di punti, così una sagoma scivola nell'altra
function contorno(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const n = 160, lungo = p.getTotalLength();
  const punti = Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength(lungo * i / n); return [q.x, q.y]; });
  const verso = punti.reduce((s, a, i) => { const b = punti[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  return verso < 0 ? punti.reverse() : punti;
}
function trasforma(fine) {
  const a = contorno(forma.getAttribute('d')), b = contorno(forma.dataset.verso);
  let meglio = Infinity, arrivo = b;
  b.forEach((_, k) => {
    const giro = b.slice(k).concat(b.slice(0, k));
    const scarto = giro.reduce((s, q, i) => s + (q[0] - a[i][0]) ** 2 + (q[1] - a[i][1]) ** 2, 0);
    if (scarto < meglio) { meglio = scarto; arrivo = giro; }
  });
  const inizio = performance.now();
  const passo = ora => {
    const x = Math.min(1, Math.max(0, (ora - inizio) / 600)), t = x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
    forma.setAttribute('d', 'M' + a.map((q, i) => q.map((v, j) => (v + (arrivo[i][j] - v) * t).toFixed(1)).join()).join('L') + 'Z');
    if (x < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
  setTimeout(fine, 720);
}

lingua.addEventListener('click', e => {
  // Chi apre in un'altra scheda o preferisce meno movimento va subito alla pagina
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  if (lingua.classList.contains('is-cambia')) return;
  lingua.classList.add('is-cambia');
  partenza.forEach(([el]) => { if (el !== forma) el.textContent = el.dataset.verso; });
  trasforma(() => { location.href = lingua.href; });
});

// Tornando indietro con il browser si ritrova la cartina giusta
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  lingua.classList.remove('is-cambia');
  partenza.forEach(([el, prima]) => { if (el === forma) el.setAttribute('d', prima); else el.textContent = prima; });
});
