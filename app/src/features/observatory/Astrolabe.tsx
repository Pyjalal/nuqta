import { useEffect, useRef } from 'preact/hooks';
import { effect } from '@preact/signals';
import { cos, fromEcliptic, norm, precess, qibla, sin, solarHour, turn } from './astro';
import { stars } from './catalogue';
import { instant } from './heavens';
import { ecliptic, grid, limb, point, pole, RIM, type Point } from './plate';
import { describe, named, onRete, place as placeOf, whereIs, type Room } from './room';
import { calm, clamp } from '../../ui/motion';
import { clearArea } from './Sky';

const PLATE = .83, TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
const layer = (size: number, dpr: number, paint: (g: G) => void) => { const c = document.createElement('canvas'), q = Math.min(dpr, 2800 / size); c.width = c.height = Math.ceil(size * q); const g = c.getContext('2d')!; g.scale(q, q); g.translate(size / 2, size / 2); paint(g); return c; };
/** Brass under a lamp that stays still while the metal turns. */
const brass = (g: G) => { const c = g.createConicGradient(-.6, 0, 0); ['#8a6424', '#f4dda0', '#b98f3e', '#7a561d', '#d9b566', '#fff0bf', '#c39a48', '#6f4d19', '#caa150', '#8a6424'].forEach((v, i) => c.addColorStop(i / 9, v)); return c; };
const ring = (g: G, x: number, a: number, b: number) => { g.beginPath(); g.arc(x, 0, a, 0, TAU); g.arc(x, 0, b, 0, TAU, true); g.fill(); };
const khatam = (g: G, r: number, x = 0, y = 0) => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16, s = k % 2 ? r * .765 : r; g.lineTo(x + Math.sin(a) * s, y - Math.cos(a) * s); } g.closePath(); };

/** Limb, throne and the plate for one latitude. */
function base(g: G, R: number, lat: number, lon: number) {
  const P = R * PLATE, k = P / RIM, side = pole(lat), L = Math.max(.05, Math.abs(lat)) * side, dark = '#2b1d08';
  const trace = (f: (i: number) => Point, n: number) => { g.beginPath(); for (let i = 0; i <= n; i++) { const p = f(i); g.lineTo(clamp(p.x * k, -1e5, 1e5), clamp(p.y * k, -1e5, 1e5)); } };
  const height = (alt: number) => trace(i => grid(alt, i * 3, L), 120);
  // The throne: a cusped crest with a pierced arabesque, and its ring.
  g.save(); g.shadowColor = '#000a'; g.shadowBlur = R * .08; g.shadowOffsetY = R * .03; g.fillStyle = brass(g);
  g.beginPath(); g.moveTo(-R * .36, -R * .9); g.bezierCurveTo(-R * .34, -R * 1.02, -R * .24, -R * .98, -R * .2, -R * 1.05); g.bezierCurveTo(-R * .17, -R * 1.12, -R * .08, -R * 1.08, 0, -R * 1.19); g.bezierCurveTo(R * .08, -R * 1.08, R * .17, -R * 1.12, R * .2, -R * 1.05); g.bezierCurveTo(R * .24, -R * .98, R * .34, -R * 1.02, R * .36, -R * .9); g.fill();
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = brass(g); g.lineWidth = R * .017; g.beginPath(); g.arc(0, -R * 1.225, R * .045, 0, TAU); g.stroke();
  g.fillStyle = '#0a1c31'; g.strokeStyle = '#fff1c288'; g.lineWidth = 1;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * .03, -R * 1.035); g.bezierCurveTo(s * R * .07, -R * 1.1, s * R * .15, -R * 1.06, s * R * .13, -R * 1.025); g.bezierCurveTo(s * R * .1, -R * 1.045, s * R * .07, -R * 1.02, s * R * .03, -R * 1.035); g.fill(); g.stroke(); g.beginPath(); g.ellipse(s * R * .235, -R * 1.005, R * .032, R * .012, s * .35, 0, TAU); g.fill(); g.stroke(); }
  khatam(g, R * .03, 0, -R * 1.09); g.fill(); g.stroke();
  // The limb: hours of solar time with noon at the top, quarters and five-minute marks.
  for (const [r, c] of [[R - .8, '#fff3cb'], [R * .985, dark], [P + R * .012, dark], [P + 1, '#fff3cb']] as const) { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  g.strokeStyle = dark; for (let i = 0; i < 288; i++) { const a = i * 1.25, s = sin(a), c = cos(a), long = i % 12 ? i % 3 ? .02 : .034 : .05; g.lineWidth = i % 12 ? .7 : 1.4; g.beginPath(); g.moveTo(s * (P + R * .012), c * (P + R * .012)); g.lineTo(s * (P + R * (.012 + long)), c * (P + R * (.012 + long))); g.stroke(); }
  g.fillStyle = dark; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${clamp(R * .068, 13, 20)}px "Reem Kufi"`;
  for (let i = 0; i < 24; i++) { const a = side * i * 15, r = R * .945; g.save(); g.translate(sin(a) * r, -cos(a) * r); if (R > 60) g.rotate(a * Math.PI / 180 + (cos(a) < -.01 ? Math.PI : 0)); g.fillText(String((i + 12) % 24 || 24), 0, 1); g.restore(); }
  // The plate: blue enamel, bright where the sky is above the horizon.
  g.save(); g.beginPath(); g.arc(0, 0, P, 0, TAU); g.clip(); g.fillStyle = '#081424'; g.fillRect(-P, -P, 2 * P, 2 * P);
  const day = g.createRadialGradient(-P * .3, -P * .5, 0, 0, 0, P * 1.2); day.addColorStop(0, '#2c6da5'); day.addColorStop(.5, '#174572'); day.addColorStop(1, '#0c2949');
  height(0); g.fillStyle = day; g.fill();
  g.strokeStyle = '#e8cc7a44'; g.lineWidth = .8; for (const r of [1 / RIM, 1]) { g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(0, -P); g.lineTo(0, P); g.moveTo(-P, 0); g.lineTo(P, 0); g.stroke();
  g.setLineDash([3, 5]); height(-18); g.strokeStyle = '#a9c4de88'; g.stroke(); g.setLineDash([]);
  const fine = k > 330 ? 2 : k > 190 ? 5 : 10;
  for (let az = 0; az < 360; az += 15) { trace(i => grid(i * 2, az, L), az % 45 ? 40 : 45); g.strokeStyle = az % 45 ? '#e8cc7a3a' : '#e8cc7a88'; g.lineWidth = .8; g.stroke(); }
  for (let alt = fine; alt < 90; alt += fine) { height(alt); g.strokeStyle = alt % 10 ? '#e8cc7a40' : '#f0d68ccc'; g.lineWidth = alt % 10 ? .7 : alt % 30 ? 1 : 1.7; g.stroke(); }
  if (Math.hypot(lat - 21.4225, lon - 39.8262) > .02) { const az = qibla(lat, lon); g.setLineDash([7, 4]); trace(i => grid(i * 2, az, L), 45); g.strokeStyle = '#7fe0d2'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); }
  height(0); g.strokeStyle = '#fff0c0'; g.lineWidth = 2.4; g.stroke();
  const shade = g.createRadialGradient(0, 0, P * .86, 0, 0, P); shade.addColorStop(0, '#0000'); shade.addColorStop(1, '#000a'); g.fillStyle = shade; g.fillRect(-P, -P, 2 * P, 2 * P); g.restore();
}

const meets = (boxes: number[][], b: number[]) => boxes.some(o => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1]);
/** Numbers along the meridian on the pole's side and letters just inside the horizon, kept above the metal so they can be read. */
function marks(g: G, k: number, lat: number, beside: number | null, boxes: number[][]) {
  const L = Math.max(.05, Math.abs(lat)) * pole(lat), taken: number[] = []; g.font = '600 13px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const write = (s: string, p: Point, c: string) => { const box = [p.x * k - 11, p.y * k - 9, p.x * k + 11, p.y * k + 9]; if (meets(boxes, box)) return; boxes.push(box); g.strokeStyle = '#08203be0'; g.lineWidth = 4; g.strokeText(s, p.x * k, p.y * k); g.fillStyle = c; g.fillText(s, p.x * k, p.y * k); };
  for (const alt of [30, 60, ...(k > 140 ? [10, 20, 40, 50, 70, 80] : [])]) { const p = grid(alt, lat < 0 ? 180 : 0, L), y = p.y * k; if (taken.every(v => Math.abs(v - y) > 15) && Math.abs(y) > 14) { taken.push(y); write(String(alt), p, '#ffe9b0'); } }
  // Looking closer: the same numbers again on a bearing line beside the star.
  if (beside !== null) { const [p, q] = [15, -15].map(d => grid(30, beside + d, L)), az = beside + (Math.hypot(p.x, p.y) < Math.hypot(q.x, q.y) ? 15 : -15); for (let alt = 10; alt < 80; alt += 10) { const at = grid(alt, az, L); if (Math.hypot(at.x, at.y) < RIM - 12 / k) write(String(alt), at, '#ffe9b0'); } }
  ['N', 'E', 'S', 'W'].forEach((s, i) => { let p = grid(5, i * 90, L); const r = Math.hypot(p.x, p.y), most = RIM - 13 / k; if (r > most) p = { x: p.x / r * most, y: p.y / r * most }; if (r * k > 14) write(s, p, '#fff'); });
}

/** The openwork star map, drawn for sidereal time 0 in greys that the brass light is multiplied into. */
function net(g: G, k: number, side: number, t: number, tilt: number) {
  const rete = onRete(side);
  const w = Math.max(3.4, k * .034), edge = (f: () => void) => { f(); g.fill(); g.stroke(); }, ex = ecliptic.offset * k, er = ecliptic.r * k, P = RIM * k;
  g.fillStyle = '#e9e9e9'; g.strokeStyle = '#6a5a3c'; g.lineWidth = .9;
  const band = (x: number, a: number, b: number) => { ring(g, x, a, b); for (const r of [a, b]) { g.beginPath(); g.arc(x, 0, r, 0, TAU); g.stroke(); } };
  const bar = (x1: number, y1: number, x2: number, y2: number) => { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a) * w * .5, c = Math.cos(a) * w * .5; edge(() => { g.beginPath(); g.moveTo(x1 - s, y1 + c); g.lineTo(x2 - s, y2 + c); g.lineTo(x2 + s, y2 - c); g.lineTo(x1 + s, y1 - c); g.closePath(); }); };
  bar(-P + 2, 0, P - 2, 0); bar(0, -P + 2, 0, P - 2);
  // Paired scrolls bind the equator to the rim.
  for (let q = 0; q < 4; q++) for (const s of [-1, 1]) { g.save(); g.rotate(q * Math.PI / 2); g.scale(1, s); g.lineWidth = w * .62; g.strokeStyle = '#d8d8d8'; g.beginPath(); g.moveTo(k * 1.0, 0); g.bezierCurveTo(k * 1.08, k * .3, k * 1.36, k * .22, k * 1.3, k * .5); g.bezierCurveTo(k * 1.26, k * .66, k * 1.08, k * .6, k * 1.13, k * .46); g.stroke(); g.restore(); }
  g.lineWidth = .9; g.strokeStyle = '#6a5a3c';
  band(0, k + w * .4, k - w * .4); band(0, P - 1, P - w * 1.25);
  // Each star is the tip of a leaf that grows from the nearest metal.
  for (const i of rete) {
    const e = precess(stars[i], t), p = point(-e.ra, e.dec, side), x = p.x * k, y = p.y * k, r = Math.hypot(x, y); if (r > P * 1.02) continue;
    const m = Math.hypot(x - ex, y), roots = [[x / r * k, y / r * k], [x / r * (P - w), y / r * (P - w)], [ex + (x - ex) / m * (er - w), y / m * (er - w)], ...(r < P ? [[x, 0], [0, y]] : [])];
    let [bx, by] = roots.sort((a, b) => Math.abs(Math.hypot(a[0] - x, a[1] - y) - w * 5) - Math.abs(Math.hypot(b[0] - x, b[1] - y) - w * 5))[0];
    const far = Math.hypot(x - bx, y - by), a = Math.atan2(y - by, x - bx), q = clamp(far * .24, w * .7, w * 1.7), bend = (i % 2 ? 1 : -1) * far * .16;
    g.save(); g.translate(bx, by); g.rotate(a);
    edge(() => { g.beginPath(); g.moveTo(0, -w * .3); g.bezierCurveTo(far * .2, -q * 1.5 + bend, far * .5, -q + bend, far, 0); g.bezierCurveTo(far * .5, q * .55 + bend, far * .3, q * 1.3 + bend, 0, w * .3); g.closePath(); });
    if (far > w * 4) for (const s of [-1, 1]) { g.beginPath(); g.arc(far * .16, s * q * 1.05 + bend * .5, q * .42, 0, TAU); g.fill(); g.stroke(); }
    g.restore();
  }
  band(ex, er, er - w * 2.1); g.save(); g.translate(ex, 0);
  for (let l = 0; l < 360; l += 5) { const e = fromEcliptic(l, 0, tilt), p = point(-e.ra, e.dec, side), a = Math.atan2(p.y * k, p.x * k - ex), long = l % 30 ? l % 10 ? .7 : 1.1 : 2.1; g.lineWidth = l % 30 ? .8 : 1.5; g.beginPath(); g.moveTo(Math.cos(a) * er, Math.sin(a) * er); g.lineTo(Math.cos(a) * (er - w * long), Math.sin(a) * (er - w * long)); g.stroke(); }
  g.restore();
}

export default function Astrolabe({ room }: { room: Room }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, stage = canvas.parentElement!, g = canvas.getContext('2d')!, still = calm(), dpr = Math.min(2, devicePixelRatio || 1);
    let frame = 0, last = 0, w = 0, h = 0, area = { x: 0, y: 0, w: 0, h: 0 }, key = '', plates: HTMLCanvasElement[] = [], made = 0, near = room.near.peek() ? 1 : 0, spin = 0, hold: { a: number; rule: boolean; x: number; y: number; far: number } | null = null, stamp = 0, C = { x: 0, y: 0, R: 0 }, arrive = still ? 1 : 0;
    const sideOf = new Map<number, number>(), temp = document.createElement('canvas'), tg = temp.getContext('2d')!;
    const wake = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); };
    const home = () => room.task.peek()?.place ?? room.place.peek();
    function draw(ms: number) {
      frame = 0; if (!w) return; const dt = last ? Math.min(40, ms - last) : 16; last = ms; let moving = false;
      const { lat, lon } = home(), side = pole(lat), rete = onRete(lat), task = room.task.peek(), mission = !!task;
      if (!hold && Math.abs(spin) > .002) { room.go(room.t.peek() + spin * dt * 239345); spin *= .9955 ** dt; moving = true; }
      const to = room.near.peek() ? 1 : 0; if (Math.abs(near - to) > .003 && !still) { near += (to - near) * (1 - .992 ** dt); moving = true; } else near = to;
      if (arrive < 1) { arrive = Math.min(1, arrive + dt / 900); moving = true; }
      const t = room.t.peek(), now = instant(t, lat, lon), id = task ? task.star < 0 ? 'sun' : 's' + task.star : room.target.peek(), eq = placeOf(id, now), spot = point(now.lst - eq.ra, eq.dec, side);
      const R0 = Math.min(area.w / 2 - 6, area.h / 2.3), big = clamp(620 / R0, 1.4, 2.7), R = R0 * (1 + (big - 1) * near), k = R * PLATE / RIM, x = area.x + area.w / 2 - (Math.hypot(spot.x, spot.y) < RIM ? spot.x * k * near : 0), y = area.y + area.h / 2 + R0 * .13 * (1 - near) - (Math.hypot(spot.x, spot.y) < RIM ? spot.y * k * near : 0); C = { x, y, R };
      const want = moving && Math.abs(near - to) > .003 && made ? made : R, next = [want.toFixed(), lat, lon, Math.round(t / 3e10)].join();
      if (next !== key) { key = next; made = want; const mk = want * PLATE / RIM; plates = [layer(want * 2.62, dpr, q => base(q, want, lat, lon)), layer(want * PLATE * 2.06, dpr, q => net(q, mk, side, t, 23.436))]; }
      const put = (to: G, c: HTMLCanvasElement, size: number) => to.drawImage(c, -size / 2, -size / 2, size, size);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const e = 1 - (1 - arrive) ** 3; const grow = .94 + .06 * e; g.globalAlpha = e; g.translate(x, y); g.scale(grow, grow);
      const halo = g.createRadialGradient(0, 0, R * .8, 0, 0, R * 1.5); halo.addColorStop(0, '#e8cc7a3a'); halo.addColorStop(1, '#e8cc7a00'); g.fillStyle = halo; g.fillRect(-R * 1.5, -R * 1.5, R * 3, R * 3);
      put(g, plates[0], R * 2.62);
      // Turn the net, then light it: only the part on screen, and at the scale of the screen.
      const size = R * PLATE * 2.06, half = size / 2 * grow * dpr, [cx, cy] = [x * dpr, y * dpr], left = Math.max(0, Math.floor(cx - half)), top = Math.max(0, Math.floor(cy - half)), wide = Math.min(temp.width, Math.ceil(cx + half)) - left, tall = Math.min(temp.height, Math.ceil(cy + half)) - top;
      if (wide > 0 && tall > 0) {
        const turned = () => { tg.save(); tg.rotate(side * now.lst * Math.PI / 180 - (1 - e) * 1.2); put(tg, plates[1], size); tg.restore(); };
        tg.save(); tg.beginPath(); tg.rect(left, top, wide, tall); tg.clip(); tg.clearRect(left, top, wide, tall); tg.setTransform(grow * dpr, 0, 0, grow * dpr, cx, cy);
        turned(); tg.globalCompositeOperation = 'multiply'; tg.fillStyle = brass(tg); tg.fillRect(-size, -size, size * 2, size * 2); tg.globalCompositeOperation = 'destination-in'; turned(); tg.restore();
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = '#02091280'; g.shadowOffsetX = R * .008 * grow * dpr; g.shadowOffsetY = R * .016 * grow * dpr; g.drawImage(temp, left, top, wide, tall, left, top, wide, tall); g.restore();
      }
      // The rule and pin.
      const sunHour = solarHour(t, lon), rule = room.rule.peek() ?? sunHour, a = side * (rule - 12) * 15; g.save(); g.rotate(a * Math.PI / 180); g.shadowColor = '#000a'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = '#f3dda2';
      const b = R * .02, long = R * .985; g.beginPath(); g.moveTo(0, -long); g.lineTo(b * 1.3, -long + b * 5); g.lineTo(b * .45, -long + b * 7); g.lineTo(b * .45, long - b * 7); g.lineTo(b * 1.3, long - b * 5); g.lineTo(0, long); g.lineTo(-b * 1.3, long - b * 5); g.lineTo(-b * .45, long - b * 7); g.lineTo(-b * .45, -long + b * 7); g.lineTo(-b * 1.3, -long + b * 5); g.closePath(); g.globalAlpha = .82 * e; g.fill(); g.shadowColor = '#0000'; g.strokeStyle = '#5b3f12'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -long); g.lineTo(0, long); g.stroke(); g.restore(); g.globalAlpha = e;
      khatam(g, R * .05); g.fillStyle = '#e7c878'; g.strokeStyle = '#5b3f12'; g.lineWidth = 1; g.fill(); g.stroke(); g.fillStyle = '#5b3f12'; g.beginPath(); g.arc(0, 0, R * .011, 0, TAU); g.fill();
      // The Sun sits at its true place on the ecliptic.
      const s = point(now.lst - now.sunEq.ra, now.sunEq.dec, side), sr = Math.max(6, R * .032), glow = g.createRadialGradient(s.x * k, s.y * k, 0, s.x * k, s.y * k, sr * 3.4); glow.addColorStop(0, '#fff6d8'); glow.addColorStop(.28, '#ffdf85'); glow.addColorStop(.32, '#ffcf6066'); glow.addColorStop(1, '#ffcf6000'); g.fillStyle = glow; g.fillRect(s.x * k - sr * 4, s.y * k - sr * 4, sr * 8, sr * 8);
      const inside = Math.hypot(spot.x, spot.y) < RIM;
      if (inside) { const px = spot.x * k, py = spot.y * k; if (!mission) { const at = whereIs(id, now), L = Math.max(.05, Math.abs(lat)) * side; if (at.alt > 0) { g.beginPath(); for (let i = 0; i <= 120; i++) { const p = grid(at.alt, i * 3, L); g.lineTo(p.x * k, p.y * k); } g.save(); g.beginPath(); g.arc(0, 0, R * PLATE, 0, TAU); g.clip(); g.beginPath(); for (let i = 0; i <= 120; i++) { const p = grid(at.alt, i * 3, L); g.lineTo(p.x * k, p.y * k); } g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.4; g.setLineDash([2, 5]); g.stroke(); g.restore(); } } g.strokeStyle = '#fff'; g.lineWidth = 1.6; khatam(g, id === 'sun' ? sr * 1.8 : 10, px, py); g.stroke(); }
      // Upright names over the turning net. The chosen star is always named, then the figures of the plate, then
      // the other stars from the brightest down: each on a free side of its pointer, or not until there is room.
      const own = id !== 'sun' && inside ? +id.slice(1) : -1, boxes: number[][] = [[-12, -12, 12, 12], [s.x * k - sr, s.y * k - sr, s.x * k + sr, s.y * k + sr]], show = rete.slice(0, k > 190 ? 30 : 14);
      const tips = show.map(i => { const q = precess(stars[i], t), p = point(now.lst - q.ra, q.dec, side); return [i, p.x * k, p.y * k]; });
      const tag = (i: number, x: number, y: number) => {
        const mine = i === own, ar = named.get(i)![2]; if (Math.hypot(x, y) > (RIM - .05) * k && !mine) return; g.font = `${mine ? 20 : 17}px Amiri`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        const wide = g.measureText(ar).width, up = mine ? 15 : 13, gap = mine ? 15 : 9, sides = [[gap, 0], [-gap - wide, 0], [-wide / 2, -gap - up], [-wide / 2, gap + up]], was = sideOf.get(i) ?? (x > 0 ? 1 : 0); let best = -1, least = 1e9;
        for (const n of new Set([was, 0, 1, 2, 3])) {
          const l = x + sides[n][0], c = y + sides[n][1], b = [l - 4, c - up, l + wide + 4, c + up], out = Math.max(...[b[0], b[2]].map(v => Math.hypot(v, Math.abs(c) + up * .6))) > RIM * k;
          const cost = (out ? 1 : 0) + (meets(boxes, b) ? mine ? 1 : 9 : 0) + (tips.some(p => p[0] !== i && p[1] > b[0] && p[1] < b[2] && p[2] > b[1] && p[2] < b[3]) ? .5 : 0) + n * .01 * +(n !== was); if (cost < least) { least = cost; best = n; if (cost === 0) break; }
        }
        if (!mine && least >= 1) { sideOf.delete(i); return; } sideOf.set(i, best); const l = x + sides[best][0], c = y + sides[best][1]; boxes.push([l - 4, c - up, l + wide + 4, c + up]);
        g.lineJoin = 'round'; g.strokeStyle = '#061325e8'; g.lineWidth = 4; g.strokeText(ar, l, c + 6); g.fillStyle = mine ? '#fff' : '#ffe7ae'; g.fillText(ar, l, c + 6);
      };
      if (own >= 0) { const px = spot.x * k, py = spot.y * k; boxes.push([px - 13, py - 13, px + 13, py + 13]); tag(own, px, py); }
      marks(g, k, lat, near > .6 ? Math.round(whereIs(id, now).az / 15) * 15 : null, boxes);
      for (const [i, x, y] of tips) if (i !== own) tag(i, x, y);
      if (moving) wake(); else last = 0;
    }
    const angle = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(), dx = e.clientX - b.left - C.x, dy = e.clientY - b.top - C.y; return { dx, dy, a: limb(dx, dy, pole(home().lat)), r: Math.hypot(dx, dy) / C.R }; };
    const down = (e: PointerEvent) => { const p = angle(e); if (p.r > 1.12) return; const rule = p.r > PLATE && room.task.peek()?.kind !== 'turn'; canvas.setPointerCapture(e.pointerId); spin = 0; hold = { a: p.a, rule, x: e.clientX, y: e.clientY, far: 0 }; stamp = e.timeStamp; if (rule) { const at = norm(p.a + 180) / 15, was = room.rule.peek() ?? at; room.rule.value = Math.abs(turn(at * 15, was * 15)) > 90 ? (at + 12) % 24 : at; } };
    const move = (e: PointerEvent) => {
      if (!hold) return; const p = angle(e), d = turn(p.a, hold.a), dt = Math.max(4, e.timeStamp - stamp); stamp = e.timeStamp; hold.a = p.a; hold.far += Math.hypot(e.clientX - hold.x, e.clientY - hold.y); hold.x = e.clientX; hold.y = e.clientY;
      if (hold.rule) room.rule.value = norm((room.rule.peek() ?? 12) * 15 + d) / 15; else if (room.task.peek()?.kind !== 'dial' && room.task.peek()?.kind !== 'rule' && p.r > .06) { spin = spin * .5 + d / dt * .5; room.go(room.t.peek() + d * 239345); }
    };
    const up = (e: PointerEvent) => {
      if (!hold) return; const tap = hold.far < 7 && e.type === 'pointerup', p = angle(e), k = C.R * PLATE / RIM; if (still || hold.rule || e.timeStamp - stamp > 80) spin = 0; hold = null;
      if (tap && !room.task.peek()) { const { lat, lon } = home(), now = instant(room.t.peek(), lat, lon); let best = '', least = 26; for (const id of ['sun', ...onRete(lat).map(i => 's' + i)]) { const q = placeOf(id, now), s = point(now.lst - q.ra, q.dec, pole(lat)), d = Math.hypot(s.x * k - p.dx, s.y * k - p.dy); if (d < least) { least = d; best = id; } } if (best) room.target.value = best; }
      wake();
    };
    const keys = (e: KeyboardEvent) => { const m = ({ ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -15, PageUp: 15 } as Record<string, number>)[e.key], kind = room.task.peek()?.kind; if (!m) return; e.preventDefault(); if (kind === 'rule' || e.shiftKey) room.rule.value = norm((room.rule.peek() ?? 12) * 15 + m) / 15; else if (kind !== 'dial') room.go(room.t.peek() + m * 239345); };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('keydown', keys);
    const size = new ResizeObserver(() => { w = stage.clientWidth; h = stage.clientHeight; area = clearArea(stage); canvas.width = w * dpr; canvas.height = h * dpr; temp.width = canvas.width; temp.height = canvas.height; wake(); }); size.observe(stage); size.observe(stage.querySelector('.obs-deck')!);
    const stop = effect(() => { room.t.value; room.place.value; room.target.value; room.near.value; room.rule.value; room.task.value; wake(); });
    document.fonts?.ready.then(() => { key = ''; wake(); }); document.addEventListener('visibilitychange', wake);
    return () => { stop(); size.disconnect(); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', wake); };
  }, []);
  const task = room.task.value;
  return <canvas ref={ref} class="obs-canvas obs-front" tabIndex={0} role="application" aria-roledescription="astrolabe" aria-label={task ? `Astrolabe. ${task.kind === 'rule' ? 'Arrow keys move the rule' : task.kind === 'turn' ? 'Arrow keys turn the rete by one degree, Page Up and Page Down by an hour' : 'Read the plate, then answer in the panel that follows'}.` : `Astrolabe showing ${describe(room.target.value)[0]}. Arrow keys turn the rete by one degree, with Shift they move the rule. Page Up and Page Down turn it by an hour.`} />;
}
