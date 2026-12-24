/* The arithmetic of the road: the chart's projection, distances, the two calendars, the pole star and the monsoon.
   No browser and no imports, so rihla.test.mjs can check every answer. */
export type LatLon = [number, number];
const R = Math.PI / 180;

/* ---------- Projection: straight parallels, so a star height is a level line; meridians lean gently inwards. */
const MID = 52;
const squeeze = (lat: number) => .48 + .47 * Math.cos(lat * R);
export const project = ([lat, lon]: LatLon): [number, number] => [(lon - MID) * squeeze(lat), -lat];
export const unproject = (x: number, y: number): LatLon => [-y, MID + x / squeeze(-y)];

/* ---------- Distance */
export function km([a, b]: LatLon, [c, d]: LatLon): number {
  const s = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}
export const lengthKm = (line: LatLon[]) => line.reduce((sum, p, i) => i ? sum + km(line[i - 1], p) : 0, 0);
/** Compass bearing in degrees, 0 north, 90 east. */
export function bearing([a, b]: LatLon, [c, d]: LatLon): number {
  const l = (d - b) * R, y = Math.sin(l) * Math.cos(c * R), x = Math.cos(a * R) * Math.sin(c * R) - Math.sin(a * R) * Math.cos(c * R) * Math.cos(l);
  return (Math.atan2(y, x) / R + 360) % 360;
}

/* ---------- Calendars. The tabular Hijri calendar can differ by a day or two from what witnesses saw. */
const EPOCH = 1948440; // 1 Muharram 1 AH = 16 July 622, Julian day number
export const hijriJd = (y: number, m: number, d: number) => d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + EPOCH - 1;
/** Julian calendar before October 1582, Gregorian after. */
export function civil(jd: number): { y: number; m: number; d: number } {
  let c = jd + 32082, b = 0;
  if (jd >= 2299161) { const a = jd + 32044; b = Math.floor((4 * a + 3) / 146097); c = a - Math.floor(146097 * b / 4); }
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
  return { y: (jd >= 2299161 ? 100 * b : 0) + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
}
export const hijriToCivil = (y: number, m: number, d: number) => civil(hijriJd(y, m, d));
export function civilJd(y: number, m: number, d: number, julian = true): number {
  const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3, n = d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4);
  return julian ? n - 32083 : n - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045;
}
/** A year with its fraction, for the double ruler. */
export const ahToCe = (ah: number) => 622.54 + (ah - 1) * 354.36667 / 365.25;
export const ceToAh = (ce: number) => (ce - 622.54) * 365.25 / 354.36667 + 1;

/* ---------- The pole star. Precession has carried it towards the pole: 4.4 degrees off in 1325, under 1 today. */
export function poleGap(year: number): number {
  const T = (year - 2000) / 100, z = (2306.2181 * T + .30188 * T * T) / 3600 * R, th = (2004.3109 * T - .42665 * T * T) / 3600 * R;
  const pole = [Math.cos(z) * Math.sin(th), -Math.sin(z) * Math.sin(th), Math.cos(th)];
  const ra = 37.9546 * R, de = 89.2641 * R, star = [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)];
  return Math.acos(pole[0] * star[0] + pole[1] * star[1] + pole[2] * star[2]) / R;
}

/* ---------- Winds, by month (1 to 12) and sea. A simple picture of the seasons pilots planned by, not a forecast. */
export type Wind = { from: number; force: 0 | 1 | 2 | 3 }; // compass direction it blows from; 0 slack, 3 gale
export function wind(month: number, [lat, lon]: LatLon): Wind | null {
  const winter = month >= 11 || month <= 3, summer = month >= 5 && month <= 9;
  if (lat > 12 && lon > 32 && lon < 43.4 && lat < 30) { // Red Sea
    if (lat > 20 || summer) return { from: 335, force: 2 };
    return winter ? { from: 155, force: 2 } : { from: 335, force: 1 };
  }
  if (lat > 23.6 && lon > 47 && lon < 57) return { from: 318, force: summer ? 2 : 1 }; // the Gulf
  if (lon < 40 || lon > 124 || lat > 27 || lat < -22) return null;
  const strong = lon < 74 && lat > 2 && (month === 6 || month === 7);
  if (winter) return { from: lat < 0 ? 20 : 45, force: 2 };
  if (summer) return { from: lat < 0 ? 170 : 225, force: strong ? 3 : 2 };
  return { from: month === 4 ? 225 : 45, force: 0 };
}
export type Sail = 'fair' | 'against' | 'slack' | 'gale';
/** Can a ship leave in this month and be carried from a to b? Sampled along the sea road. */
export function sail(month: number, line: LatLon[]): Sail {
  let push = 0, n = 0, worst = 0, slack = 0;
  for (let i = 1; i < line.length; i++) for (let t = .1; t < 1; t += .2) {
    const p: LatLon = [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t];
    const w = wind(month, p); if (!w) continue;
    n++; worst = Math.max(worst, w.force); if (!w.force) slack++;
    push += Math.cos((bearing(line[i - 1], line[i]) - w.from - 180) * R);
  }
  if (worst === 3) return 'gale';
  if (slack > n / 2) return 'slack';
  return push / n > .3 ? 'fair' : 'against';
}

/* ---------- Water: the fewest halts that keep every dry stretch within what the caravan can carry. */
export type Well = { name: string; km: number; note?: string };
export function dry(wells: Well[], halts: number[], carry: number): number {
  const stops = [0, ...halts.slice().sort((a, b) => a - b), wells.length - 1];
  for (let i = 1; i < stops.length; i++) if (wells[stops[i]].km - wells[stops[i - 1]].km > carry) return stops[i];
  return -1;
}
export function fewest(wells: Well[], carry: number): number {
  let at = 0, n = 0;
  while (wells[wells.length - 1].km - wells[at].km > carry) {
    let next = at; while (wells[next + 1].km - wells[at].km <= carry) next++;
    if (next === at) return -1; at = next; n++;
  }
  return n;
}
/** Months, 1 to 12, that a given day of a Hijri year falls in. */
export const monthOf = (y: number, m: number, d: number) => hijriToCivil(y, m, d).m;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
