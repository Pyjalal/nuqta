export type Card = { d: number; s: number; due: number; last: number; reps: number; lapses: number };
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const RAD = Math.PI / 180;
const DAY = 86400000;
// FSRS-6, verified against ts-fsrs models/fsrs-6/parameters.ts (see core/README.md).
const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const FACTOR = 0.9 ** (-1 / W[20]) - 1;
export function fsrsNew(): Card { return { d: 0, s: 0, due: 0, last: 0, reps: 0, lapses: 0 }; }
export function retrievability(c: Card, nowDays: number): number {
  return c.s > 0 ? (1 + FACTOR * Math.max(0, nowDays - c.last) / c.s) ** -W[20] : 0;
}
export function fsrsNext(c: Card, rating: 1|2|3|4, nowDays: number): Card {
  if (!Number.isFinite(nowDays) || ![1, 2, 3, 4].includes(rating)) throw new RangeError('Invalid review');
  const initialD = (g: number) => W[4] - Math.exp(W[5] * (g - 1)) + 1;
  let s: number, d: number;
  if (!c.reps || c.s <= 0) { s = W[rating - 1]; d = initialD(rating); }
  else {
    const elapsed = Math.max(0, nowDays - c.last), r = retrievability(c, nowDays);
    d = W[7] * initialD(4) + (1 - W[7]) * (c.d - W[6] * (rating - 3) * (10 - c.d) / 9);
    if (elapsed < 1) {
      let growth = Math.exp(W[17] * (rating - 3 + W[18])) * c.s ** -W[19];
      if (rating >= 2) growth = Math.max(1, growth);
      s = c.s * growth;
    } else if (rating === 1) {
      s = Math.min(c.s / Math.exp(W[17] * W[18]), W[11] * c.d ** -W[12] * ((c.s + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r)));
    } else {
      s = c.s * (1 + Math.exp(W[8]) * (11 - c.d) * c.s ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * (rating === 2 ? W[15] : 1) * (rating === 4 ? W[16] : 1));
    }
  }
  s = clamp(s, 0.001, 36500);
  const interval = rating === 1 ? 10 / 1440 : Math.max(1, Math.min(36500, Math.round(s)));
  return { d: clamp(d, 1, 10), s, due: nowDays + interval, last: nowDays, reps: c.reps + 1, lapses: c.lapses + (rating === 1 && c.reps > 0 ? 1 : 0) };
}
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
type Point = [number, number];
type PatternOptions = { tiling?: number; angle?: number; scale?: number };
type PatternResult = { paths: string[]; viewBox: string; tiling: number; angle: number };
const cache = new Map<string, PatternResult>();
let wasmPattern: ((seed: number, w: number, h: number, opts?: PatternOptions) => PatternResult) | undefined;
let initialization: Promise<void> | undefined;
export function initCore(): Promise<void> {
  return initialization ??= (async () => {
    try {
      const response = await fetch(`${import.meta.env?.BASE_URL ?? '/'}core.wasm`);
      if (!response.ok) return;
      const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
      const e = instance.exports;
      if (!(e.memory instanceof WebAssembly.Memory) || typeof e.pattern !== 'function' || typeof e.result_ptr !== 'function' || typeof e.result_len !== 'function') return;
      const memory = e.memory, run = e.pattern as CallableFunction, ptr = e.result_ptr as CallableFunction, len = e.result_len as CallableFunction;
      wasmPattern = (seed, w, h, opts) => {
        run(seed >>> 0, w, h, opts?.tiling ?? -1, opts?.angle ?? -1, opts?.scale ?? -1);
        return JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, Number(ptr()), Number(len())))) as PatternResult;
      };
    } catch {}
  })();
}
export const tilingForSeed = (seed:number) => (seed >>> 0) % 7;
export function pattern(seed: number, w: number, h: number, opts?: PatternOptions): PatternResult {
  const id = ((Math.floor(opts?.tiling ?? tilingForSeed(seed)) % 7) + 7) % 7;
  if (wasmPattern && id < 5) { try { return wasmPattern(seed, w, h, { ...opts, tiling: id }); } catch { wasmPattern = undefined; } }
  return patternTS(seed, w, h, opts);
}
function patternTS(seed: number, w: number, h: number, opts?: PatternOptions): PatternResult {
  seed >>>= 0;
  w = clamp(Number.isFinite(w) ? w : 400, 1, 4096); h = clamp(Number.isFinite(h) ? h : 200, 1, 4096);
  const tiling = ((Math.floor(opts?.tiling ?? seed % 7) % 7) + 7) % 7;
  const angle = clamp(opts?.angle ?? 30 + ((seed >>> 5) % 4900) / 100, 30, 78);
  const scale = clamp(opts?.scale ?? 30 + ((seed >>> 13) % 30), 16, 180);
  const key = `${seed}/${w}/${h}/${tiling}/${angle}/${scale}`;
  const old = cache.get(key); if (old) return old;
  const rotation = ((seed >>> 23) % 12) * Math.PI / 12, co = Math.cos(rotation), si = Math.sin(rotation);
  const extent = Math.hypot(w, h) / 2 + scale * 1.5;
  const layers: string[][] = [[], [], []];
  const fmt = (p: Point) => `${(w / 2 + p[0] * co - p[1] * si).toFixed(2)},${(h / 2 + p[0] * si + p[1] * co).toFixed(2)}`;
  const polygon = (points: Point[]) => {
    const visible = points.map(p => [w / 2 + p[0] * co - p[1] * si, h / 2 + p[0] * si + p[1] * co]);
    if (visible.every(p => p[0] < -1) || visible.every(p => p[0] > w + 1) || visible.every(p => p[1] < -1) || visible.every(p => p[1] > h + 1)) return;
    const n = points.length, mids: Point[] = [], dirs: Point[] = [];
    layers[1].push(`M${points.map(fmt).join('L')}Z`);
    for (let i = 0; i < n; i++) {
      const a = points[i], b = points[(i + 1) % n];
      mids.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      dirs.push([b[0] - a[0], b[1] - a[1]]);
    }
    const ca = Math.cos(angle * RAD), sa = Math.sin(angle * RAD);
    const midStrings = mids.map(fmt);
    const links: number[] = [], tips: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = mids[i], u = dirs[i];
      const dx = u[0] * ca - u[1] * sa, dy = u[0] * sa + u[1] * ca;
      let best = Infinity, next = (i + 1) % n;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const b = mids[j], v = dirs[j], ex = -v[0] * ca - v[1] * sa, ey = v[0] * sa - v[1] * ca;
        const det = dx * ey - dy * ex;
        if (Math.abs(det) < 1e-9) continue;
        const t = ((b[0] - a[0]) * ey - (b[1] - a[1]) * ex) / det;
        const other = ((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) / det;
        if (t > 1e-9 && other > 1e-9 && t < best) { best = t; next = j; }
      }
      if (!Number.isFinite(best)) best = 0;
      const p: Point = [a[0] + dx * best, a[1] + dy * best];
      const ps = fmt(p);
      layers[0].push(`M${midStrings[i]}L${ps}L${midStrings[next]}`); links.push(next); tips.push(ps);
    }
    const visited = new Set<number>();
    for (let i = 0; i < n; i++) {
      if (visited.has(i)) continue;
      const star: string[] = []; let j = i;
      while (!visited.has(j)) { visited.add(j); star.push(midStrings[j], tips[j]); j = links[j]; }
      layers[2].push(`M${star.join('L')}Z`);
    }
  };
  const regular = (x: number, y: number, r: number, n: number, phase = 0) => {
    const p: Point[] = [];
    for (let k = 0; k < n; k++) { const t = phase + k * Math.PI * 2 / n; p.push([x + r * Math.cos(t), y + r * Math.sin(t)]); }
    polygon(p);
  };
  const r = scale, root3 = Math.sqrt(3);
  if (tiling === 0) {
    for (let x = -Math.ceil(extent / r) * r; x <= extent; x += r) for (let y = -Math.ceil(extent / r) * r; y <= extent; y += r) polygon([[x,y],[x+r,y],[x+r,y+r],[x,y+r]]);
  } else if (tiling === 1) {
    const count = Math.ceil(extent / r);
    for (let i = -count; i <= count; i++) for (let j = -count; j <= count; j++) regular(i * 1.5 * r, (j + (i % 2) / 2) * root3 * r, r, 6);
  } else if (tiling === 2) {
    const dy = root3 * r / 2, count = Math.ceil(extent / dy) + 1;
    for (let i = -count; i <= count; i++) for (let j = -count; j <= count; j++) {
      const x = (i + j / 2) * r, y = j * dy;
      polygon([[x,y],[x+r,y],[x+r/2,y+dy]]); polygon([[x+r,y],[x+1.5*r,y+dy],[x+r/2,y+dy]]);
    }
  } else if (tiling === 3) {
    const pitch = r * (1 + Math.SQRT2), radius = r / Math.sqrt(2 - Math.SQRT2), count = Math.ceil(extent / pitch) + 1;
    for (let i = -count; i <= count; i++) for (let j = -count; j <= count; j++) {
      regular(i * pitch, j * pitch, radius, 8, Math.PI / 8);
      regular((i + .5) * pitch, (j + .5) * pitch, r / Math.SQRT2, 4);
    }
  } else if (tiling === 5 || tiling === 6) {
    const s = r, a12 = s / (2 * Math.tan(Math.PI / 12)), R12 = s / (2 * Math.sin(Math.PI / 12));
    const D = tiling === 5 ? 2 * a12 : 2 * a12 + s;
    const count = Math.ceil(extent / D) + 2, ux = D, vx = D / 2, vy = D * root3 / 2;
    const P = (i: number, j: number): Point => [i * ux + j * vx, j * vy];
    for (let i = -count; i <= count; i++) for (let j = -count; j <= count; j++) {
      const p = P(i, j);
      regular(p[0], p[1], R12, 12, -Math.PI / 12);
      const tris: Point[][] = [[p, P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i, j + 1), P(i + 1, j + 1)]];
      for (const t of tris) {
        const c: Point = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
        const toward = Math.atan2(t[0][1] - c[1], t[0][0] - c[0]);
        if (tiling === 5) regular(c[0], c[1], s / root3, 3, toward + Math.PI);
        else regular(c[0], c[1], s, 6, toward - Math.PI / 6);
      }
      if (tiling === 6) for (const q of [P(i + 1, j), P(i, j + 1), P(i - 1, j + 1)]) {
        const th = Math.atan2(q[1] - p[1], q[0] - p[0]);
        regular((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, s / Math.SQRT2, 4, th - Math.PI / 4);
      }
    }
  } else {
    const count = Math.ceil(extent / (root3 * r)) + 2;
    for (let i = -count; i <= count; i++) for (let j = -count; j <= count; j++) {
      const x = (2 * i + j) * r, y = j * root3 * r;
      regular(x, y, r, 6);
      polygon([[x+r,y],[x+1.5*r,y+root3*r/2],[x+.5*r,y+root3*r/2]]);
      polygon([[x+1.5*r,y+root3*r/2],[x+2.5*r,y+root3*r/2],[x+2*r,y+root3*r]]);
    }
  }
  const result = { paths: layers.map(l => l.join('')), viewBox: `0 0 ${w} ${h}`, tiling, angle };
  if (cache.size >= 64) cache.delete(cache.keys().next().value!);
  cache.set(key, result); return result;
}
export function qibla(lat: number, lon: number): number {
  const a = lat * RAD, b = 21.4225 * RAD, delta = (39.8262 - lon) * RAD;
  return (Math.atan2(Math.sin(delta), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(delta)) / RAD + 360) % 360;
}
export function distanceKm(a: [number, number], b: [number, number]): number {
  const v = Math.sin((b[0]-a[0])*RAD/2)**2 + Math.cos(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.sin((b[1]-a[1])*RAD/2)**2;
  return 12742 * Math.asin(Math.sqrt(clamp(v, 0, 1)));
}
/** Solar ephemeris from the US Naval Observatory; iterative hour-angle solution. */
export function prayerTimes(lat: number, lon: number, date: Date, opts?: { fajr?: number; isha?: number; asr?: 1|2 }): { fajr: Date; sunrise: Date; dhuhr: Date; asr: Date; maghrib: Date; isha: Date } {
  lat = clamp(lat, -89, 89);
  const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const jd = midnight / DAY + 2440587.5 - lon / 360;
  const fix = (v: number, n: number) => ((v % n) + n) % n;
  const sin = (v: number) => Math.sin(v * RAD), cos = (v: number) => Math.cos(v * RAD);
  const solar = (t: number) => {
    const d = jd + t - 2451545, g = fix(357.529 + .98560028 * d, 360), q = fix(280.459 + .98564736 * d, 360);
    const L = fix(q + 1.915 * sin(g) + .020 * sin(2*g), 360), e = 23.439 - .00000036 * d;
    const ra = fix(Math.atan2(cos(e)*sin(L), cos(L)) / RAD / 15, 24);
    return { dec: Math.asin(sin(e)*sin(L))/RAD, eq: q/15-ra };
  };
  const noon = (t: number) => fix(12-solar(t).eq,24);
  const angleTime = (angle: number, time: number, before: boolean) => {
    const sun = solar(time/24), v = (-sin(angle)-sin(sun.dec)*sin(lat))/(cos(sun.dec)*cos(lat));
    return noon(time/24) + (before ? -1 : 1)*Math.acos(clamp(v,-1,1))/RAD/15;
  };
  let fajr=5, sunrise=6, dhuhr=12, asr=13, maghrib=18, isha=19;
  const fa=clamp(opts?.fajr ?? 18, 0, 30), ia=clamp(opts?.isha ?? 18, 0, 30);
  for(let i=0;i<3;i++) {
    fajr=angleTime(fa,fajr,true); sunrise=angleTime(.833,sunrise,true); dhuhr=noon(dhuhr/24);
    const dec=solar(asr/24).dec, altitude=Math.atan(1/((opts?.asr ?? 2)+Math.tan(Math.abs(lat-dec)*RAD)))/RAD;
    asr=angleTime(-altitude,asr,false); maghrib=angleTime(.833,maghrib,false); isha=angleTime(ia,isha,false);
  }
  // Angle-based night portions remain finite during polar twilight. Polar day/night
  // uses the solar arc at 48° latitude, preserving the site's actual solar noon.
  if (maghrib-sunrise < .1 || maghrib-sunrise > 23.9) {
    const dec=solar(.5).dec, v=(-sin(.833)-sin(dec)*sin(Math.sign(lat)*48))/(cos(dec)*cos(48));
    const arc=Math.acos(clamp(v,-1,1))/RAD/15; sunrise=dhuhr-arc; maghrib=dhuhr+arc;
  }
  const night=24-(maghrib-sunrise);
  fajr=Math.max(fajr,sunrise-night*fa/60); isha=Math.min(isha,maghrib+night*ia/60);
  asr=clamp(asr,dhuhr,maghrib);
  const toDate=(hours:number)=>new Date(midnight+(hours-lon/15)*3600000);
  return {fajr:toDate(fajr),sunrise:toDate(sunrise),dhuhr:toDate(dhuhr),asr:toDate(asr),maghrib:toDate(maghrib),isha:toDate(isha)};
}
const MONTHS=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Sha’ban','Ramadan','Shawwal','Dhu al-Qadah','Dhu al-Hijjah'];
export function hijri(date: Date): { y: number; m: number; d: number; monthName: string } {
  try {
    const parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
    const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
    const y=get('year'),m=get('month'),d=get('day');
    if(y>0&&m>0&&d>0) return {y,m,d,monthName:MONTHS[m-1]};
  } catch {}
  const jd=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY)+2440587.5;
  const epoch=1948439.5, y=Math.floor((30*(jd-epoch)+10646)/10631);
  const first=(year:number,month:number)=>epoch+354*(year-1)+Math.floor((3+11*year)/30)+Math.ceil(29.5*(month-1));
  const m=clamp(Math.ceil((jd-first(y,1)+1)/29.5),1,12), d=Math.floor(jd-first(y,m)+1);
  return {y,m,d,monthName:MONTHS[m-1]};
}
