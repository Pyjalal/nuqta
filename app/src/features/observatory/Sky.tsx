import { useEffect, useRef } from 'preact/hooks';
import { effect } from '@preact/signals';
import { atan2, fromEcliptic, KAABA, norm, planetAt, planets, precess, qibla, turn } from './astro';
import { groups, mansions, stars } from './catalogue';
import { camera, heavens, instant, vector, type Camera, type Instant, type V3 } from './heavens';
import { compass, describe, heading, named, starVectors, whereIs, type Room } from './room';
import { calm, clamp } from '../../ui/motion';

const HUES = ['#9fc0ff', '#d5e3ff', '#fff4e2', '#ffdcae', '#ffb27a'];
const hue = (bv: number) => bv < 0 ? 0 : bv < .35 ? 1 : bv < .8 ? 2 : bv < 1.3 ? 3 : 4;
let sprites: HTMLCanvasElement[] | null = null;
/** A soft point of light for each colour, then the same with eight fine rays for the brightest. */
function light() {
  return sprites ??= [...HUES, ...HUES].map((colour, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.translate(64, 64);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 62);
    for (const [at, a] of [[0, 'ff'], [.07, 'f0'], [.13, '70'], [.3, '1c'], [1, '00']] as const) glow.addColorStop(at, (at < .1 ? '#ffffff' : colour) + a);
    g.fillStyle = glow; g.fillRect(-64, -64, 128, 128);
    if (i > 4) for (let k = 0; k < 8; k++) {
      g.rotate(Math.PI / 4); const long = k % 2 ? 30 : 60, ray = g.createLinearGradient(0, 0, 0, long);
      ray.addColorStop(0, '#fffb'); ray.addColorStop(.3, colour + '66'); ray.addColorStop(1, colour + '00'); g.fillStyle = ray;
      g.beginPath(); g.moveTo(-1.4, 0); g.lineTo(0, long); g.lineTo(1.4, 0); g.fill();
    }
    return c;
  });
}
const GOLD = '#e8cc7a';

/** The clear part of the stage, beside or above the control deck. */
export function clearArea(stage: Element) {
  const s = stage.getBoundingClientRect(), d = stage.querySelector('.obs-deck')!.getBoundingClientRect(), top = Math.min(76, s.height * .12);
  return d.width < s.width * .7 ? { x: 0, y: top, w: d.left - s.left, h: s.height - top - 12 } : { x: 0, y: top, w: s.width, h: d.top - s.top - top };
}

type Hit = { id: string; x: number; y: number; w: number };
type G = CanvasRenderingContext2D;
/** A star or planet as drawn; i is its place in the catalogue, or -1 for a planet, which does not twinkle. */
type Light = { img: HTMLCanvasElement; x: number; y: number; size: number; alpha: number; haze: number; bright: boolean; i: number };
function shine(g: G, lights: Light[], ms: number, still: boolean) {
  g.globalCompositeOperation = 'lighter';
  for (const { img, x, y, size, alpha, haze, bright, i } of lights) {
    const shimmer = still || i < 0 ? 1 : 1 + Math.sin(ms * (.0021 + i % 7 * .0004) + i * 1.7) * (.05 + .16 * (1 - haze)), z = bright ? size * shimmer : size;
    g.globalAlpha = clamp(alpha * shimmer, 0, 1); g.drawImage(img, x - z / 2, y - z / 2, z, z);
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
/** Draws what lies behind the stars on one canvas, hands over the stars, then draws what lies before them on another. */
function chart(under: G, over: G, stand: (lights: Light[]) => void, cam: Camera, now: Instant, room: Room, w: number, h: number, moonSize: number, planetSpots: { id: string; v: V3; mag: number; bv: number }[], sun: boolean) {
  let g = under; const hits: Hit[] = [], lights: Light[] = [], boxes: number[][] = [[w - 64, 70, w, 246], [0, 0, w, 66]], img = light(), v = starVectors(now.t), target = room.target.value, faint = 1 - .72 * (1 - now.night);
  const zoom = 90 / room.view.peek().fov, grow = Math.min(1.5, .82 + zoom * .22);
  const queue: [number, () => void][] = [];
  /** Names are placed last, the most important first; one that would cover another is left out. */
  const label = (text: string, ar: string, x: number, y: number, gap: number, colour: string, rank = 5) => queue.push([rank, () => {
    g.font = '500 14px system-ui'; const a = text ? g.measureText(text).width : 0; g.font = '19px Amiri'; const b = ar ? g.measureText(ar).width : 0, wide = Math.max(a, b), tall = (text ? 17 : 0) + (ar ? 22 : 0);
    const left = x + gap + wide > w - (y < 246 ? 66 : 6) ? x - gap - wide : gap ? x + gap : x - wide / 2, top = y - tall / 2, box = [left - 4, top, left + wide + 4, top + tall];
    if (rank && (left < 4 || boxes.some(q => q[0] < box[2] && q[2] > box[0] && q[1] < box[3] && q[3] > box[1]))) return;
    boxes.push(box); g.shadowColor = '#04101d'; g.shadowBlur = 6; g.fillStyle = colour; g.textAlign = 'left'; const flip = gap && left < x;
    if (ar) g.fillText(ar, left + (flip ? wide - b : gap ? 0 : (wide - b) / 2), top + 16);
    if (text) { g.font = '500 14px system-ui'; g.fillText(text, left + (flip ? wide - a : gap ? 0 : (wide - a) / 2), top + tall - 4); }
    g.shadowBlur = 0;
  }]);
  const trail = (points: (V3 | null)[]) => { g.beginPath(); let last: { x: number; y: number } | null = null; for (const p of points) { const q = p && cam.project(p); if (!q) { last = null; continue; } if (last && Math.hypot(q.x - last.x, q.y - last.y) < w) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); last = q; } g.stroke(); };
  const spot = v.map(([x, y, z]) => now.turn(x, y, z));

  if (room.lines.value) {
    g.strokeStyle = `rgba(150,190,225,${.5 * faint})`; g.lineWidth = 1.1;
    for (const [en, ar, lines] of groups) {
      let sx = 0, sy = 0, n = 0;
      for (const line of lines) for (let i = 1; i < line.length; i++) {
        const a = spot[line[i - 1]], b = spot[line[i]]; if (a[1] < 0 || b[1] < 0) continue;
        const p = cam.project(a), q = cam.project(b); if (!p || !q) continue;
        const d = Math.hypot(q.x - p.x, q.y - p.y), cut = 7; if (d < cut * 2.2 || d > w) continue;
        const ux = (q.x - p.x) / d * cut, uy = (q.y - p.y) / d * cut;
        g.beginPath(); g.moveTo(p.x + ux, p.y + uy); g.lineTo(q.x - ux, q.y - uy); g.stroke(); sx += p.x + q.x; sy += p.y + q.y; n += 2;
      }
      if (n > 5 && en) { const x = sx / n, y = sy / n; if (x > 20 && x < w - 20 && y > 90) label(en, ar, x, y, 0, 'rgba(168,203,233,.92)', 9); }
    }
  }
  if (room.ring.value) {
    const tilt = 23.44, path = Array.from({ length: 121 }, (_, i) => { const e = fromEcliptic(i * 3, 0, tilt), p = now.equatorial(e.ra, e.dec); return p[1] < 0 ? null : p; });
    g.setLineDash([2, 6]); g.strokeStyle = '#e8cc7acc'; g.lineWidth = 1.4; trail(path); g.setLineDash([]);
    const home = moonMansion(now);
    mansions.forEach(([ar, tr, members, ra, dec], i) => {
      const p = now.equatorial(ra, dec), q = p[1] > 0 && cam.project(p); if (!q || q.x < -30 || q.x > w + 30) return;
      for (const m of members) { const s = spot[m][1] > 0 && cam.project(spot[m]); if (s) { g.strokeStyle = i === home ? GOLD : '#e8cc7a99'; g.lineWidth = 1; g.beginPath(); g.arc(s.x, s.y, 7, 0, 7); g.stroke(); } }
      if (i === home) { const glow = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 60); glow.addColorStop(0, '#e8cc7a44'); glow.addColorStop(1, '#e8cc7a00'); g.fillStyle = glow; g.fillRect(q.x - 60, q.y - 60, 120, 120); }
      label(`${i + 1} · ${tr}`, ar, q.x, q.y + 4, 12, i === home ? '#fff0c4' : '#e0c78a', i === home ? 1 : 3);
    });
  }

  const disc = now.moon.alt > -1 && cam.project(vector(now.moon)); if (disc) boxes.push([disc.x - moonSize, disc.y - moonSize, disc.x + moonSize, disc.y + moonSize]);
  for (let i = stars.length - 1; i >= 0; i--) {
    const d = spot[i]; if (d[1] < .004) continue; const q = cam.project(d); if (!q || q.x < -40 || q.x > w + 40 || q.y < -40 || q.y > h + 40 || disc && Math.hypot(q.x - disc.x, q.y - disc.y) < moonSize) continue;
    const s = stars[i], bright = s.mag < 1.6, haze = clamp(d[1] * 5.5, .15, 1), size = (bright ? 46 - s.mag * 11 : 30 - s.mag * 4.6) * grow;
    lights.push({ img: img[hue(s.bv) + (s.mag < 1.1 ? 5 : 0)], ...q, size, alpha: (1.08 - s.mag * .11) * haze * faint, haze, bright, i });
    hits.push({ id: 's' + i, ...q, w: s.mag * 3 + (named.has(i) ? 0 : 9) });
  }
  for (const { id, v: d, mag, bv } of planetSpots) { const q = d[1] > .004 && cam.project(d); if (!q) continue; const light = { img: img[hue(bv)], ...q, size: clamp(40 - mag * 7, 22, 62) * grow, alpha: Math.max(.4, faint), haze: 1, bright: false, i: -1 }; lights.push(light, light); hits.push({ id, ...q, w: -6 }); }
  stand(lights); g = over;

  // The horizon: a graduated ring of true bearings, and the qibla.
  g.strokeStyle = '#e8cc7ab0'; g.lineWidth = 1;
  for (let a = 0; a < 360; a += 5) { const p = cam.project(vector({ alt: 0, az: a })), q = cam.project(vector({ alt: a % 45 ? a % 15 ? -.7 : -1.2 : -2, az: a })); if (p && q) { g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } }
  compass.forEach((c, i) => { const p = cam.project(vector({ alt: -5, az: i * 45 })); if (!p || p.x < 0 || p.x > w || p.y < 60 || p.y > h) return; g.textAlign = 'center'; g.shadowColor = '#04101d'; g.shadowBlur = 5; g.fillStyle = i % 2 ? '#c9bb93' : '#fbeec8';
    g.font = i % 2 ? '500 13px system-ui' : '500 16px "Reem Kufi"'; const text = i % 2 ? c.split('-').map(x => x[0].toUpperCase()).join('') : c[0].toUpperCase() + c.slice(1); g.fillText(text, p.x, p.y + 5); if (i % 2 === 0) { g.font = '18px Amiri'; g.fillText(['شمال', 'شرق', 'جنوب', 'غرب'][i / 2], p.x, p.y + 25); } g.shadowBlur = 0; boxes.push([p.x - 26, p.y - 10, p.x + 26, p.y + 30]); });
  if (Math.hypot(now.lat - KAABA.lat, now.lon - KAABA.lon) > .02) {
    const az = qibla(now.lat, now.lon), base = cam.project(vector({ alt: 0, az })), tip = cam.project(vector({ alt: 34, az }));
    if (base && tip && base.x > -40 && base.x < w + 40) {
      const beam = g.createLinearGradient(base.x, base.y, tip.x, tip.y); beam.addColorStop(0, '#ffe39cd0'); beam.addColorStop(.35, '#e8cc7a50'); beam.addColorStop(1, '#e8cc7a00');
      g.strokeStyle = beam; for (const line of [9, 3.5, 1.2]) { g.globalAlpha = line > 5 ? .22 : line > 2 ? .5 : 1; g.lineWidth = line; trail(Array.from({ length: 12 }, (_, i) => vector({ alt: i * 3.1, az }))); } g.globalAlpha = 1;
      g.fillStyle = '#0b2136'; g.strokeStyle = GOLD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(base.x - 10, base.y + 3); g.lineTo(base.x - 10, base.y - 13); g.quadraticCurveTo(base.x - 9, base.y - 23, base.x, base.y - 30); g.quadraticCurveTo(base.x + 9, base.y - 23, base.x + 10, base.y - 13); g.lineTo(base.x + 10, base.y + 3); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = GOLD; g.beginPath(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 2.6 : 5, a = k * Math.PI / 8; g.lineTo(base.x + Math.sin(a) * r, base.y - 11 - Math.cos(a) * r); } g.fill();
      label('Qibla', '', base.x, base.y - 12, 16, '#ffe7ac', 0);
    }
  }

  // The chosen light: its height above the horizon as an arc, and a khatam round it.
  const at = whereIs(target, now), p = cam.project(vector(at));
  if (p && at.alt > 0) {
    g.strokeStyle = '#e8cc7a'; g.lineWidth = 1.2; g.setLineDash([1.5, 5]); trail(Array.from({ length: 31 }, (_, i) => vector({ alt: Math.max(0, at.alt * i / 30 - (i === 30 ? 1.6 : 0)), az: at.az }))); g.setLineDash([]);
    const r = target === 'moon' ? moonSize + 8 : target === 'sun' ? 24 : 15; g.lineWidth = 1.5; for (const o of [0, Math.PI / 4]) { g.beginPath(); for (let k = 0; k < 4; k++) g.lineTo(p.x + Math.cos(o + k * Math.PI / 2 + Math.PI / 4) * r, p.y + Math.sin(o + k * Math.PI / 2 + Math.PI / 4) * r); g.closePath(); g.stroke(); }
    const [en, ar] = describe(target); label(en, ar, p.x, p.y, r + 9, '#fff0c4', 0);
    const mid = cam.project(vector({ alt: at.alt * .45, az: at.az })); if (mid && at.alt > 9) label(`${at.alt.toFixed(0)}°`, '', mid.x, mid.y, 7, GOLD, 2);
  }
  if (now.moon.alt > 0) { const m = cam.project(vector(now.moon)); if (m) { hits.push({ id: 'moon', ...m, w: -20 }); if (target !== 'moon') label('Moon', 'القمر', m.x, m.y, moonSize + 6, '#f3ead2', 1); } }
  if (now.sun.alt > -.8) { const m = cam.project(vector(now.sun)); if (m) { hits.push({ id: 'sun', ...m, w: -20 }); if (sun) { g.fillStyle = '#fff1c9'; g.beginPath(); g.arc(m.x, m.y, 11, 0, 7); g.fill(); } if (target !== 'sun') label('Sun', 'الشمس', m.x, m.y, 20, '#fff0c4', 1); } }
  for (const { id, v: d } of planetSpots) if (d[1] > 0 && id !== target) { const q = cam.project(d); if (q) label(describe(id)[0], describe(id)[1], q.x, q.y, 11, '#f6dcae', 2); }
  for (const [i, n] of named) { const s = stars[i]; if (s.mag > (zoom > 1.5 ? 4 : 1.7) || spot[i][1] < .03 || 's' + i === target) continue; const q = cam.project(spot[i]); if (q && q.x > 0 && q.x < w && q.y > 70 && q.y < h) label(n[1].split(',')[0], n[2], q.x, q.y, 11, `rgba(216,226,238,${.35 + .6 * faint})`); }
  queue.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  return hits;
}

/** Which of the 28 mansions the Moon is nearest along the ecliptic. */
export function moonMansion(now: Instant) {
  let best = 0, least = 999;
  mansions.forEach((m, i) => { const p = precess({ ra: m[3], dec: m[4] }, now.t), a = p.ra, b = p.dec, r = Math.PI / 180, lon = atan2(Math.sin(a * r) * .91748 + Math.tan(b * r) * .39777, Math.cos(a * r)), d = Math.abs(turn(lon, now.moonEq.lon)); if (d < least) { least = d; best = i; } });
  return best;
}

export default function Sky({ room }: { room: Room }) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = front.current!, stage = canvas.parentElement!, g = canvas.getContext('2d')!, paint = heavens(back.current!), still = calm();
    let frame = 0, last = 0, key = '', awake = performance.now() + 12000, slow = 0, blend = room.mode.peek() === 'moon' ? 1 : 0, dim = room.mode.peek() === 'sky' ? 1 : .4, w = 0, h = 0, area = { x: 0, y: 0, w: 0, h: 0 };
    // Once only the stars have moved for some frames, the rest is kept on two layers, one behind them and one before.
    // Not at once: a drag has quiet frames between its moves, and layers built then would be thrown away.
    let scene = '', quiet = 0, layers: G[] | null = null, lights: Light[] = [];
    let vx = 0, vy = 0, flight: { from: { az: number; alt: number }; to: { az: number; alt: number }; at: number } | null = null, hits: Hit[] = [], planetTime = 0, planetEq: { id: string; ra: number; dec: number; mag: number; bv: number }[] = [];
    const wake = () => { if (!frame && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); } };
    const measure = () => { const b = stage.getBoundingClientRect(); w = b.width; h = b.height; area = clearArea(stage); key = scene = ''; wake(); };
    function draw(ms: number) {
      frame = 0; if (!w || document.hidden) return;
      const dt = last ? Math.min(50, ms - last) : 16; last = ms;
      if (paint && dt > 24) { if (++slow > 24) { paint.ease(); key = ''; slow = 0; } } else slow = Math.max(0, slow - 1);
      const mode = room.mode.peek(); let view = room.view.peek(), moving = false;
      if (flight) { const k = Math.min(1, (ms - flight.at) / 900), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; view = { ...view, az: norm(flight.from.az + turn(flight.to.az, flight.from.az) * e), alt: flight.from.alt + (flight.to.alt - flight.from.alt) * e }; if (k === 1) flight = null; else moving = true; }
      else if (!drag.size && Math.hypot(vx, vy) > .002) { view = { ...view, az: norm(view.az + vx * dt), alt: clamp(view.alt + vy * dt, -14, 88) }; const f = .994 ** dt; vx *= f; vy *= f; moving = true; }
      if (view !== room.view.peek()) room.view.value = view;
      const toMoon = mode === 'moon' ? 1 : 0, toDim = mode === 'sky' ? 1 : mode === 'moon' ? .55 : .5, ease = still ? 1 : 1 - .992 ** dt;
      if (Math.abs(blend - toMoon) > .002) { blend += (toMoon - blend) * ease; moving = true; } else blend = toMoon;
      if (Math.abs(dim - toDim) > .004) { dim += (toDim - dim) * ease; moving = true; } else dim = toDim;
      const { lat, lon } = room.place.peek(), t = room.t.peek(), now = instant(t, lat, lon), cam = camera(view, w, h, area.x + area.w / 2, area.y + area.h * (area.w < w ? .44 : .52));
      const small = Math.max(13, cam.s * .0024), here = cam.project(vector(now.moon)), above = cam.project(vector({ ...now.moon, alt: now.moon.alt + .5 }));
      const big = { x: area.x + area.w / 2, y: area.y + area.h * .47, r: Math.min(area.w * .4, area.h * .4) }, home = here && now.moon.alt > -1.5 ? { ...here, r: small } : { x: big.x, y: big.y + area.h * .4, r: 0 };
      const e = blend, spin = here && above ? atan2(above.x - here.x, here.y - above.y) : 0;
      const moon = home.r || e ? { x: home.x + (big.x - home.x) * e, y: home.y + (big.y - home.y) * e, r: home.r + (big.r - home.r) * e, tilt: now.north + spin * (1 - e) } : null;
      const dpr = Math.min(devicePixelRatio || 1, 2), next = [t, lat, lon, view.az, view.alt, view.fov, w, h, blend, dim].join();
      if (next !== key) { key = next; paint?.draw({ w, h, dpr, cam, dim, moon }, now); }
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      if (!paint) { // Without WebGL: a plain lapis sky, dark ground, and the Moon as a lit disc.
        const line = cam.project(vector({ alt: 0, az: view.az })), y = line?.y ?? h, sky = g.createLinearGradient(0, 0, 0, y); sky.addColorStop(0, now.night > .5 ? '#06142a' : '#1b4b7a'); sky.addColorStop(1, now.night > .5 ? '#1d3f63' : '#8fb6cc'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = '#07131f'; g.fillRect(0, y, w, h);
        if (moon && moon.r) { const { x, y: my, r } = moon, lit = now.phase.lit; g.save(); g.translate(x, my); g.rotate((now.limb + moon.tilt - now.north) * Math.PI / 180); g.fillStyle = '#1b2c3d'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#eae2cc'; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.ellipse(0, 0, r, Math.abs(1 - 2 * lit) * r, 0, 0, Math.PI, lit < .5); g.fill(); g.restore(); }
      }
      g.globalAlpha = 1; if (mode !== 'sky' || blend >= .3) { hits = []; scene = ''; }
      if (mode === 'sky' && blend < .3) {
        if (Math.abs(t - planetTime) > 3600000) { planetTime = t; planetEq = planets.map((p, i) => ({ id: 'p' + i, bv: p[2], ...planetAt(p[4], p[3], t) })); }
        const steady = still || ms > awake, was = scene, compose = (under: G, over: G, stand: (l: Light[]) => void) => { hits = chart(under, over, stand, cam, now, room, w, h, small, planetEq.map(p => ({ ...p, v: now.equatorial(p.ra, p.dec) })), !paint); };
        scene = [next, dpr, room.target.value, room.lines.value, room.ring.value].join();
        quiet = scene === was ? quiet + 1 : 0;
        if (quiet < 12 || steady) { layers = null; compose(g, g, l => shine(g, l, ms, steady)); }
        else {
          if (!layers) { layers = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const l = c.getContext('2d')!; l.scale(dpr, dpr); return l; }); compose(layers[0], layers[1], l => { lights = l; }); }
          g.drawImage(layers[0].canvas, 0, 0, w, h); shine(g, lights, ms, false); g.drawImage(layers[1].canvas, 0, 0, w, h);
        }
        if (!steady) moving = true;
      }
      if (moving) wake(); else last = 0;
    }
    const drag = new Map<number, { x: number; y: number }>(); let travelled = 0, stamp = 0, pinch = 0;
    const xy = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const down = (e: PointerEvent) => { if (room.mode.peek() !== 'sky') return; canvas.setPointerCapture(e.pointerId); drag.set(e.pointerId, xy(e)); vx = vy = 0; flight = null; travelled = 0; pinch = 0; stamp = e.timeStamp; awake = performance.now() + 12000; wake(); };
    const move = (e: PointerEvent) => {
      const was = drag.get(e.pointerId); if (!was) return; const p = xy(e), v = room.view.peek(); drag.set(e.pointerId, p);
      if (drag.size === 2) { const [a, b] = [...drag.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) room.view.value = { ...v, fov: clamp(v.fov * pinch / d, 24, 125) }; pinch = d; travelled = 99; return; }
      const cam = camera(v, w, h, 0, 0), k = 114.6 / cam.s, dx = p.x - was.x, dy = p.y - was.y, daz = -dx * k / Math.max(.3, Math.cos(v.alt * Math.PI / 180)), dalt = dy * k, dt = Math.max(4, e.timeStamp - stamp); stamp = e.timeStamp; travelled += Math.hypot(dx, dy);
      vx = vx * .55 + daz / dt * .45; vy = vy * .55 + dalt / dt * .45; room.view.value = { ...v, az: norm(v.az + daz), alt: clamp(v.alt + dalt, -14, 88) };
    };
    const up = (e: PointerEvent) => {
      if (!drag.delete(e.pointerId)) return; pinch = 0; if (e.timeStamp - stamp > 80 || still) vx = vy = 0;
      if (travelled < 7 && e.type === 'pointerup') { const p = xy(e); let best: Hit | null = null, least = 34; for (const q of hits) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 34 && d + q.w < least) { least = d + q.w; best = q; } } if (best) room.target.value = best.id; }
      awake = performance.now() + 12000; wake();
    };
    const wheel = (e: WheelEvent) => { if (room.mode.peek() !== 'sky' || !(e.ctrlKey || e.metaKey || document.activeElement === canvas)) return; e.preventDefault(); const v = room.view.peek(); room.view.value = { ...v, fov: clamp(v.fov * Math.exp(e.deltaY * .0012), 24, 125) }; };
    const keys = (e: KeyboardEvent) => {
      if (room.mode.peek() !== 'sky') return; const v = room.view.peek(), step = v.fov / 9, m: Record<string, [number, number, number]> = { ArrowLeft: [-step, 0, 1], ArrowRight: [step, 0, 1], ArrowUp: [0, step, 1], ArrowDown: [0, -step, 1], '+': [0, 0, .8], '=': [0, 0, .8], '-': [0, 0, 1.25] };
      const a = m[e.key]; if (!a) return; e.preventDefault(); flight = null; room.view.value = { az: norm(v.az + a[0]), alt: clamp(v.alt + a[1], -14, 88), fov: clamp(v.fov * a[2], 24, 125) };
    };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', keys);
    const seen = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); };
    document.addEventListener('visibilitychange', seen);
    const size = new ResizeObserver(measure); size.observe(stage); size.observe(stage.querySelector('.obs-deck')!);
    const stop = [effect(() => { room.t.value; room.place.value; room.view.value; room.mode.value; room.target.value; room.lines.value; room.ring.value; wake(); }),
      effect(() => { const id = room.fly.value.split('@')[0]; if (!id) return; const v = room.view.peek(), { lat, lon } = room.place.peek(), to = id === 'qibla' ? { az: qibla(lat, lon), alt: Math.min(24, v.fov * .28) } : whereIs(id, instant(room.t.peek(), lat, lon)); vx = vy = 0; const end = { az: to.az, alt: clamp(to.alt, 4, 78) }; if (still) room.view.value = { ...v, ...end }; else flight = { from: v, to: end, at: performance.now() }; wake(); })];
    const lettered = () => { scene = ''; wake(); }; document.fonts?.addEventListener('loadingdone', lettered);
    if (import.meta.env.DEV) (canvas as any).room = room;
    return () => { cancelAnimationFrame(frame); size.disconnect(); stop.forEach(s => s()); document.removeEventListener('visibilitychange', seen); document.fonts?.removeEventListener('loadingdone', lettered); paint?.free(); };
  }, []);
  const v = room.view.value;
  return <><canvas ref={back} class="obs-canvas" aria-hidden="true" />
    <canvas ref={front} class="obs-canvas obs-front" tabIndex={room.mode.value === 'sky' ? 0 : -1} role="application" aria-roledescription="sky view" aria-hidden={room.mode.value !== 'sky'} aria-label={`The sky, facing ${heading(v.az)}, looking ${Math.round(v.alt)} degrees up. Arrow keys look around, plus and minus zoom. Choose a star by name in the panel that follows.`} /></>;
}
