// Two-dimensional geometrical optics: exact Snell refraction, total internal reflection and
// Sellmeier dispersion. No Fresnel splitting, absorption or diffraction is modelled.
export type ElementType = 'point' | 'beam' | 'pinhole' | 'mirror' | 'concave' | 'convex' | 'glass' | 'prism' | 'converging' | 'diverging' | 'screen';
export type OpticalElement = { id: string; type: ElementType; x: number; y: number; angle: number; size: number };
export type Subject = 'star' | 'arch';
export type EventKind = 'reflect' | 'refract' | 'tir' | 'pass';
export type RayEvent = { elementId: string; kind: EventKind; incomingAngle: number; outgoingAngle: number; x: number; y: number; nx: number; ny: number; n1: number; n2: number; wavelength: number };
export type Hit = { screenId: string; lampId: string; position: number; sourceY: number; source: number; wavelength: number; via: string[] };
export type RayPath = { wavelength: number; chief: boolean; points: number[] };
export type ImageReading = { lampId: string; sources: number; magnification: number; centre: number; blur: number; objectSize: number; route: string[]; count: number };
export type ColourReading = { wavelength: number; count: number; mean: number };
export type ScreenReading = { id: string; count: number; mean: number; spread: number; image: ImageReading | null; colours: ColourReading[] };
export type TraceResult = { paths: RayPath[]; hits: Hit[]; events: RayEvent[]; screens: Record<string, ScreenReading> };
type Role = 'mirror' | 'glass' | 'absorb' | 'screen' | 'pass';
export type Surface = { elementId: string; role: Role; glass: GlassName | null; sign: number } & ({ kind: 'seg'; ax: number; ay: number; bx: number; by: number } | { kind: 'arc'; cx: number; cy: number; r: number; a0: number; a1: number; mx: number; my: number; lim: number });

export const BENCH = { width: 900, height: 520 };
/** Fraunhofer F, d and C lines in nanometres: blue, yellow and red samples of white light. */
export const WAVELENGTHS = [486.1, 587.6, 656.3];
export const WHITE = 0;
/** SCHOTT Sellmeier coefficients (C in square micrometres). */
export const GLASSES = {
  'N-BK7': { label: 'SCHOTT N-BK7 crown glass', B: [1.03961212, 0.231792344, 1.01046945], C: [0.00600069867, 0.0200179144, 103.560653] },
  'N-SF11': { label: 'SCHOTT N-SF11 dense flint glass', B: [1.73759695, 0.313747346, 1.89878101], C: [0.013188707, 0.0623068142, 155.23629] },
};
export type GlassName = keyof typeof GLASSES;
const GLASS_OF: Partial<Record<ElementType, GlassName>> = { glass: 'N-BK7', converging: 'N-BK7', diverging: 'N-BK7', prism: 'N-SF11' };
export const MIRROR_RADIUS = 240;
const LENS_RADIUS = 160;
export const BLOCK_WIDTH = 110;
const PINHOLE_GAP = 8;
const POINT_SOURCES = 5, POINT_RAYS = 121, POINT_SPREAD = 32 * Math.PI / 180, BEAM_RAYS = 41, MAX_EVENTS = 40, EPS = 1e-3;
const DEG = 180 / Math.PI;

export function refractiveIndex(glass: GlassName, nm: number): number {
  const g = GLASSES[glass], l2 = (nm / 1000) ** 2;
  let s = 1;
  for (let i = 0; i < 3; i++) s += g.B[i] * l2 / (l2 - g.C[i]);
  return Math.sqrt(s);
}
/** Every ray is one of three wavelengths, so each glass needs its index worked out only three times. */
const INDEX = Object.fromEntries(Object.keys(GLASSES).map(g => [g, new Map(WAVELENGTHS.map(w => [w, refractiveIndex(g as GlassName, w)]))]));
/** Vector Snell's law. d is the unit direction, n the unit normal on either side. */
export function refract(dx: number, dy: number, nx: number, ny: number, n1: number, n2: number): { dx: number; dy: number; tir: boolean } {
  let c = dx * nx + dy * ny;
  if (c > 0) { nx = -nx; ny = -ny; c = -c; }
  const cosi = -c, eta = n1 / n2, k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return { dx: dx + 2 * cosi * nx, dy: dy + 2 * cosi * ny, tir: true };
  const f = eta * cosi - Math.sqrt(k);
  const ox = eta * dx + f * nx, oy = eta * dy + f * ny, len = Math.hypot(ox, oy);
  return { dx: ox / len, dy: oy / len, tir: false };
}
export function reflect(dx: number, dy: number, nx: number, ny: number) { const c = dx * nx + dy * ny; return { dx: dx - 2 * c * nx, dy: dy - 2 * c * ny }; }

const defaults: Record<ElementType, number> = { point: 80, beam: 60, pinhole: 220, mirror: 140, concave: 160, convex: 140, glass: 140, prism: 150, converging: 100, diverging: 100, screen: 200 };
export function createElement(type: ElementType, id: string, x: number, y: number, angle = 0, size = defaults[type]): OpticalElement { return { id, type, x, y, angle, size }; }

export function lensShape(type: 'converging' | 'diverging', size: number) {
  const R = LENS_RADIUS, a = Math.min(size / 2, R * .75), sag = R - Math.sqrt(R * R - a * a), beta = Math.asin(a / R);
  return type === 'converging' ? { R, a, sag, beta, centre: 4 + 2 * sag, edge: 4 } : { R, a, sag, beta, centre: 6, edge: 6 + 2 * sag };
}
export function prismVertices(size: number): [number, number][] { const s = size, h = s / Math.sqrt(3); return [[0, -h], [s / 2, h / 2], [-s / 2, h / 2]]; }

/** Surfaces in world coordinates, in drawing order. Closed glass outlines are contiguous. */
export function surfaces(e: OpticalElement): Surface[] {
  const t = e.angle / DEG, cs = Math.cos(t), sn = Math.sin(t), h = e.size / 2, out: Surface[] = [], glass = GLASS_OF[e.type] ?? null;
  const wx = (lx: number, ly: number) => e.x + lx * cs - ly * sn, wy = (lx: number, ly: number) => e.y + lx * sn + ly * cs;
  const seg = (role: Role, ax: number, ay: number, bx: number, by: number) => {
    // Outward normal sign: the left normal (-dy, dx) is flipped to point away from the element centre.
    const mx = (ax + bx) / 2, my = (ay + by) / 2, side = -(by - ay) * mx + (bx - ax) * my;
    out.push({ elementId: e.id, role, glass, sign: side >= 0 ? 1 : -1, kind: 'seg', ax: wx(ax, ay), ay: wy(ax, ay), bx: wx(bx, by), by: wy(bx, by) });
  };
  const arc = (role: Role, lcx: number, lcy: number, r: number, from: number, to: number, sign: number) => {
    // A ray meets the arc where its direction from the centre is within half the arc of its middle.
    const a0 = from + t, a1 = to + t, mid = (a0 + a1) / 2;
    out.push({ elementId: e.id, role, glass, sign, kind: 'arc', cx: wx(lcx, lcy), cy: wy(lcx, lcy), r, a0, a1, mx: Math.cos(mid), my: Math.sin(mid), lim: Math.cos(Math.abs(a1 - a0) / 2) - 1e-9 });
  };
  const poly = (v: [number, number][]) => v.forEach((p, i) => { const q = v[(i + 1) % v.length]; seg('glass', p[0], p[1], q[0], q[1]); });
  switch (e.type) {
    case 'mirror': seg('mirror', 0, -h, 0, h); break;
    case 'screen': seg('screen', 0, -h, 0, h); break;
    case 'pinhole': { const g = PINHOLE_GAP / 2; seg('absorb', 0, -h, 0, -g); seg('pass', 0, -g, 0, g); seg('absorb', 0, g, 0, h); break; }
    case 'concave': case 'convex': {
      const R = MIRROR_RADIUS, al = Math.asin(Math.min(.9, h / R));
      if (e.type === 'concave') arc('mirror', -R, 0, R, -al, al, 1); else arc('mirror', R, 0, R, Math.PI - al, Math.PI + al, 1);
      break;
    }
    case 'glass': { const w = BLOCK_WIDTH / 2; poly([[-w, -h], [w, -h], [w, h], [-w, h]]); break; }
    case 'prism': poly(prismVertices(e.size)); break;
    case 'converging': {
      const L = lensShape('converging', e.size), c = L.centre / 2, g = L.edge / 2;
      arc('glass', -c + L.R, 0, L.R, Math.PI + L.beta, Math.PI - L.beta, 1); seg('glass', -g, L.a, g, L.a);
      arc('glass', c - L.R, 0, L.R, L.beta, -L.beta, 1); seg('glass', g, -L.a, -g, -L.a); break;
    }
    case 'diverging': {
      const L = lensShape('diverging', e.size), c = L.centre / 2, g = L.edge / 2;
      arc('glass', -c - L.R, 0, L.R, -L.beta, L.beta, -1); seg('glass', -g, L.a, g, L.a);
      arc('glass', c + L.R, 0, L.R, Math.PI - L.beta, Math.PI + L.beta, -1); seg('glass', g, -L.a, -g, -L.a); break;
    }
  }
  return out;
}

type Ray = { ox: number; oy: number; dx: number; dy: number; w: number; lampId: string; source: number; sy: number; chief: boolean; via: string[]; depth: number; skip: Surface | null };
function intersect(s: Surface, r: Ray): number {
  if (s.kind === 'seg') {
    const ex = s.bx - s.ax, ey = s.by - s.ay, den = r.dx * ey - r.dy * ex;
    if (Math.abs(den) < 1e-12) return Infinity;
    const qx = s.ax - r.ox, qy = s.ay - r.oy, t = (qx * ey - qy * ex) / den, u = (qx * r.dy - qy * r.dx) / den;
    return t > EPS && u >= 0 && u <= 1 ? t : Infinity;
  }
  const fx = r.ox - s.cx, fy = r.oy - s.cy, b = fx * r.dx + fy * r.dy, c = fx * fx + fy * fy - s.r * s.r, disc = b * b - c;
  if (disc < 0) return Infinity;
  const q = Math.sqrt(disc);
  for (const t of [-b - q, -b + q]) {
    if (t <= EPS) continue;
    const px = (fx + t * r.dx) / s.r, py = (fy + t * r.dy) / s.r;
    if (px * s.mx + py * s.my >= s.lim) return t;
  }
  return Infinity;
}
function normalAt(s: Surface, x: number, y: number): [number, number] {
  if (s.kind === 'seg') { const ex = s.bx - s.ax, ey = s.by - s.ay, l = Math.hypot(ex, ey); return [-ey / l * s.sign, ex / l * s.sign]; }
  return [(x - s.cx) / s.r * s.sign, (y - s.cy) / s.r * s.sign];
}
function boxExit(r: Ray): number {
  let t = Infinity;
  if (r.dx > 0) t = Math.min(t, (BENCH.width - r.ox) / r.dx); else if (r.dx < 0) t = Math.min(t, -r.ox / r.dx);
  if (r.dy > 0) t = Math.min(t, (BENCH.height - r.oy) / r.dy); else if (r.dy < 0) t = Math.min(t, -r.oy / r.dy);
  return Math.max(0, t);
}
const angleTo = (dx: number, dy: number, nx: number, ny: number) => Math.acos(Math.min(1, Math.abs(dx * nx + dy * ny))) * DEG;

function emit(e: OpticalElement): Ray[] {
  const t = e.angle / DEG, cs = Math.cos(t), sn = Math.sin(t), h = e.size / 2, rays: Ray[] = [];
  const base = { w: WHITE, lampId: e.id, via: [] as string[], depth: 0, skip: null };
  if (e.type === 'point') {
    for (let s = 0; s < POINT_SOURCES; s++) {
      const sy = -h + 2 * h * s / (POINT_SOURCES - 1), ox = e.x - sy * sn, oy = e.y + sy * cs;
      for (let k = 0; k < POINT_RAYS; k++) {
        const a = t - POINT_SPREAD + 2 * POINT_SPREAD * k / (POINT_RAYS - 1);
        rays.push({ ...base, via: [], ox, oy, dx: Math.cos(a), dy: Math.sin(a), source: s, sy, chief: s === (POINT_SOURCES - 1) / 2 && k === (POINT_RAYS - 1) / 2 });
      }
    }
  } else if (e.type === 'beam') {
    for (let k = 0; k < BEAM_RAYS; k++) {
      const sy = -h + 2 * h * k / (BEAM_RAYS - 1);
      rays.push({ ...base, via: [], ox: e.x - sy * sn, oy: e.y + sy * cs, dx: cs, dy: sn, source: k, sy, chief: k === (BEAM_RAYS - 1) / 2 });
    }
  }
  return rays;
}

export function trace(elements: OpticalElement[]): TraceResult {
  const all = elements.flatMap(surfaces), paths: RayPath[] = [], hits: Hit[] = [], events: RayEvent[] = [];
  const byId = new Map(elements.map(e => [e.id, e]));
  const stack: Ray[] = elements.flatMap(emit).reverse();
  while (stack.length) {
    const r = stack.pop()!;
    const path: RayPath = { wavelength: r.w, chief: r.chief, points: [r.ox, r.oy] };
    paths.push(path);
    for (;;) {
      let best = Infinity, hit: Surface | null = null;
      for (const s of all) { if (s === r.skip) continue; const d = intersect(s, r); if (d < best) { best = d; hit = s; } }
      const exit = boxExit(r);
      if (!hit || best > exit) { path.points.push(r.ox + r.dx * exit, r.oy + r.dy * exit); break; }
      const x = r.ox + r.dx * best, y = r.oy + r.dy * best;
      path.points.push(x, y);
      if (hit.role === 'absorb') break;
      if (hit.role === 'screen') {
        const sc = byId.get(hit.elementId)!, a = sc.angle / DEG;
        hits.push({ screenId: sc.id, lampId: r.lampId, position: -(x - sc.x) * Math.sin(a) + (y - sc.y) * Math.cos(a), sourceY: r.sy, source: r.source, wavelength: r.w, via: r.via });
        break;
      }
      if (++r.depth > MAX_EVENTS) break;
      const [nx, ny] = normalAt(hit, x, y);
      if (hit.role === 'pass') {
        r.via = [...r.via, `pass:${hit.elementId}`]; r.ox = x; r.oy = y; r.skip = hit;
        if (r.chief) events.push({ elementId: hit.elementId, kind: 'pass', incomingAngle: angleTo(r.dx, r.dy, nx, ny), outgoingAngle: angleTo(r.dx, r.dy, nx, ny), x, y, nx, ny, n1: 1, n2: 1, wavelength: r.w });
        continue;
      }
      if (hit.role === 'glass' && r.w === WHITE) {
        // White light separates into its sampled wavelengths at the first glass surface.
        for (let i = WAVELENGTHS.length - 1; i >= 0; i--) stack.push({ ...r, ox: x - r.dx * .01, oy: y - r.dy * .01, w: WAVELENGTHS[i], chief: r.chief && i === 1, skip: null });
        break;
      }
      const inc = angleTo(r.dx, r.dy, nx, ny);
      let kind: EventKind, n1 = 1, n2 = 1, d: { dx: number; dy: number };
      if (hit.role === 'mirror') { d = reflect(r.dx, r.dy, nx, ny); kind = 'reflect'; }
      else {
        const n = INDEX[hit.glass!].get(r.w)!, entering = r.dx * nx + r.dy * ny < 0;
        n1 = entering ? 1 : n; n2 = entering ? n : 1;
        const o = refract(r.dx, r.dy, nx, ny, n1, n2); d = o; kind = o.tir ? 'tir' : 'refract';
      }
      if (r.chief) events.push({ elementId: hit.elementId, kind, incomingAngle: inc, outgoingAngle: angleTo(d.dx, d.dy, nx, ny), x, y, nx, ny, n1, n2, wavelength: r.w });
      r.via = [...r.via, `${kind}:${hit.elementId}`]; r.ox = x; r.oy = y; r.dx = d.dx; r.dy = d.dy; r.skip = hit.kind === 'seg' ? hit : null;
    }
  }
  const screens: Record<string, ScreenReading> = {};
  for (const e of elements) if (e.type === 'screen') screens[e.id] = readScreen(e, hits.filter(h => h.screenId === e.id), byId);
  return { paths, hits, events, screens };
}

const add = <K,>(groups: Map<K, Hit[]>, key: K, h: Hit) => { const g = groups.get(key); if (g) g.push(h); else groups.set(key, [h]); };
const rms = (v: number[], m: number) => Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, v.length));
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / Math.max(1, v.length);
function readScreen(screen: OpticalElement, hits: Hit[], byId: Map<string, OpticalElement>): ScreenReading {
  const pos = hits.map(h => h.position), m = mean(pos);
  const colours = [WHITE, ...WAVELENGTHS].map(w => { const p = hits.filter(h => h.wavelength === w).map(h => h.position); return { wavelength: w, count: p.length, mean: mean(p) }; }).filter(c => c.count);
  let image: ImageReading | null = null;
  // An image is formed by light from one lamp that took one route (for example, through the lens).
  // Stray light that bypasses the optics is reported separately, not mixed into the image.
  const routes = new Map<string, Hit[]>();
  for (const h of hits) if (byId.get(h.lampId)?.type === 'point') add(routes, `${h.lampId}|${h.via.join(',')}`, h);
  const ranked = [...routes.values()].sort((a, b) => (b[0].via.length ? 1 : 0) - (a[0].via.length ? 1 : 0) || b.length - a.length);
  const lampHits = ranked[0], lampId = lampHits?.[0].lampId;
  if (lampId && lampHits) {
    const lamp = byId.get(lampId)!, groups = new Map<number, Hit[]>();
    for (const h of lampHits) add(groups, h.source, h);
    // Compare the lamp's upward axis with the screen's: a rotated screen should not fake an inversion.
    const facing = Math.cos((lamp.angle - screen.angle) / DEG) >= 0 ? 1 : -1;
    const pts = [...groups.values()].map(g => { const p = g.map(h => h.position); const mu = mean(p); return { y: g[0].sourceY, mu, s: rms(p, mu), n: g.length }; });
    if (pts.length >= 2) {
      const my = mean(pts.map(p => p.y)), mm = mean(pts.map(p => p.mu)), vy = pts.reduce((s, p) => s + (p.y - my) ** 2, 0);
      const slope = vy > 1e-9 ? pts.reduce((s, p) => s + (p.y - my) * (p.mu - mm), 0) / vy : 0;
      const spread = pts.filter(p => p.n > 1), blur = spread.length ? spread.reduce((s, p) => s + p.s * p.n, 0) / spread.reduce((s, p) => s + p.n, 0) : 0;
      image = { lampId, sources: pts.length, magnification: slope * facing, centre: mm - slope * my, blur, objectSize: lamp.size, route: lampHits[0].via, count: lampHits.length };
    }
  }
  return { id: screen.id, count: hits.length, mean: m, spread: rms(pos, m), image, colours };
}

export const via = (h: Hit, kind: EventKind, id?: string) => h.via.some(v => id ? v === `${kind}:${id}` : v.startsWith(`${kind}:`));
