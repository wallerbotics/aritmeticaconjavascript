'use strict';

const $ = (id) => document.getElementById(id);
const ES = document.documentElement.lang.startsWith('es');
const SEP = ES ? '.' : ',';
const fmt = (big) => big.toString().replace(/\B(?=(\d{3})+(?!\d))/g, SEP);
const one = (x) => String(x) === '1';
const T = ES ? {
  int: 'Ingresá un número entero.', range: (a, b) => `Usá un valor entre ${a} y ${b}.`,
  sumOk: '✓ Coincide con la fórmula cerrada 3N(N+1)/2', sumBad: '✗ No coincide con la fórmula cerrada',
  digits: (n) => `${n} cifra${one(n) ? '' : 's'}`, withNumber: ' · con Number daría ',
  same: 'lo mismo', approx: 'un valor aproximado', emptyProd: ' · producto vacío = 1', empty: '(vacío)',
  bigDigits: (n) => `${n} cifras`, firstTwo: 'Los dos primeros términos son 0 y 1.',
  menuOpen: 'Abrir menú', menuClose: 'Cerrar menú',
} : {
  int: 'Enter a whole number.', range: (a, b) => `Use a value between ${a} and ${b}.`,
  sumOk: '✓ Matches the closed form 3N(N+1)/2', sumBad: '✗ Doesn\'t match the closed form',
  digits: (n) => `${n} digit${one(n) ? '' : 's'}`, withNumber: ' · a Number would give ',
  same: 'the same', approx: 'an approximate value', emptyProd: ' · empty product = 1', empty: '(empty)',
  bigDigits: (n) => `${n} digits`, firstTwo: 'The first two terms are 0 and 1.',
  menuOpen: 'Open menu', menuClose: 'Close menu',
};

/* Lee un entero dentro de un rango. Devuelve null y muestra el error si no es válido. */
function leerEntero(input, errEl, min, max) {
  const txt = input.value.trim();
  const n = Number(txt);
  if (txt === '' || !Number.isInteger(n)) {
    errEl.textContent = T.int;
  } else if (n < min || n > max) {
    errEl.textContent = T.range(fmt(min), fmt(max));
  } else {
    errEl.textContent = '';
    input.removeAttribute('aria-invalid');
    return n;
  }
  input.setAttribute('aria-invalid', 'true');
  return null;
}

function chips(el, items, highlightLast = false) {
  el.replaceChildren(...items.map((t, i) => {
    const s = document.createElement('span');
    s.textContent = t;
    if (highlightLast && i === items.length - 1) s.className = 'hl';
    return s;
  }));
}

/* ---------- Sumatorio: Σ 3n, n = 0..N ---------- */
function sumatorio() {
  const N = leerEntero($('sumN'), $('sumErr'), 0, 1_000_000);
  if (N === null) return;
  let suma = 0n;
  for (let n = 0n; n <= BigInt(N); n++) suma += 3n * n;
  const cerrada = (3n * BigInt(N) * (BigInt(N) + 1n)) / 2n;
  $('sumOut').textContent = fmt(suma);
  $('sumCheck').textContent = suma === cerrada
    ? T.sumOk
    : T.sumBad;
  const terms = [];
  for (let n = 0; n <= Math.min(N, 7); n++) terms.push(String(3 * n));
  if (N > 7) terms.push('…', fmt(3n * BigInt(N)));
  chips($('sumTerms'), terms, true);
}

/* ---------- Productorio: Π 2n, n = 1..N ---------- */
function productorio() {
  const N = leerEntero($('prodN'), $('prodErr'), 0, 2000);
  if (N === null) return;
  let prod = 1n;
  for (let n = 1n; n <= BigInt(N); n++) prod *= 2n * n;
  const digits = prod.toString().length;
  $('prodOut').textContent = digits > 60 ? `${prod.toString().slice(0, 24)}…` : fmt(prod);
  $('prodInfo').textContent = T.digits(fmt(digits)) +
    (N > 0 ? T.withNumber + (Number.isFinite(Number(prod)) ? (Number.isSafeInteger(Number(prod)) ? T.same : T.approx) : 'Infinity') : T.emptyProd);
  const terms = [];
  for (let n = 1; n <= Math.min(N, 6); n++) terms.push(String(2 * n));
  if (N > 6) terms.push('…', String(2 * N));
  chips($('prodTerms'), N === 0 ? [T.empty] : terms, true);
}

/* ---------- Fibonacci ---------- */
function fibs(n) {
  const out = [0n];
  let a = 0n, b = 1n;
  for (let i = 0; i < n; i++) { [a, b] = [b, a + b]; out.push(a); }
  return out;
}

function espiral(seq) {
  const svg = $('spiral');
  const terms = seq.slice(1).map(Number).filter((x) => x > 0).slice(0, 10);
  const NS = 'http://www.w3.org/2000/svg';
  svg.replaceChildren();
  if (!terms.length) return;
  // Coloca cuadrados girando: derecha, abajo, izquierda, arriba.
  let minX = 0, minY = 0, maxX = terms[0], maxY = terms[0];
  const sq = [{ x: 0, y: 0, s: terms[0], d: 0 }];
  for (let i = 1; i < terms.length; i++) {
    const s = terms[i], d = i % 4;
    let x, y;
    if (d === 1) { x = maxX; y = minY; }            // derecha
    else if (d === 2) { x = maxX - s; y = maxY; }   // abajo
    else if (d === 3) { x = minX - s; y = maxY - s; } // izquierda
    else { x = minX; y = minY - s; }                // arriba
    sq.push({ x, y, s, d });
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + s); maxY = Math.max(maxY, y + s);
  }
  const w = maxX - minX, h = maxY - minY, pad = Math.max(w, h) * 0.04;
  svg.setAttribute('viewBox', `${minX - pad} ${minY - pad} ${w + 2 * pad} ${h + 2 * pad}`);
  const sw = Math.max(w, h) / 220;
  let path = '';
  sq.forEach(({ x, y, s, d }, i) => {
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: s, height: s, class: i === sq.length - 1 ? 'sq last' : 'sq', 'stroke-width': sw })
      .forEach(([k, v]) => r.setAttribute(k, v));
    svg.append(r);
    // Arco de un cuarto de circunferencia dentro de cada cuadrado.
    const arcs = [
      [x, y + s, x + s, y],       // 0: abajo-izq → arriba-der
      [x, y, x + s, y + s],       // 1
      [x + s, y, x, y + s],       // 2
      [x + s, y + s, x, y],       // 3
    ][d];
    path += `${i ? 'L' : 'M'}${arcs[0]} ${arcs[1]} A${s} ${s} 0 0 1 ${arcs[2]} ${arcs[3]} `;
  });
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', path);
  p.setAttribute('fill', 'none');
  p.setAttribute('class', 'spiral-line');
  p.setAttribute('stroke-width', sw * 2.2);
  p.setAttribute('stroke-linecap', 'round');
  svg.append(p);
}

function fibonacci(source) {
  const num = $('fibNum'), range = $('fibN');
  if (source === 'range') num.value = range.value;
  const n = leerEntero(num, $('fibErr'), 0, 5000);
  if (n === null) return;
  if (source !== 'range') range.value = Math.min(n, 60);
  const seq = fibs(n);
  const f = seq[n];
  $('fibPos').textContent = n;
  const s = f.toString();
  $('fibOut').textContent = s.length > 60 ? `${s.slice(0, 24)}… (${T.bigDigits(fmt(s.length))})` : fmt(f);
  if (n >= 2 && seq[n - 1] > 0n) {
    const ratio = n > 70 ? (1 + Math.sqrt(5)) / 2 : Number(f) / Number(seq[n - 1]);
    $('fibRatio').textContent = `F(${n}) / F(${n - 1}) ≈ ${ratio.toFixed(9)} · φ = 1.618033989`;
  } else {
    $('fibRatio').textContent = T.firstTwo;
  }
  const shown = seq.slice(Math.max(0, n - 11)).map((x) => fmt(x).length > 14 ? fmt(x).slice(0, 12) + '…' : fmt(x));
  chips($('fibSeq'), (n > 11 ? ['…'] : []).concat(shown), true);
  espiral(seq.slice(0, Math.min(n, 10) + 1));
}

/* ---------- Enganches ---------- */
$('sumN').addEventListener('input', sumatorio);
$('prodN').addEventListener('input', productorio);
$('fibN').addEventListener('input', () => fibonacci('range'));
$('fibNum').addEventListener('input', () => fibonacci('num'));
sumatorio(); productorio(); fibonacci('num');

/* ---------- Fórmulas (KaTeX) ---------- */
function renderTeX() {
  if (!window.katex) return;
  document.querySelectorAll('[data-tex]').forEach((el) => {
    katex.render(el.dataset.tex, el, { displayMode: true, throwOnError: false });
  });
}
window.katex ? renderTeX() : window.addEventListener('load', renderTeX);

/* ---------- Menú ---------- */
(() => {
  const nav = document.querySelector('nav'), b = nav.querySelector('.burger');
  const set = (o) => { nav.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? T.menuClose : T.menuOpen); };
  b.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  document.addEventListener('click', (e) => !nav.contains(e.target) && set(false));
})();
