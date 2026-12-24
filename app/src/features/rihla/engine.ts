/* The chart: a painted plate (sea, land, hills, rivers) kept in memory and moved about, with the inked road,
   the seals and the lettering drawn over it. One animation frame at a time, and none when nothing moves. */
import { BOX, LAND, LAKES, RIVERS } from './coast';
import { type LatLon, project, unproject, km, wind } from './geo';
import { type Route, PLACES, legs, place } from './routes';
import { look, star } from './look';

type XY = [number, number];
export type Overlay = { kind: 'wind'; month: number; line: LatLon[] } | { kind: 'measure'; a: LatLon; b: LatLon; km: number; shown: boolean }
  | { kind: 'pin'; at: LatLon | null; truth?: LatLon } | { kind: 'parallel'; lat: number; truth?: number } | null;
type Leg = { mode: string; pts: XY[]; len: number[] };
type Box = [number, number, number, number];

const ABC = '!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}';
function unpack(s: string, closed: boolean): Path2D {
  const path = new Path2D();
  for (const ring of s.split(' ')) {
    let x = 0, y = 0, i = 0, first = true;
    const take = () => { if (ring[i] !== '~') return ABC.indexOf(ring[i++]) - 44; const v = ABC.indexOf(ring[i + 1]) * 89 + ABC.indexOf(ring[i + 2]) - 3960; i += 3; return v; };
    while (i < ring.length) {
      x += take(); y += take();
      const [px, py] = project([BOX.s + y / BOX.q, BOX.w + x / BOX.q]);
      if (first) path.moveTo(px, py); else path.lineTo(px, py);
      first = false;
    }
    if (closed) path.closePath();
  }
  return path;
}
/* Mountain chains, west to east, painted as scalloped ribbons in the manner of al-Idrisi's copyists. */
const HILLS: number[][] = [
  [30.4, -9, 31.4, -6.4, 33, -4.2, 34.4, -1, 35.4, 2, 35.7, 5.6, 35.8, 8], [42.9, -1.6, 42.4, 2.4], [44.2, 7.4, 46, 8.4, 46.9, 11.6, 47.2, 14.4], [45.6, 24.4, 47.6, 24.8, 49, 21],
  [28, 35.4, 25.6, 37.6, 23, 40.2, 20.4, 41.2, 17.8, 43.2, 14.6, 44.2], [36.9, 30.4, 37.2, 34, 38.4, 38.6, 38.2, 42.6], [42.9, 41.6, 42.3, 46.6],
  [36.6, 45.6, 34, 47.4, 31.4, 50.6, 28.8, 53.8, 27.8, 56], [36.6, 49.4, 36, 52.6, 36.8, 55.6], [34.4, 64.4, 34.8, 67.6, 35.9, 70.6, 36.6, 73.6],
  [35.2, 75.4, 32.8, 77.6, 30.2, 80.6, 28.5, 84, 28, 88, 28.2, 92, 28.4, 95.6], [40.2, 71.8, 41.6, 76, 42.4, 80, 43.2, 85], [20.4, 73.7, 17, 73.9, 14, 75, 11, 76.8, 9, 77.2],
  [15, 39.2, 12.4, 38.4, 9, 38.6, 6.6, 37.4], [38, 91, 36.4, 97, 33.6, 102.6], [16, 81.6, 19, 84],
];
const SANDS: [lat: number, lon: number, rx: number, ry: number, n: number][] = [[22.6, -2, 13, 5, 210], [24, 18, 12, 5, 190], [20.4, 49.6, 5, 2.6, 90], [28.4, 41, 2.6, 1.2, 40], [38.9, 83, 6, 1.4, 70], [27, 71, 2, 2, 40], [39.6, 60, 4, 1.4, 40]];
/* Seas and lands as medieval geographers named them in Arabic, with the usual English name. */
const NAMES: [lat: number, lon: number, ar: string, en: string, sea: 0 | 1, from: number, size: number][] = [
  [35.1, 18.6, 'بحر الروم', 'Mediterranean', 1, 0, 1], [13.6, 63, 'بحر فارس والهند', 'Arabian Sea', 1, 0, 1], [19.6, 38.3, 'بحر القلزم', 'Red Sea', 1, 15, .8], [13.4, 88, 'بحر هركند', 'Bay of Bengal', 1, 0, .9],
  [14.4, 113.4, 'بحر الصين', 'China Sea', 1, 0, .9], [43.3, 34, 'بحر بنطس', 'Black Sea', 1, 9, .8], [41.6, 51, 'بحر الخزر', 'Caspian', 1, 9, .8], [36, -20, 'البحر المحيط', 'Encircling Ocean', 1, 0, 1], [27, 51.2, 'خليج فارس', 'the Gulf', 1, 26, .7],
  [23.4, 9, 'الصحراء', 'Sahara', 0, 0, 1], [23, 46.6, 'جزيرة العرب', 'Arabia', 0, 0, .9], [31.6, 55, 'فارس', 'Fars', 0, 10, .8], [22, 79.6, 'الهند', 'India', 0, 0, 1], [33, 110, 'الصين', 'China', 0, 0, 1],
  [39.9, -3.4, 'الأندلس', 'al-Andalus', 0, 10, .8], [32.4, -2, 'المغرب', 'the Maghrib', 0, 10, .8], [39, 34, 'الروم', 'Rum', 0, 10, .8], [35.6, 60.6, 'خراسان', 'Khurasan', 0, 9, .8], [42.2, 66, 'ما وراء النهر', 'Beyond the River', 0, 9, .8],
  [27.4, 29, 'مصر', 'Egypt', 0, 10, .8], [-5, 36, 'بلاد الزنج', 'Swahili coast', 0, 0, .8], [13.6, -9, 'مالي', 'Mali', 0, 0, .9], [49, 42, 'دشت القفجاق', 'Qipchaq steppe', 0, 0, .8], [16.6, 45, 'اليمن', 'Yemen', 0, 14, .7], [33.2, 43.2, 'العراق', 'Iraq', 0, 16, .7],
];
const X0 = -62, X1 = 96, Y0 = -66, Y1 = 38, ROSE: XY = [30, 21], TILE = 88;
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const VARS = ['sea', 'wave', 'shoal', 'land', 'edge', 'coast', 'gold', 'river', 'hill', 'hill2', 'ink', 'sealabel', 'landlabel', 'halo', 'seahalo', 'road', 'roadhalo', 'sand', 'gate'] as const;

export class Engine {
  onPick: (index: number) => void = () => {};
  onPoint: (at: LatLon) => void = () => {};
  onView: () => void = () => {};
  /** Space covered by the panel, so places are centred in what is left. */
  pad = { l: 0, t: 0, r: 0, b: 0 };
  /** Buttons lying over the chart: no lettering under them. */
  keep: [number, number, number, number][] = [];
  spots: { index: number; x: number; y: number }[] = [];
  private g: CanvasRenderingContext2D; private w = 0; private h = 0; private dpr = 1;
  private x = -12; private y = -26; private k = 8; private turn = 0;
  private land: Path2D; private lakes: Path2D; private rivers: Path2D;
  private plate = document.createElement('canvas'); private at = { x: 0, y: 0, k: 0, turn: 0, mx: 0, my: 0 }; private stale = true; private settle = 0; private water?: { key: string; fill: CanvasPattern };
  private c = {} as Record<typeof VARS[number], string>; private fonts = { d: '', a: '' };
  private route: Route | null = null; private legs: Leg[][][] = []; private done = new Set<string>(); private active = 0; private reach = 0; private hide = -1; private head = 1;
  private over: Overlay = null; private frame = 0; private dirty = false; private anims = new Map<string, { t0: number; ms: number; f: (t: number) => void; end?: () => void }>();
  private fingers = new Map<number, XY>(); private drag: { x: number; y: number; moved: number; gap: number } | null = null;
  private sticky = new Map<string, number>(); private widths = new Map<string, number>();
  private off: (() => void)[] = []; private still: MediaQueryList;

  constructor(private canvas: HTMLCanvasElement, private south: boolean) {
    this.g = canvas.getContext('2d')!; this.turn = south ? 1 : 0;
    this.land = unpack(LAND, true); this.lakes = unpack(LAKES, true); this.rivers = unpack(RIVERS, false);
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    const size = new ResizeObserver(() => this.resize()); size.observe(canvas);
    const theme = new MutationObserver(() => { this.paint(); this.repaint(); }); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => { canvas.addEventListener(t, f, o); this.off.push(() => canvas.removeEventListener(t, f)); };
    on('pointerdown', e => this.down(e)); on('pointermove', e => this.move(e)); on('pointerup', e => this.up(e)); on('pointercancel', e => { this.fingers.delete(e.pointerId); this.drag = null; });
    on('wheel', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(); this.stop('view'); this.zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * .0022), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    this.off.push(() => size.disconnect(), () => theme.disconnect());
    this.paint(); this.resize();
    document.fonts?.ready.then(() => { this.widths.clear(); this.sticky.clear(); this.draw(); });
  }
  destroy() { this.off.forEach(f => f()); cancelAnimationFrame(this.frame); clearTimeout(this.settle); this.anims.clear(); this.plate.width = 0; }

  /* ---------- state */
  setRoute(route: Route, done: string[], active: number, reach: number) {
    if (route !== this.route) {
      this.route = route; this.sticky.clear(); this.head = 1; this.legs = this.trail(route);
    }
    this.done = new Set(done); this.active = active; this.reach = reach; this.draw();
  }
  private trail(route: Route) { return route.stops.map((_, i) => legs(route, i).map(road => road.map(p => this.ink(p.mode, p.line)))); }
  /** Draw the road into stop `i`; earlier roads are already dry. */
  travel(i: number) {
    this.reach = i; this.active = i;
    const total = Math.max(0, ...this.legs[i].map(r => r.reduce((s, p) => s + p.len[p.len.length - 1], 0)));
    if (!total || this.still.matches) { this.head = 1; this.draw(); return; }
    this.head = 0; this.run('head', clamp(900 + total * 32, 1200, 4200), t => { this.head = t; }, () => { this.head = 1; });
  }
  hidden(i: number) { this.hide = i; this.draw(); }
  overlay(o: Overlay) { this.over = o; this.draw(); }
  setSouth(v: boolean) { if (v === this.south) return; this.south = v; const a = this.turn, b = v ? 1 : 0; this.sticky.clear(); this.run('turn', 1100, t => { this.turn = a + (b - a) * ease(t); }, () => { this.turn = b; this.repaint(); }); }
  fit(points: LatLon[], most = 26, now = false) {
    const p = points.map(project), xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = this.w - this.pad.l - this.pad.r, h = this.h - this.pad.t - this.pad.b, m = Math.min(64, w * .14);
    this.go((x0 + x1) / 2, (y0 + y1) / 2, clamp(Math.min((w - 2 * m) / Math.max(x1 - x0, .1), (h - 1.7 * m) / Math.max(y1 - y0, .1)), this.least(), most), now);
  }
  /** `ahead` is a road that is not drawn yet: the chart can turn to it while its stories load. */
  fitRoute(now = false, ahead?: Route) { const route = ahead ?? this.route; if (route) this.fit([...route.stops.map(s => place(s.at)), ...(ahead ? this.trail(ahead) : this.legs).flat(2).flatMap(l => [l.pts[0], l.pts[l.pts.length >> 1]].map(([x, y]) => unproject(x, y)))], 26, now); }
  fitLeg(i: number) { const s = this.route!.stops[i], pts = this.legs[i].flat().flatMap(l => l.pts.filter((_, n) => n % 6 === 0).map(([x, y]) => unproject(x, y))); this.fit([place(s.at), ...pts], 17); }
  zoom(f: number) { const k = this.k, to = clamp(k * f, this.least(), 90); this.run('view', 260, t => { this.k = k * (to / k) ** ease(t); this.hold(); }); }
  nudge(dx: number, dy: number) { const s = this.turn > .5 ? -1 : 1; this.go(this.x + s * dx * 90 / this.k, this.y + s * dy * 90 / this.k, this.k); }
  centre(): LatLon { return this.un(this.pad.l + (this.w - this.pad.l - this.pad.r) / 2, this.pad.t + (this.h - this.pad.t - this.pad.b) / 2); }
  private go(x: number, y: number, k: number, now = false) {
    if (now || this.still.matches) { this.stop('view'); this.x = x; this.y = y; this.k = k; this.hold(); if (this.x !== this.at.x || this.y !== this.at.y || this.k !== this.at.k) this.stale = true; this.draw(); return; }
    const a = [this.x, this.y, Math.log(this.k)], far = Math.hypot(x - a[0], y - a[1]) * Math.min(this.k, k);
    this.run('view', clamp(500 + far, 600, 1500), t => { const e = ease(t); this.x = a[0] + (x - a[0]) * e; this.y = a[1] + (y - a[1]) * e; this.k = Math.exp(a[2] + (Math.log(k) - a[2]) * e); this.hold(); });
  }
  private least() { return Math.max(2.3, (this.w - this.pad.l - this.pad.r) / 150); }
  /** The Old World lies whole in its ocean, so only the middle of the window has to stay over it. */
  private hold() {
    this.k = clamp(this.k, this.least(), 90); const w = (this.w - this.pad.l - this.pad.r) / 2 / this.k * .8, h = (this.h - this.pad.t - this.pad.b) / 2 / this.k * .8;
    const mid = (v: number, a: number, b: number) => a > b ? (a + b) / 2 : clamp(v, a, b); this.x = mid(this.x, X0 + w, X1 - w); this.y = mid(this.y, Y0 + h, Y1 - h);
  }

  /* ---------- geometry */
  private to(x: number, y: number): XY {
    const a = this.turn * Math.PI, c = Math.cos(a) * this.k, s = Math.sin(a) * this.k, dx = x - this.x, dy = y - this.y;
    return [this.pad.l + (this.w - this.pad.l - this.pad.r) / 2 + dx * c - dy * s, this.pad.t + (this.h - this.pad.t - this.pad.b) / 2 + dx * s + dy * c];
  }
  private ll(p: LatLon): XY { const [x, y] = project(p); return this.to(x, y); }
  private un(sx: number, sy: number): LatLon {
    const a = this.turn * Math.PI, dx = (sx - this.pad.l - (this.w - this.pad.l - this.pad.r) / 2) / this.k, dy = (sy - this.pad.t - (this.h - this.pad.t - this.pad.b) / 2) / this.k;
    return unproject(this.x + dx * Math.cos(a) + dy * Math.sin(a), this.y - dx * Math.sin(a) + dy * Math.cos(a));
  }
  /** A smooth line through the points of a leg, as a hand would draw it. */
  private ink(mode: string, line: LatLon[]): Leg {
    const p = line.map(project), pts: XY[] = [];
    if (mode === 'T') { // a thread sags like a hung cord
      const [a, b] = [p[0], p[p.length - 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d * .2 * 4 * t * (1 - t) * .5]); }
    } else p.forEach((b, i) => {
      if (!i) { pts.push(b); return; }
      const a = p[i - 1], z = p[i - 2] ?? a, c = p[i + 1] ?? b;
      for (let n = 1; n <= 10; n++) {
        const t = n / 10, q = (j: 0 | 1) => { const s = .5, m0 = (b[j] - z[j]) * s, m1 = (c[j] - a[j]) * s; return (2 * t ** 3 - 3 * t * t + 1) * a[j] + (t ** 3 - 2 * t * t + t) * m0 * .7 + (3 * t * t - 2 * t ** 3) * b[j] + (t ** 3 - t * t) * m1 * .7; };
        pts.push([q(0), q(1)]);
      }
    });
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { mode, pts, len };
  }

  /* ---------- pointer */
  private xy(e: PointerEvent): XY { const r = this.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  private down(e: PointerEvent) {
    if (e.button) return;
    this.stop('view'); this.canvas.setPointerCapture(e.pointerId); this.fingers.set(e.pointerId, this.xy(e));
    const f = [...this.fingers.values()], x = f.reduce((s, p) => s + p[0], 0) / f.length, y = f.reduce((s, p) => s + p[1], 0) / f.length;
    this.drag = { x, y, moved: this.drag?.moved ?? 0, gap: f.length > 1 ? Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]) : 0 };
    if (f.length > 1) this.drag.moved = 99;
  }
  private move(e: PointerEvent) {
    const at = this.xy(e);
    if (!this.drag || !this.fingers.has(e.pointerId)) { this.canvas.style.cursor = this.over?.kind === 'pin' ? 'crosshair' : this.near(at) ? 'pointer' : ''; return; }
    this.fingers.set(e.pointerId, at);
    const f = [...this.fingers.values()], x = f.reduce((s, p) => s + p[0], 0) / f.length, y = f.reduce((s, p) => s + p[1], 0) / f.length, d = this.drag;
    d.moved += Math.hypot(x - d.x, y - d.y);
    if (d.moved > 6) { const s = this.turn > .5 ? 1 : -1; this.x += s * (x - d.x) / this.k; this.y += s * (y - d.y) / this.k; this.hold(); }
    if (f.length > 1 && d.gap) { const gap = Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]); this.zoomAt(gap / d.gap, x, y); d.gap = gap; }
    d.x = x; d.y = y; this.draw(); this.later();
  }
  private up(e: PointerEvent) {
    if (!this.fingers.delete(e.pointerId)) return;
    const tap = this.drag && this.drag.moved <= 6 && !this.fingers.size;
    if (this.fingers.size) { const f = [...this.fingers.values()][0]; this.drag = { x: f[0], y: f[1], moved: 99, gap: 0 }; } else this.drag = null;
    if (!tap) return;
    const at = this.xy(e);
    if (this.over?.kind === 'pin' && !this.over.truth) { this.onPoint(this.un(at[0], at[1])); return; }
    const hit = this.near(at); if (hit) this.onPick(hit.index);
  }
  private near([x, y]: XY) { let best = null as null | { index: number }, d = 26; for (const s of this.spots) { const q = Math.hypot(s.x - x, s.y - y) - (s.index === this.active ? 6 : 0); if (q < d) { d = q; best = s; } } return best; }
  private zoomAt(f: number, sx: number, sy: number) {
    const before = project(this.un(sx, sy)); this.k = clamp(this.k * f, this.least(), 90);
    const after = project(this.un(sx, sy)); this.x += before[0] - after[0]; this.y += before[1] - after[1]; this.hold(); this.draw(); this.later();
  }

  /* ---------- time */
  private run(name: string, ms: number, f: (t: number) => void, end?: () => void) {
    if (this.still.matches) { this.anims.delete(name); f(1); end?.(); if (name === 'view') this.repaint(); this.draw(); return; }
    this.anims.set(name, { t0: performance.now(), ms, f, end }); this.draw();
  }
  private stop(name: string) { this.anims.delete(name); }
  private later() { clearTimeout(this.settle); this.settle = window.setTimeout(() => this.repaint(), 140); }
  private repaint() { this.stale = true; this.draw(); }
  draw() { this.dirty = true; if (!this.frame) this.frame = requestAnimationFrame(t => this.tick(t)); }
  private tick(now: number) {
    this.frame = 0; if (!this.dirty && !this.anims.size) return; this.dirty = false;
    for (const [name, a] of [...this.anims]) { const t = clamp((now - a.t0) / a.ms, 0, 1); a.f(t); if (t === 1) { this.anims.delete(name); a.end?.(); if (name === 'view') this.stale = true; } }
    if (this.w) this.render();
    if (this.anims.size) this.draw();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || (w === this.w && h === this.h)) return;
    const first = !this.w; this.w = w; this.h = h; this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
    this.onView(); if (!first) this.hold(); this.repaint();
  }
  private paint() {
    const s = getComputedStyle(this.canvas); for (const v of VARS) this.c[v] = s.getPropertyValue('--ri-' + v).trim() || '#888';
    this.fonts = { d: s.getPropertyValue('--font-display') || 'serif', a: s.getPropertyValue('--font-arabic') || 'serif' };
  }

  /* ---------- the plate */
  private engrave() {
    const pw = Math.ceil(this.w * 1.5), ph = Math.ceil(this.h * 1.5), d = this.dpr, p = this.plate, k = this.k, c = this.c;
    if (p.width !== pw * d || p.height !== ph * d) { p.width = pw * d; p.height = ph * d; }
    const g = p.getContext('2d')!, cx = this.pad.l + (this.w - this.pad.l - this.pad.r) / 2, cy = this.pad.t + (this.h - this.pad.t - this.pad.b) / 2, up = this.turn < .5;
    // The plate is always painted north up; it is turned when it is laid down.
    const ox = (up ? cx : this.w - cx) + (pw - this.w) / 2, oy = (up ? cy : this.h - cy) + (ph - this.h) / 2;
    this.at = { x: this.x, y: this.y, k, turn: this.turn, mx: ox, my: oy };
    const world = () => g.setTransform(d * k, 0, 0, d * k, d * (ox - this.x * k), d * (oy - this.y * k)), page = () => g.setTransform(d, 0, 0, d, 0, 0);
    const X = (x: number) => ox + (x - this.x) * k, Y = (y: number) => oy + (y - this.y) * k;
    page(); g.fillStyle = c.sea; g.fillRect(0, 0, pw, ph);
    const water = this.ripples(g), whole = (v: number) => Math.round(v * d) / d; // on whole pixels, so the tile stays sharp
    water.setTransform(new DOMMatrix([TILE / Math.round(TILE * d), 0, 0, TILE / Math.round(TILE * d), whole(X(0) % TILE), whole(Y(0) % TILE)])); g.fillStyle = water; g.fillRect(0, 0, pw, ph);
    // Rhumb lines from the compass rose.
    g.strokeStyle = c.wave; g.lineWidth = .8; const rx = X(ROSE[0]), ry = Y(ROSE[1]); g.beginPath();
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; g.moveTo(rx + Math.cos(a) * 30, ry + Math.sin(a) * 30); g.lineTo(rx + Math.cos(a) * 4000, ry + Math.sin(a) * 4000); } g.stroke();
    g.lineJoin = 'round'; g.strokeStyle = c.shoal;
    for (const wide of [26, 15, 7]) { world(); g.globalAlpha = .26; g.lineWidth = wide / k; g.stroke(this.land); }
    g.globalAlpha = 1; world(); g.fillStyle = c.land; g.fill(this.land);
    g.save(); g.clip(this.land); g.strokeStyle = c.edge;
    for (const wide of [22, 11]) { g.lineWidth = wide / k; g.globalAlpha = .34; g.stroke(this.land); }
    g.globalAlpha = 1; page(); this.sand(g, X, Y, k); world(); g.restore();
    world(); g.lineCap = 'round'; g.strokeStyle = c.coast; g.lineWidth = 1.3 / k; g.stroke(this.rivers); g.lineWidth = clamp(k * .16, 1.8, 3.4) / k; g.stroke(this.rivers); g.strokeStyle = c.river; g.lineWidth = clamp(k * .1, 1, 2.2) / k; g.stroke(this.rivers);
    g.fillStyle = c.sea; g.fill(this.lakes); g.strokeStyle = c.coast; g.lineWidth = 2.4 / k; g.stroke(this.land); g.lineWidth = 1.4 / k; g.stroke(this.lakes); g.strokeStyle = c.gold; g.lineWidth = .9 / k; g.stroke(this.land);
    page(); this.hills(g, X, Y, k, up); this.lines(g, Y, pw); this.rose(g, rx, ry, clamp(k * 5.2, 36, 92));
    this.stale = false;
  }
  /** Rows of small scallops, the old painters' sign for water, kept as one tile that repeats over the sea. */
  private ripples(g: CanvasRenderingContext2D): CanvasPattern {
    const key = this.c.wave + this.dpr; if (this.water?.key === key) return this.water.fill;
    const tile = document.createElement('canvas'), t = tile.getContext('2d')!, sx = 22, sy = 11;
    tile.width = tile.height = Math.round(TILE * this.dpr); t.scale(tile.width / TILE, tile.width / TILE); t.strokeStyle = this.c.wave; t.lineWidth = 1; t.beginPath();
    for (let r = -1; r * sy < TILE + sy; r++) for (let x = r & 1 ? -sx : -sx / 2, y = r * sy; x < TILE; x += sx) { t.moveTo(x, y); t.quadraticCurveTo(x + sx / 4, y - 4.6, x + sx / 2, y); t.quadraticCurveTo(x + sx * .75, y + 2.6, x + sx, y); }
    t.stroke(); this.water = { key, fill: g.createPattern(tile, 'repeat')! }; return this.water.fill;
  }
  private sand(g: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, k: number) {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r = clamp(k * .07, .7, 1.5);
    g.fillStyle = this.c.sand;
    for (const [lat, lon, w, h, n] of SANDS) { const [cx, cy] = project([lat, lon]); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()), x = X(cx + Math.cos(a) * q * w), y = Y(cy + Math.sin(a) * q * h); for (const [dx, dy] of [[0, 0], [3.4, .8], [1.6, -2.6]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, r, 0, 7); g.fill(); } } }
  }
  private hills(g: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, k: number, up: boolean) {
    const s = clamp(k * .66, 6.5, 17), rows = k > 7 ? 2 : 1;
    HILLS.forEach((chain, n) => {
      const pts = this.ink('L', Array.from({ length: chain.length / 2 }, (_, i) => [chain[i * 2], chain[i * 2 + 1]] as LatLon)), total = pts.len[pts.len.length - 1] * k, count = Math.max(2, Math.round(total / (s * 1.05)));
      for (let row = 0; row < rows; row++) for (let i = 0; i <= count - row; i++) {
        const [x, y] = this.along(pts, (i + row * .5) / count), px = 0, py = row ? s * .55 : -s * .2;
        g.save(); g.translate(X(x), Y(y)); if (!up) g.rotate(Math.PI); g.beginPath(); g.moveTo(px - s * .72, py + s * .34); g.bezierCurveTo(px - s * .66, py - s * .5, px - s * .22, py - s * .62, px, py - s * .98); g.bezierCurveTo(px + s * .22, py - s * .62, px + s * .66, py - s * .5, px + s * .72, py + s * .34); g.closePath();
        g.fillStyle = (i + row + n) % 2 ? this.c.hill : this.c.hill2; g.fill(); g.strokeStyle = this.c.coast; g.lineWidth = .9; g.stroke();
        g.beginPath(); g.moveTo(px - s * .34, py + s * .1); g.quadraticCurveTo(px - s * .22, py - s * .34, px, py - s * .5); g.quadraticCurveTo(px + s * .22, py - s * .34, px + s * .34, py + s * .1); g.strokeStyle = this.c.gold; g.lineWidth = .8; g.stroke(); g.restore();
      }
    });
  }
  private lines(g: CanvasRenderingContext2D, Y: (y: number) => number, w: number) {
    g.strokeStyle = this.c.gold; g.lineWidth = .7;
    for (const lat of [-20, -10, 10, 20, 30, 40, 50]) { g.globalAlpha = .28; g.beginPath(); g.moveTo(0, Y(-lat)); g.lineTo(w, Y(-lat)); g.stroke(); }
    g.globalAlpha = .7; for (const dy of [-1.5, 1.5]) { g.beginPath(); g.moveTo(0, Y(0) + dy); g.lineTo(w, Y(0) + dy); g.stroke(); }
    g.globalAlpha = 1;
  }
  private rose(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
    const c = this.c; g.save(); g.translate(x, y);
    g.fillStyle = c.sea; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = c.gold; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.arc(0, 0, r * .92, 0, 7); g.stroke();
    for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * Math.PI / 16); g.beginPath(); g.moveTo(0, -r * .92); g.lineTo(0, -r * .84); g.stroke(); g.restore(); }
    for (const [n, len, wide, col] of [[16, .6, .07, c.wave], [8, .7, .11, c.gold], [4, .84, .15, c.sealabel]] as [number, number, number, string][]) for (let i = 0; i < n; i++) {
      g.save(); g.rotate(i * Math.PI * 2 / n); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -r * len); g.lineTo(s * r * wide, -r * wide * 1.4); g.lineTo(0, 0); g.closePath(); g.fillStyle = s < 0 ? col : c.sea; g.fill(); g.strokeStyle = c.gold; g.lineWidth = .8; g.stroke(); } g.restore();
    }
    g.save(); g.scale(r * .16, r * .16); g.fillStyle = c.gold; g.fill(star(8)); g.restore(); g.restore();
  }
  private along(l: Leg, t: number): XY {
    const at = clamp(t, 0, 1) * l.len[l.len.length - 1]; let i = 1; while (i < l.len.length - 1 && l.len[i] < at) i++;
    const f = (at - l.len[i - 1]) / Math.max(1e-6, l.len[i] - l.len[i - 1]); return [l.pts[i - 1][0] + (l.pts[i][0] - l.pts[i - 1][0]) * f, l.pts[i - 1][1] + (l.pts[i][1] - l.pts[i - 1][1]) * f];
  }

  /* ---------- each frame */
  private render() {
    const g = this.g, a = this.at, d = this.dpr, moving = this.anims.has('view') || this.anims.has('turn') || !!this.drag;
    const slip = Math.max(Math.abs(this.x - a.x) * this.k / (this.w * .24), Math.abs(this.y - a.y) * this.k / (this.h * .24)), grown = a.k ? this.k / a.k : 9;
    if ((this.stale && !moving) || slip > 1 || grown > 1.7 || grown < .78 || !a.k) this.engrave();
    const now = this.at, s = this.k / now.k, [ox, oy] = this.to(now.x, now.y), t = this.turn * Math.PI;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = this.c.sea; g.fillRect(0, 0, this.w, this.h);
    g.save(); g.translate(ox, oy); g.rotate(t); g.scale(s, s); g.drawImage(this.plate, -now.mx, -now.my, this.plate.width / d, this.plate.height / d); g.restore();
    this.roads(g); this.above(g); this.lettering(g); this.frameWork(g);
  }
  private trace(l: Leg, from: number, to: number) {
    const g = this.g, total = l.len[l.len.length - 1]; g.beginPath(); g.moveTo(...this.to(...this.along(l, from)));
    for (let i = 0; i < l.pts.length; i++) if (l.len[i] > from * total && l.len[i] < to * total) g.lineTo(...this.to(...l.pts[i])); g.lineTo(...this.to(...this.along(l, to)));
  }
  private roads(g: CanvasRenderingContext2D) {
    const c = this.c; g.lineJoin = g.lineCap = 'round';
    this.legs.forEach((roads, i) => {
      if (i > this.reach + 1 || i === this.hide) return;
      const ghost = i > this.reach, live = i === this.reach && this.head < 1;
      if (ghost && (this.hide === this.active || this.over)) return;
      for (const road of roads) {
        const total = road.reduce((s, p) => s + p.len[p.len.length - 1], 0), upto = live ? this.head * total : total; let run = 0;
        for (const l of road) {
          const n = l.len[l.len.length - 1], part = clamp((upto - run) / n, 0, 1); run += n; if (!part) continue;
          this.trace(l, 0, part); g.setLineDash([]);
          if (ghost) { g.setLineDash([.1, 9]); g.strokeStyle = c.road; g.globalAlpha = .5; g.lineWidth = 2.4; g.stroke(); g.globalAlpha = 1; g.setLineDash([]); continue; }
          const old = i < this.active ? .74 : 1, wide = l.mode === 'T' ? 1.6 : i === this.active ? 3.2 : 2.5;
          g.globalAlpha = old; g.strokeStyle = c.roadhalo; g.lineWidth = wide + 3; g.stroke(); if (l.mode === 'S') g.setLineDash([.1, wide * 2.3]); else if (l.mode === 'T') g.setLineDash([7, 5]);
          g.strokeStyle = c.road; g.lineWidth = l.mode === 'S' ? wide + .7 : wide; g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        }
        if (live) { let left = upto; for (const l of road) { const n = l.len[l.len.length - 1]; if (left <= n) { const [x, y] = this.to(...this.along(l, left / n)); this.star(x, y, 8, 8, c.gold, c.road); break; } left -= n; } }
      }
    });
  }
  private star(x: number, y: number, r: number, points: number, fill: string, line: string) { const g = this.g; g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = fill; g.fill(star(points)); g.lineWidth = 1.5 / r; g.strokeStyle = line; g.stroke(star(points)); g.restore(); }
  private seal(i: number, x: number, y: number, r: number) {
    const g = this.g, c = this.c, id = this.route!.stops[i].id, l = look(id);
    if (this.done.has(id)) {
      this.star(x, y, r + 2.2, l.points, c.roadhalo, c.coast); this.star(x, y, r, l.points, l.colour.starFill, l.colour.ground); this.star(x, y, r * .5, 8, l.colour.secondaryFill, l.colour.ground);
      return;
    }
    // An open arch: a gate the traveller has come to, or can see ahead.
    const near = i <= this.reach, w = r * .72, h = r * 1.02; g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-w, h); g.lineTo(-w, -h * .1); g.bezierCurveTo(-w, -h * .7, -w * .3, -h * .8, 0, -h * 1.12); g.bezierCurveTo(w * .3, -h * .8, w, -h * .7, w, -h * .1); g.lineTo(w, h); g.closePath();
    g.fillStyle = near ? c.road : c.land; g.fill(); g.lineWidth = 3.6; g.strokeStyle = c.roadhalo; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = near ? c.gold : c.gate; g.stroke();
    g.beginPath(); g.moveTo(-w * .42, h); g.lineTo(-w * .42, h * .18); g.quadraticCurveTo(-w * .36, -h * .24, 0, -h * .4); g.quadraticCurveTo(w * .36, -h * .24, w * .42, h * .18); g.lineTo(w * .42, h); g.fillStyle = near ? c.gold : c.gate; g.globalAlpha = near ? 1 : .45; g.fill(); g.restore();
  }
  /* What a question lays over the chart. */
  private above(g: CanvasRenderingContext2D) {
    const o = this.over, c = this.c; if (!o) return;
    if (o.kind === 'wind') {
      g.setLineDash([.1, 9]); g.strokeStyle = c.sealabel; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); o.line.forEach((p, i) => { const q = this.ll(p); if (i) g.lineTo(...q); else g.moveTo(...q); }); g.stroke(); g.setLineDash([]);
      const step = Math.max(3.4, 46 / this.k);
      for (let y = Math.ceil(Y0 / step) * step; y < Y1; y += step) for (let x = Math.ceil(X0 / step) * step; x < X1; x += step) {
        const at = unproject(x, y), [sx, sy] = this.to(x, y); if (sx < -20 || sy < -20 || sx > this.w + 20 || sy > this.h + 20) continue;
        const w = wind(o.month, at); if (!w || this.ashore(x, y)) continue;
        g.save(); g.translate(sx, sy); g.rotate((w.from + 180) * Math.PI / 180 + this.turn * Math.PI); const l = 7 + w.force * 4.5; g.strokeStyle = w.force === 3 ? c.gold : c.sealabel; g.fillStyle = g.strokeStyle; g.lineWidth = w.force ? 1 + w.force * .55 : 1.2;
        if (!w.force) { g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.stroke(); } else { g.beginPath(); g.moveTo(0, l); g.quadraticCurveTo(3, 0, 0, -l + 5); g.stroke(); g.beginPath(); g.moveTo(0, -l - 2); g.lineTo(4.2, -l + 7); g.lineTo(-4.2, -l + 7); g.fill(); if (w.force === 3) for (const q of [0, 5]) { g.beginPath(); g.moveTo(0, l - q); g.lineTo(6, l - q + 3); g.stroke(); } }
        g.restore();
      }
    } else if (o.kind === 'measure') {
      const a = this.ll(o.a), b = this.ll(o.b), true_ = km(o.a, o.b), px = Math.hypot(a[0] - b[0], a[1] - b[1]), ux = (b[0] - a[0]) / px, uy = (b[1] - a[1]) / px;
      g.setLineDash([2, 6]); g.strokeStyle = c.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]);
      for (const p of [a, b]) { g.beginPath(); g.arc(p[0], p[1], 11, 0, 7); g.strokeStyle = c.roadhalo; g.lineWidth = 5; g.stroke(); g.strokeStyle = c.road; g.lineWidth = 2; g.stroke(); }
      const open = px * o.km / true_, y = this.h - this.pad.b - 58, x = this.pad.l + 26;
      if (o.shown) this.divide(a[0], a[1], a[0] + ux * open, a[1] + uy * open); else this.divide(x, y, x + open, y);
    } else if (o.kind === 'parallel') {
      const draw = (lat: number, col: string, dash: number[]) => { const p = this.ll([lat, 52]); g.setLineDash(dash); g.beginPath(); g.moveTo(0, p[1]); g.lineTo(this.w, p[1]); g.strokeStyle = c.roadhalo; g.lineWidth = 5; g.stroke(); g.strokeStyle = col; g.lineWidth = 2.2; g.stroke(); g.setLineDash([]); };
      draw(o.lat, c.road, [8, 6]); if (o.truth !== undefined) draw(o.truth, c.gold, []);
    } else {
      if (o.truth && o.at) { g.setLineDash([3, 6]); g.strokeStyle = c.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...this.ll(o.at)); g.lineTo(...this.ll(o.truth)); g.stroke(); g.setLineDash([]); }
      if (o.at) { const [x, y] = this.ll(o.at); g.save(); g.translate(x, y); for (const [col, w] of [[c.roadhalo, 6], [c.road, 2.4]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.moveTo(-19, 0); g.lineTo(-5, 0); g.moveTo(5, 0); g.lineTo(19, 0); g.moveTo(0, -19); g.lineTo(0, -5); g.moveTo(0, 5); g.lineTo(0, 19); g.stroke(); } g.restore(); }
    }
  }
  /** Brass dividers opened between two points. */
  private divide(x0: number, y0: number, x1: number, y1: number) {
    const g = this.g, c = this.c, d = Math.max(Math.hypot(x1 - x0, y1 - y0), 1), nx = (y1 - y0) / d, ny = -(x1 - x0) / d, up = ny > 0 ? -1 : 1, leg = Math.max(34, Math.min(60, d * .5)), hx = (x0 + x1) / 2 + nx * up * leg, hy = (y0 + y1) / 2 + ny * up * leg;
    for (const [col, w] of [[c.roadhalo, 7], [c.coast, 4.4], [c.gold, 2.6]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (hx - x0) * .4 + nx * up * 10, y0 + (hy - y0) * .4 + ny * up * 10, hx, hy); g.quadraticCurveTo(x1 + (hx - x1) * .4 + nx * up * 10, y1 + (hy - y1) * .4 + ny * up * 10, x1, y1); g.stroke(); }
    this.star(hx, hy, 8, 8, c.gold, c.coast);
  }
  private ashore(x: number, y: number) { const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const r = g.isPointInPath(this.land, x, y); g.restore(); return r; }

  /* ---------- lettering: the busiest place first; a name with no free side is left out until you come closer. */
  private lettering(g: CanvasRenderingContext2D) {
    if (!this.route) return;
    const c = this.c, W = this.w - this.pad.r, H = this.h - this.pad.b, taken: Box[] = [], stops = this.route.stops, seen = new Set<string>();
    const hits = (b: Box) => b[0] < this.pad.l + 8 || b[1] < this.pad.t + 10 || b[2] > W - 8 || b[3] > H - 10 || taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
    const measure = (font: string, text: string) => { const key = font + text; let v = this.widths.get(key); if (v === undefined) { g.font = font; v = g.measureText(text).width; this.widths.set(key, v); } return v; };
    this.spots = [];
    const order = stops.map((_, i) => i).filter(i => i !== this.hide).sort((a, b) => this.rank(a) - this.rank(b)), r = clamp(this.k * .72, 8.5, 13), roads: Box[] = [];
    for (const i of order) { const [x, y] = this.ll(place(stops[i].at)); this.spots.push({ index: i, x, y }); const s = i === this.active ? r + 4 : r + 1; roads.push([x - s, y - s, x + s, y + s]); }
    if (this.over?.kind === 'measure' && !this.over.shown) taken.push([this.pad.l, H - 130, this.pad.l + 60, H]);
    taken.push([this.pad.l, H - 40, this.pad.l + 262, H], ...this.keep, ...roads);
    g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    for (const i of [...order].reverse()) { const p = this.spots.find(s => s.index === i)!; if (i === this.active) { g.beginPath(); g.arc(p.x, p.y, r + 7, 0, 7); g.strokeStyle = c.roadhalo; g.lineWidth = 5; g.stroke(); g.strokeStyle = c.gold; g.lineWidth = 2; g.stroke(); } this.seal(i, p.x, p.y, i === this.active ? r + 2 : r); }
    const extra = this.over?.kind === 'measure' ? [this.over.a, this.over.b] : [];
    const words: { key: string; x: number; y: number; en: string; ar: string; size: number; gap: number; must: boolean }[] = order.map(i => { const s = stops[i], p = PLACES[s.at], q = this.spots.find(o => o.index === i)!; return { key: s.at, x: q.x, y: q.y, en: p[2], ar: p[3], size: i === this.active ? 18 : 15, gap: (i === this.active ? r + 10 : r + 3), must: i === this.active }; });
    for (const at of extra) { const id = Object.keys(PLACES).find(k => PLACES[k][0] === at[0] && PLACES[k][1] === at[1]); if (id) { const [x, y] = this.ll(at); const old = words.findIndex(w => w.key === id); if (old >= 0) words.splice(old, 1); words.unshift({ key: id, x, y, en: PLACES[id][2], ar: PLACES[id][3], size: 17, gap: 15, must: true }); } }
    for (const w of words) {
      if (seen.has(w.key) || w.x < -10 || w.y < -10 || w.x > W + 10 || w.y > H + 10) continue; seen.add(w.key);
      const f1 = `600 ${w.size}px ${this.fonts.d}`, f2 = `${w.size - 1}px ${this.fonts.a}`, tw = Math.max(measure(f1, w.en), measure(f2, w.ar)), th = w.size * 2.34, q = w.gap;
      const spots: XY[] = [[q, -th / 2], [-q - tw, -th / 2], [-tw / 2, -q - th], [-tw / 2, q - 2], [q * .8, -q * .6 - th], [q * .8, q * .5], [-q * .8 - tw, -q * .6 - th], [-q * .8 - tw, q * .5]];
      const last = this.sticky.get(w.key), tries = last === undefined ? [0, 1, 2, 3, 4, 5, 6, 7] : [last, 0, 1, 2, 3, 4, 5, 6, 7];
      for (const n of tries) {
        const [dx, dy] = spots[n], b: Box = [w.x + dx - 2, w.y + dy, w.x + dx + tw + 2, w.y + dy + th];
        if (hits(b)) continue;
        taken.push(b); this.sticky.set(w.key, n);
        const left = n === 1 || n > 5, mid = n === 2 || n === 3; g.textAlign = mid ? 'center' : left ? 'right' : 'left'; const tx = mid ? (b[0] + b[2]) / 2 : left ? b[2] - 2 : b[0] + 2;
        this.write(w.en, f1, tx, b[1] + w.size * .98, c.ink, c.halo, 4.5); this.write(w.ar, f2, tx, b[1] + w.size * 2.06, c.ink, c.halo, 4); break;
      }
    }
    g.textAlign = 'center';
    for (const [lat, lon, ar, en, sea, from, size] of NAMES) {
      if (this.k < from) continue; const [x, y] = this.ll([lat, lon]); if (x < 0 || y < 0 || x > W || y > H) continue;
      const s = clamp(this.k * 1.7, 15, 27) * size, f1 = `${s * 1.15}px ${this.fonts.a}`, f2 = `500 ${Math.max(11.5, s * .56)}px ${this.fonts.d}`, tw = Math.max(measure(f1, ar), measure(f2, en)), h = s * 2.05;
      for (const [dx, dy] of [[0, 0], [0, -s * 1.8], [0, s * 1.8], [-tw * .55, 0], [tw * .55, 0]]) {
        const b: Box = [x + dx - tw / 2 - 6, y + dy - h / 2, x + dx + tw / 2 + 6, y + dy + h / 2]; if (hits(b)) continue; taken.push(b);
        const col = sea ? c.sealabel : c.landlabel, halo = sea ? c.seahalo : c.halo; g.globalAlpha = .92; this.write(ar, f1, x + dx, b[1] + s * .98, col, halo, 3); this.write(en, f2, x + dx, b[1] + s * 1.86, col, halo, 3); g.globalAlpha = 1; break;
      }
    }
    this.boxes = taken.slice(1 + this.keep.length + roads.length);
  }
  /** The label rectangles of the last frame, kept for tests. */
  boxes: Box[] = [];
  private rank(i: number) { return i === this.active ? 0 : i === this.reach + 1 ? 1 : i <= this.reach ? 2 : 3; }
  private write(text: string, font: string, x: number, y: number, col: string, halo: string, wide: number) { const g = this.g; g.font = font; g.strokeStyle = halo; g.lineWidth = wide; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); }
  /* Latitudes down the edge and a scale at the foot. */
  private frameWork(g: CanvasRenderingContext2D) {
    const c = this.c, x = this.pad.l + 24, y = this.h - this.pad.b - 16, here = this.centre(), one = (() => { const a = this.ll(here), b = this.ll([here[0], here[1] + 1]); return Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(1, km(here, [here[0], here[1] + 1])); })();
    const o = this.over, unit = o?.kind === 'measure' ? (() => { const a = this.ll(o.a), b = this.ll(o.b); return Math.hypot(a[0] - b[0], a[1] - b[1]) / km(o.a, o.b); })() : one;
    const step = [100, 200, 500, 1000, 2000].find(s => s * unit > (o?.kind === 'measure' ? 66 : 54)) ?? 2000, w = step * unit;
    for (let i = 0; i < 2; i++) { g.fillStyle = i ? c.roadhalo : c.ink; g.fillRect(x + i * w / 2, y - 5, w / 2, 5); } g.strokeStyle = c.ink; g.lineWidth = 1.2; g.strokeRect(x, y - 5, w, 5);
    g.textAlign = 'left'; this.write(`${step.toLocaleString('en')} km`, `600 12.5px ${this.fonts.d}`, x + w + 8, y + 1, c.ink, c.halo, 4);
    g.textAlign = this.turn > .5 ? 'right' : 'left'; const lx = this.turn > .5 ? this.w - this.pad.r - 6 : this.pad.l + 6;
    for (const lat of [0, 10, 20, 30, 40, 50]) { const p = this.ll([lat, 52])[1]; if (p < this.pad.t + 16 || p > y - 28) continue; const wide = lat ? 22 : 62, from = this.turn > .5 ? lx - wide : lx - 4, to = from + wide + 4; if (this.boxes.some(b => b[0] < to && b[2] > from && b[1] < p + 2 && b[3] > p - 14) || this.spots.some(q => q.x > from - 14 && q.x < to + 14 && Math.abs(q.y - p + 6) < 20)) continue; this.write(lat ? lat + '°' : '0° equator', `500 11.5px ${this.fonts.d}`, lx, p - 3, c.landlabel, c.halo, 3.4); }
  }
}
