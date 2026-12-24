import '@fontsource/reem-kufi/500.css';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Preserve app bookmarks and desktop companion shortcuts.
const followRoute = () => { if (location.hash.startsWith('#/')) location.replace('./app.html' + location.hash); };
followRoute();
addEventListener('hashchange', followRoute);

/* ---------- The wall: polygons in contact (Hankin) ----------
   A ray leaves the middle of every polygon edge at angle phi from the normal. Where the rays cross
   they cut the polygon into kites, rhombs and a star. One number, phi, shapes every tile. */
const FOLD = {
  6: { n: 6, L: 2, lo: 12, hi: 28, hex: 1, step: 4 / 3 ** .5, tri: 4 / 3, turn: Math.PI / 6, grip: 1, size: .8 },
  8: { n: 8, L: 2, lo: 17, hi: 40, hex: 0, step: 2, turn: 0, grip: 2, size: .82 },
  12: { n: 12, L: 3, lo: 20, hi: 41, hex: 1, step: 2, tri: 2 / 3 ** .5, turn: 0, grip: 2, size: 1 },
};
// Glazes: vertex, kite, rhomb, star, star (alternate), heart, filler star
const GLAZE = [[209, 62, 17], [42, 58, 84], [177, 55, 32], [209, 66, 27], [176, 60, 22], [42, 58, 60], [12, 52, 40]];
const SHADES = GLAZE.map(([h, s, l]) => [-4, -2, 0, 2, 5].map(d => `hsl(${h} ${s}% ${l + d}%)`));
const GOLD = '#d8b765', NIGHT = '#071526';
const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => 1 - (1 - v) ** 3;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const noise = (x, y, k = 0) => { const v = Math.sin(Math.round(x * 16) * 12.9898 + Math.round(y * 16) * 78.233 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
const phiOf = (fold, t) => (FOLD[fold].lo + (FOLD[fold].hi - FOLD[fold].lo) * t) * Math.PI / 180;
const cross = (phi, a) => Math.sin(phi) / Math.cos(a - Math.PI / 2 + phi);

const ROUND = [[-.6, 0], [.6, 0], [0, -.6], [0, .6]]; // reach of a vertex tile
// Tiles of one polygon: [glaze, points, closed outline?]
function star(cx, cy, ap, n, rot, L, phi, main, out) {
  const step = Math.PI / n, R = [];
  for (let k = 0; k <= L; k++) R[k] = ap * cross(phi, k * step);
  const p = (k, a) => { const [x, y] = at(R[k], rot + a * step); return [cx + x, cy + y]; };
  for (let i = 0; i < n; i++) {
    const [vx, vy] = at(ap / Math.cos(step), rot + (2 * i + 1) * step);
    out.push([0, [p(0, 2 * i), p(1, 2 * i + 1), p(0, 2 * i + 2), [cx + vx, cy + vy]], 3]);
    for (let k = 1; k < L; k++) {
      const a = 2 * i + (k - 1) % 2;
      out.push([k, [p(k - 1, a), p(k, a + 1), p(k + 1, a), p(k, a - 1)], 0]);
    }
  }
  const ring = [], heart = [];
  for (let i = 0; i < 2 * n; i++) {
    const k = i % 2 === (L - 1) % 2 ? L - 1 : L, q = p(k, i);
    ring.push(q);
    const [hx, hy] = at(R[L] * (i % 2 === (L - 1) % 2 ? .66 : .36), rot + i * step);
    heart.push([cx + hx, cy + hy]);
  }
  out.push([main ? 3 : 6, ring, 0]);
  if (main) out.push([5, heart, 0]);
}
function cell(fold, phi) {
  const f = FOLD[fold], out = [], step = Math.PI / f.n;
  star(0, 0, 1, f.n, f.turn, f.L, phi, 1, out);
  if (f.tri) {
    const d = f.tri, ap = d - 1;
    star(...at(d, Math.PI / 6), ap, 3, Math.PI / 6 + Math.PI, 1, phi, 0, out);
    star(...at(d, Math.PI / 2), ap, 3, -Math.PI / 2, 1, phi, 0, out);
  }
  if (fold === 8) star(1, 1, Math.tan(step), 4, Math.PI / 4, 1, phi, 0, out);
  return out.map(([g, pts, open]) => {
    // The parts of a vertex tile lie in several cells and must agree, so they answer for the vertex itself.
    const own = g ? pts : [pts[3]], c = own.reduce((s, q) => [s[0] + q[0] / own.length, s[1] + q[1] / own.length], [0, 0]);
    return { g, pts, open, c, probe: g ? pts : ROUND.map(([x, y]) => [c[0] + x, c[1] + y]) };
  });
}

/* Paint a wall. cover(x, y) is how likely a tile is to be laid there; lines show where none is. */
function paint(ctx, W, H, v) {
  const { fold, t, cx, cy, cover, shy, age = 1e9 } = v, { hex, step, size } = FOLD[fold], ap = v.ap * size;
  const tiles = cell(fold, phiOf(fold, t)), col = step * ap, rowH = hex ? col * 3 ** .5 / 2 : col, pad = 1.6 * ap;
  const lines = new Path2D(), laid = new Path2D(), glazed = GLAZE.map(() => []), settling = GLAZE.map(() => []);
  const reach = Math.hypot(W, H), drawn = clamp((age - 500) / 1500);
  // Adds the first n corners of a tile to a path, shrunk towards its middle by s while it settles.
  const trace = (to, { c, pts }, X, Y, s, n) => {
    for (let k = 0; k < n; k++) to[k ? 'lineTo' : 'moveTo'](X + (c[0] + (pts[k][0] - c[0]) * s) * ap, Y + (c[1] + (pts[k][1] - c[1]) * s) * ap);
    if (n === pts.length) to.closePath();
  };
  for (let j = Math.floor((-pad - cy) / rowH); j <= (H + pad - cy) / rowH; j++) {
    const shift = hex ? ((j % 2) + 2) % 2 * col / 2 : 0;
    for (let i = Math.floor((-pad - cx - shift) / col); i <= (W + pad - cx - shift) / col; i++) {
      const X = cx + shift + i * col, Y = cy + j * rowH, mid = !i && !j;
      for (const q of tiles) {
        const wx = X + q.c[0] * ap, wy = Y + q.c[1] * ap, u = (wx - cx) / ap, w = (wy - cy) / ap, h = noise(u, w), all = q.pts.length, open = q.open || all;
        const on = (mid && q.g) || h < cover(wx, wy) && !(shy && q.probe.some(([x, y]) => shy(X + x * ap, Y + y * ap)));
        const p = on ? clamp((age - 1450 - Math.hypot(u, w) * 330 - h * 260) / 340) : 0;
        if (p < 1 && q.g !== 5) trace(lines, q, X, Y, 1, open);
        if (!p) continue;
        const g = q.g === 3 && ((hex ? i + (j - ((j % 2) + 2) % 2) / 2 + 2 * j : i + j) % (hex ? 3 : 2)) ? 4 : q.g, shade = noise(u, w, 1) * 5 | 0;
        if (p < 1) { const one = new Path2D(); trace(one, q, X, Y, .55 + .45 * ease(p), all); settling[g].push([one, shade, p]); }
        else { trace(glazed[g][shade] ??= new Path2D(), q, X, Y, 1, all); trace(laid, q, X, Y, 1, open); }
      }
    }
  }
  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = 'round';
  ctx.save();
  if (drawn < 1) { ctx.beginPath(); ctx.arc(cx, cy, ease(drawn) * reach, 0, 7); ctx.clip(); }
  ctx.strokeStyle = v.scribe || 'rgba(230,200,120,.14)'; ctx.lineWidth = 1; ctx.stroke(lines);
  ctx.restore();
  // One fill for all the tiles of a colour; hearts go last because they lie on the stars.
  for (const g of [0, 1, 2, 3, 4, 6, 5]) for (const [one, shade, p] of [...glazed[g].map((one, shade) => [one, shade, 1]), ...settling[g]].filter(Boolean)) {
    ctx.globalAlpha = p; ctx.fillStyle = ctx.strokeStyle = SHADES[g][shade]; ctx.fill(one);
    if (!g) { ctx.lineWidth = 1; ctx.stroke(one); }
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = NIGHT; ctx.lineWidth = Math.max(2.4, ap * .042); ctx.stroke(laid);
  ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(1, ap * .018); ctx.stroke(laid);
  ctx.strokeStyle = '#fbeebf'; ctx.lineWidth = Math.max(.4, ap * .0045); ctx.translate(-ap * .003, -ap * .004); ctx.stroke(laid); ctx.translate(ap * .003, ap * .004);
}

/* ---------- Hero ---------- */
const state = { fold: 12, t: .42 };
const wall = $('#wall'), hero = $('.hero'), dot = $('#dot'), play = $('#play'), period = $('#period');
const ctx = wall.getContext('2d');
let W = 0, H = 0, view, born = 0, queued = 0;

function fit(canvas, c) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  c.setTransform(k, 0, 0, k, 0, 0);
  return [w, h];
}
function layout() {
  [W, H] = fit(wall, ctx);
  const wide = W > 820;
  view = wide
    ? { cx: W * .73, cy: H * .48, ap: Math.min(H * .275, W * .16) }
    : { cx: W * .5, cy: H - Math.min(W * .53, 250), ap: Math.min(W * .3, 170) };
  const box = $('.hero-copy').getBoundingClientRect(), top = hero.getBoundingClientRect().top;
  const edge = box.bottom - top, start = $('.cta').getBoundingClientRect(), text = $('.lede').getBoundingClientRect().right + 24;
  // Tiles thin out towards the words and never sit behind them.
  const above = box.top - top - 20, below = start.bottom - top + 28;
  view.shy = wide ? (x, y) => x < text && y > above && y < below || y < 74 && x < 640 : (x, y) => y < edge + 12;
  view.cover = wide ? x => smooth(W * .3, W * .72, x) : (x, y) => smooth(edge - view.ap * .5, edge + view.ap * 1.1, y);
}
// The handle rides the inner corner of the first star.
const grips = () => FOLD[state.fold].grip * Math.PI / state.fold, apo = () => view.ap * FOLD[state.fold].size;
const valley = () => apo() * cross(phiOf(state.fold, state.t), grips());
function place() {
  dot.style.transform = `translate(${view.cx - valley()}px,${view.cy}px)`;
  dot.setAttribute('aria-valuenow', Math.round(state.t * 100));
  dot.setAttribute('aria-valuetext', `${Math.round(90 - phiOf(state.fold, state.t) * 180 / Math.PI)} degrees, ${state.fold}-pointed stars`);
}
// The compass that sets out the first star before any tile is laid.
function compass(age) {
  const { cx, cy } = view, ap = apo();
  const settle = 1 - smooth(2300, 3000, age), turn = smooth(620, 1450, age) * Math.PI * 2, a0 = Math.PI;
  ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(246,226,154,${.35 + .6 * settle})`;
  ctx.beginPath(); ctx.arc(cx, cy, ap * 1.035, a0, a0 + turn); ctx.stroke();
  if (settle <= 0) return;
  ctx.globalAlpha = settle;
  if (turn) {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(...at(ap * 1.12, a0 + turn).map((v, i) => v + [cx, cy][i])); ctx.stroke();
    for (let i = 0; i < state.fold; i++) {
      const a = a0 + i * 2 * Math.PI / state.fold; if (a - a0 > turn) break;
      const [x, y] = at(ap, a); ctx.fillStyle = '#f6e29a';
      ctx.beginPath(); ctx.moveTo(cx + x, cy + y - 5); ctx.lineTo(cx + x + 5, cy + y); ctx.lineTo(cx + x, cy + y + 5); ctx.lineTo(cx + x - 5, cy + y); ctx.fill();
    }
  }
  // The falling dot: it leaves the full stop and becomes the compass point.
  const from = period.getBoundingClientRect(), top = hero.getBoundingClientRect(), k = smooth(80, 660, age);
  const sx = from.left - top.left + from.width / 2, sy = from.top - top.top + from.height / 2;
  const x = sx + (cx - sx) * k, y = sy + (cy - sy) * k - Math.sin(k * Math.PI) * H * .12, r = 9 + 5 * Math.sin(k * Math.PI);
  ctx.fillStyle = '#e6c878'; ctx.translate(x, y); ctx.rotate(k * Math.PI);
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.fill();
  fit(wall, ctx); ctx.globalAlpha = 1;
}
const LAST = 4200;
function frame(now) {
  queued = 0;
  const age = still.matches ? 1e9 : now - born;
  paint(ctx, W, H, { ...state, ...view, age });
  compass(age);
  const ready = age > 2500;
  if (ready && !dot.classList.contains('on')) { dot.classList.add('on'); play.classList.add('on'); }
  if (age < LAST) draw();
}
const draw = () => { queued ||= requestAnimationFrame(frame); };
const redraw = () => { place(); draw(); };

function setT(t) { state.t = clamp(t); redraw(); later(); }
let timer;
const later = () => { clearTimeout(timer); timer = setTimeout(carry, 180); };
// Whatever the visitor made is carried down the page: the library ledge and the closing wall.
function carry() {
  const f = FOLD[state.fold], a = 34, k = 2, c = document.createElement('canvas');
  const w = f.step * a * f.size, h = f.hex ? w * 3 ** .5 : w;
  c.width = w * k; c.height = Math.round(h * k);
  const g = c.getContext('2d'); g.scale(k, c.height / h);
  paint(g, w, h, { ...state, cx: 0, cy: 0, ap: a, cover: () => 2 });
  document.documentElement.style.setProperty('--tile', `url(${c.toDataURL()})`);
  document.documentElement.style.setProperty('--tile-size', `${w}px ${h}px`);
  closing();
}
const wall2 = $('#wall2'), ctx2 = wall2.getContext('2d');
let near = false;
function closing() {
  if (!near) return;
  const [w, h] = fit(wall2, ctx2);
  paint(ctx2, w, h, { ...state, cx: w / 2, cy: h / 2, ap: Math.max(96, Math.min(w * .13, 170)), cover: () => 2 });
}
new IntersectionObserver(es => { near = es[0].isIntersecting; closing(); }, { rootMargin: '500px' }).observe(wall2);

dot.hidden = play.hidden = false;
layout(); place(); born = performance.now(); draw(); setTimeout(carry, still.matches ? 0 : LAST);
let seen = W + 'x' + H;
new ResizeObserver(() => { layout(); if (seen !== (seen = W + 'x' + H)) { redraw(); closing(); } }).observe(hero);
document.fonts?.ready.then(() => { layout(); redraw(); });

let grip = null;
dot.addEventListener('pointerdown', e => { dot.setPointerCapture(e.pointerId); grip = e.clientX - (view.cx - valley()); dot.classList.add('held'); });
dot.addEventListener('pointermove', e => {
  if (grip === null) return;
  const want = (view.cx - (e.clientX - grip)) / apo(), a = grips();
  let lo = 0, hi = 1;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (cross(phiOf(state.fold, m), a) < want) lo = m; else hi = m; }
  setT(lo < .001 ? 0 : lo);
});
const drop = () => { grip = null; dot.classList.remove('held'); };
dot.addEventListener('pointerup', drop); dot.addEventListener('pointercancel', drop);
dot.addEventListener('keydown', e => {
  const d = { ArrowLeft: .05, ArrowUp: .05, ArrowRight: -.05, ArrowDown: -.05, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[e.key];
  if (d) { e.preventDefault(); setT(state.t + d); }
});
$$('[data-fold]').forEach(b => b.addEventListener('click', () => {
  state.fold = +b.dataset.fold;
  $$('[data-fold]').forEach(x => x.setAttribute('aria-pressed', x === b));
  const goal = .5;
  if (still.matches) return setT(goal);
  const t0 = performance.now();
  const open = now => { const k = clamp((now - t0) / 620); setT(goal * ease(k)); if (k < 1 && grip === null) requestAnimationFrame(open); };
  requestAnimationFrame(open);
}));

/* ---------- One real question, then two more (from the app's own packs) ---------- */
const QUESTIONS = [
  { from: 'From the seerah path', q: 'Which event is the starting point of the Muslim calendar?', a: ['The first trading journey', 'The Hijrah', 'The treaty at Hudaybiyah'], ok: 1, why: 'The Muslim calendar counts its years from the Hijrah.', src: 'Ibn Hisham, al-Sirah al-Nabawiyyah' },
  { from: 'From the astronomy shelf', q: 'Which English word comes from samt al-ra’s?', a: ['Zenith', 'Equator', 'Planet'], ok: 0, why: 'Latin writers copied the Arabic term, and the spelling shifted over time.', src: 'D. A. King, In Synchrony with the Heavens' },
  { from: 'From the optics shelf', q: 'Entering glass from air, light bends...', a: ['away from the normal', 'not at all', 'toward the normal'], ok: 2, why: 'Denser media slow light, bending the ray toward the perpendicular.', src: 'A. I. Sabra, The Optics of Ibn al-Haytham' },
];
const quiz = $('#quiz'), part = k => $(`[data-q=${k}]`, quiz), nun = $('.ask .nun'), when = $('#when');
let asked = 0;
const mood = m => { nun.classList.remove('yes', 'no'); void nun.getBoundingClientRect(); if (m) nun.classList.add(m); };
const say = (...kids) => part('reply').replaceChildren(...kids);
const el = (tag, text, props) => Object.assign(document.createElement(tag), { textContent: text }, props);
quiz.addEventListener('click', e => {
  const b = e.target.closest('.choices button'); if (!b || b.disabled) return;
  const item = QUESTIONS[asked], all = $$('.choices button', quiz);
  if (all.indexOf(b) !== item.ok) {
    b.disabled = true; b.className = 'miss'; mood('no'); when.classList.remove('kept');
    return say(el('p', 'Not that one. Look again: this is the card that would come back soonest.'));
  }
  all.forEach(x => { x.disabled = true; }); b.className = 'hit'; mood('yes'); when.classList.add('kept');
  const more = el('button', asked < QUESTIONS.length - 1 ? 'Ask me another' : 'Start again', { type: 'button', className: 'link' });
  more.addEventListener('click', () => {
    asked = (asked + 1) % QUESTIONS.length; const n = QUESTIONS[asked];
    part('from').textContent = n.from; part('q').textContent = n.q;
    $$('.choices button', quiz).forEach((x, i) => { x.textContent = n.a[i]; x.disabled = false; x.className = ''; });
    mood(); when.classList.remove('kept'); say(el('p', 'Have a guess. Nothing is scored here.')); part('q').focus({ preventScroll: true });
  });
  say(el('p', item.why), el('cite', item.src), more);
});

/* ---------- Bench: three states captured from the running workshop ---------- */
$$('.parts button').forEach(b => {
  const src = `./landing/bench-${b.dataset.r}.avif`, warm = () => { new Image().src = src; };
  b.addEventListener('pointerenter', warm, { once: true }); b.addEventListener('focus', warm, { once: true });
  b.addEventListener('click', () => {
    $$('.parts button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#bench-img').src = src; $('#ma').textContent = b.dataset.ma; $('#say').textContent = b.dataset.say;
    $('.bench').dataset.r = b.dataset.r;
  });
});

// A second tab may have an active lesson. Let the app handle activation.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
