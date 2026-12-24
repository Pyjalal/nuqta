/**
 * The observatory's astronomy. Angles are degrees, east longitude positive,
 * azimuth clockwise from true north, times are UTC instants. No refraction,
 * except the standard -0.833° used for sunrise and sunset. No terrain, no weather.
 * For learning and wonder: not for navigation, crescent claims or month rulings.
 *
 * Sun      USNO approximate coordinates, about 0.01°. aa.usno.navy.mil/faq/sun_approx
 * Moon     Meeus, Astronomical Algorithms, ch. 47, terms over 0.0017° kept.
 * Libration Meeus ch. 53, optical part only.
 * Planets  Standish, JPL approximate elements, Table 1. ssd.jpl.nasa.gov/planets/approx_pos.html
 * ΔT       Espenak and Meeus polynomial for 2005-2050, good to a few seconds near that range.
 */
const RAD = Math.PI / 180, DAY = 86400000, SYNODIC = 29.530588853;
export const sin = (a: number) => Math.sin(a * RAD);
export const cos = (a: number) => Math.cos(a * RAD);
export const tan = (a: number) => Math.tan(a * RAD);
export const asin = (a: number) => Math.asin(Math.max(-1, Math.min(1, a))) / RAD;
export const atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD;
export const norm = (a: number) => (a % 360 + 360) % 360;
/** a − b, wrapped to −180…180 */
export const turn = (a: number, b: number) => norm(a - b + 180) - 180;

export type Equatorial = { ra: number; dec: number };
export type Horizon = { alt: number; az: number };
/** Julian centuries from J2000 */
const century = (t: number) => (t / DAY + 2440587.5 - 2451545) / 36525;

/** Mean sidereal time at an east longitude, in degrees. Meeus 12.4. */
export function siderealTime(t: number, lon = 0) {
  const c = century(t);
  return norm(280.46061837 + 360.98564736629 * c * 36525 + .000387933 * c * c - c ** 3 / 38710000 + lon);
}

/** Hour angle and declination to altitude and azimuth. */
export function horizon(hour: number, dec: number, lat: number): Horizon {
  return {
    alt: asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(hour)),
    az: norm(atan2(-cos(dec) * sin(hour), sin(dec) * cos(lat) - cos(dec) * sin(lat) * cos(hour))),
  };
}
/** Altitude and azimuth back to hour angle and declination. */
export function fromHorizon(alt: number, az: number, lat: number) {
  return {
    hour: atan2(-cos(alt) * sin(az), sin(alt) * cos(lat) - cos(alt) * sin(lat) * cos(az)),
    dec: asin(sin(alt) * sin(lat) + cos(alt) * cos(lat) * cos(az)),
  };
}
export const look = (at: Equatorial, t: number, lat: number, lon: number) => horizon(siderealTime(t, lon) - at.ra, at.dec, lat);

/** IAU 1976 precession, J2000 to the equinox of date. */
export function precess({ ra, dec }: Equatorial, t: number): Equatorial {
  const c = century(t);
  const zeta = (2306.2181 * c + .30188 * c * c + .017998 * c ** 3) / 3600;
  const z = (2306.2181 * c + 1.09468 * c * c + .018203 * c ** 3) / 3600;
  const theta = (2004.3109 * c - .42665 * c * c - .041833 * c ** 3) / 3600;
  const a = cos(dec) * sin(ra + zeta), b = cos(theta) * cos(dec) * cos(ra + zeta) - sin(theta) * sin(dec);
  return { ra: norm(atan2(a, b) + z), dec: asin(sin(theta) * cos(dec) * cos(ra + zeta) + cos(theta) * sin(dec)) };
}

export const obliquity = (t: number) => 23.4392911 - .0130042 * century(t);
export function fromEcliptic(lon: number, lat: number, tilt: number): Equatorial {
  return { ra: norm(atan2(sin(lon) * cos(tilt) - tan(lat) * sin(tilt), cos(lon))), dec: asin(sin(lat) * cos(tilt) + cos(lat) * sin(tilt) * sin(lon)) };
}

export function sunAt(t: number): Equatorial & { lon: number } {
  const d = century(t) * 36525, g = norm(357.529 + .98560028 * d);
  const lon = norm(280.459 + .98564736 * d + 1.915 * sin(g) + .020 * sin(2 * g));
  return { ...fromEcliptic(lon, 0, obliquity(t)), lon };
}

// Meeus tables 47.A and 47.B: multiples of D, M, M', F, then the coefficient (1e-6 degree, or km).
const LON = [0,0,1,0,6288774,2,0,-1,0,1274027,2,0,0,0,658314,0,0,2,0,213618,0,1,0,0,-185116,0,0,0,2,-114332,2,0,-2,0,58793,2,-1,-1,0,57066,2,0,1,0,53322,2,-1,0,0,45758,0,1,-1,0,-40923,1,0,0,0,-34720,0,1,1,0,-30383,2,0,0,-2,15327,0,0,1,2,-12528,0,0,1,-2,10980,4,0,-1,0,10675,0,0,3,0,10034,4,0,-2,0,8548,2,1,-1,0,-7888,2,1,0,0,-6766,1,0,-1,0,-5163,1,1,0,0,4987,2,-1,1,0,4036,2,0,2,0,3994,4,0,0,0,3861,2,0,-3,0,3665,0,1,-2,0,-2689,2,0,-1,2,-2602,2,-1,-2,0,2390,1,0,1,0,-2348,2,-2,0,0,2236,0,1,2,0,-2120,0,2,0,0,-2069,2,-2,-1,0,2048,2,0,1,-2,-1773];
const LAT = [0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573,0,0,2,1,17198,2,0,1,-1,9266,0,0,2,-1,8822,2,-1,0,-1,8216,2,0,-2,-1,4324,2,0,1,1,4200,2,1,0,-1,-3359,2,-1,-1,1,2463,2,-1,0,1,2211,2,-1,-1,-1,2065,0,1,-1,-1,-1870,4,0,-1,-1,1828,0,1,0,1,-1794,0,0,0,3,-1749];
const DIST = [0,0,1,0,-20905,2,0,-1,0,-3699,2,0,0,0,-2956,0,0,2,0,-570,0,1,0,0,49,2,0,-2,0,246,2,-1,-1,0,-152,2,0,1,0,-171,2,-1,0,0,-205,0,1,-1,0,-130,1,0,0,0,109,0,1,1,0,105,0,0,1,-2,80,4,0,-1,0,-35,0,0,3,0,-23,4,0,-2,0,-22,2,1,-1,0,24,2,1,0,0,31];

/** Geocentric Moon, mean equinox of date, with the optical libration (the point facing Earth). */
export function moonAt(t: number) {
  const y = century(t) * 100, c = century(t + (62.92 + .32217 * y + .005589 * y * y) * 1000);
  const l = 218.3164477 + 481267.88123421 * c - .0015786 * c * c, d = 297.8501921 + 445267.1114034 * c - .0018819 * c * c;
  const m = 357.5291092 + 35999.0502909 * c, p = 134.9633964 + 477198.8675055 * c + .0087414 * c * c, f = 93.272095 + 483202.0175233 * c - .0036539 * c * c;
  const e = 1 - .002516 * c;
  const sum = (table: number[], wave: (a: number) => number) => {
    let total = 0;
    for (let i = 0; i < table.length; i += 5) total += table[i + 4] * e ** Math.abs(table[i + 1]) * wave(table[i] * d + table[i + 1] * m + table[i + 2] * p + table[i + 3] * f);
    return total;
  };
  const a1 = 119.75 + 131.849 * c, a3 = 313.45 + 481266.484 * c;
  const lon = norm(l + (sum(LON, sin) + 3958 * sin(a1) + 1962 * sin(l - f)) / 1e6);
  const lat = (sum(LAT, sin) - 2235 * sin(l) + 382 * sin(a3)) / 1e6;
  const w = lon - (125.0445479 - 1934.1362891 * c), tilt = 1.54242;
  return {
    ...fromEcliptic(lon, lat, obliquity(t)), lon, lat, km: 385000.56 + sum(DIST, cos),
    faceLon: turn(atan2(sin(w) * cos(lat) * cos(tilt) - sin(lat) * sin(tilt), cos(w) * cos(lat)), f),
    faceLat: asin(-sin(w) * cos(lat) * sin(tilt) - sin(lat) * cos(tilt)),
  };
}
export type Moon = ReturnType<typeof moonAt>;

/** The Moon as seen from the ground: parallax lowers it by up to a degree. */
export function moonLook(moon: Moon, t: number, lat: number, lon: number): Horizon {
  const h = siderealTime(t, lon) - moon.ra, r = moon.km / 6378.14;
  const x = r * cos(moon.dec) * cos(h) - cos(lat), y = r * cos(moon.dec) * sin(h), z = r * sin(moon.dec) - sin(lat);
  return horizon(atan2(y, x), atan2(z, Math.hypot(x, y)), lat);
}

const lag = (t: number) => norm(moonAt(t).lon - sunAt(t).lon);
/** The conjunction before t (or after it, with step = 1): astronomy, not the start of a month. */
export function conjunction(t: number, step = 0) {
  let at = t - lag(t) / 360 * SYNODIC * DAY + step * SYNODIC * DAY;
  for (let i = 0; i < 6; i++) at -= turn(lag(at), 0) / 12.19 * DAY;
  if (!step && at > t) return conjunction(t - 3 * DAY);
  return at;
}

export function moonPhase(t: number, moon = moonAt(t)) {
  const sun = sunAt(t), gap = moon.lon - sun.lon;
  const elongation = Math.acos(Math.max(-1, Math.min(1, cos(moon.lat) * cos(gap)))) / RAD;
  const phase = atan2(149597870.7 * sin(elongation), moon.km - 149597870.7 * cos(elongation));
  return { cycle: norm(gap) / 360, elongation, lit: (1 + cos(phase)) / 2,
    /** Days since conjunction. Finding it takes several more Moon positions, so it waits until asked. */ get age() { return (t - conjunction(t)) / DAY; } };
}

/** On the sky, the direction from one point to another: degrees clockwise from straight up. */
export const towards = (from: Horizon, to: Horizon) => atan2(cos(to.alt) * sin(to.az - from.az), sin(to.alt) * cos(from.alt) - cos(to.alt) * sin(from.alt) * cos(to.az - from.az));

// a, e, I, L, longitude of perihelion, longitude of node; then their rates per century.
const EARTH = [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0];
/** English, Arabic, colour index, absolute magnitude, elements */
export const planets: [string, string, number, number, number[]][] = [
  ['Mercury', 'عطارد', .9, -.4, [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, .00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081]],
  ['Venus', 'الزهرة', .6, -4.4, [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418]],
  ['Mars', 'المريخ', 1.5, -1.5, [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343]],
  ['Jupiter', 'المشتري', .7, -9.4, [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106]],
  ['Saturn', 'زحل', .9, -8.9, [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794]],
];
function orbit(elements: number[], c: number) {
  const [a, e, i, l, peri, node] = elements.slice(0, 6).map((v, k) => v + elements[k + 6] * c);
  const m = turn(l, peri); let big = m;
  for (let k = 0; k < 8; k++) big = m + e / RAD * sin(big);
  const x = a * (cos(big) - e), y = a * Math.sqrt(1 - e * e) * sin(big), w = peri - node;
  const u = x * cos(w) - y * sin(w), v = x * sin(w) + y * cos(w);
  return [u * cos(node) - v * cos(i) * sin(node), u * sin(node) + v * cos(i) * cos(node), v * sin(i)];
}
/** A planet at the equinox of date, light time included, with its approximate magnitude. */
export function planetAt(elements: number[], bright: number, t: number): Equatorial & { mag: number } {
  const c = century(t), [ex, ey, ez] = orbit(EARTH, c);
  let far = 0, x = 0, y = 0, z = 0, r = 0;
  for (let k = 0; k < 2; k++) {
    const p = orbit(elements, c - far * .0057755183 / 36525);
    x = p[0] - ex; y = p[1] - ey; z = p[2] - ez; r = Math.hypot(...p); far = Math.hypot(x, y, z);
  }
  return { ...precess(fromEcliptic(atan2(y, x), asin(z / far), 23.43928), t), mag: bright + 5 * Math.log10(r * far) };
}

/** Great-circle bearing to the Kaaba, 21.4225° N 39.8262° E. */
export const KAABA = { lat: 21.4225, lon: 39.8262 };
export const qibla = (lat: number, lon: number) => norm(atan2(sin(KAABA.lon - lon), cos(lat) * tan(KAABA.lat) - sin(lat) * cos(KAABA.lon - lon)));

/** Apparent solar time in hours: 12 when the real Sun crosses the meridian. */
export const solarHour = (t: number, lon: number) => norm(siderealTime(t, lon) - sunAt(t).ra + 180) / 15;

/** Crossings of a level by an altitude function, in time order, each looked for only when the last is not enough. */
function* passages(height: (t: number) => number, from: number, hours: number, level = 0) {
  let left = from, before = height(from) - level;
  for (let i = 1; i <= hours * 4; i++) {
    const right = from + i * 900000, after = height(right) - level;
    if (before < 0 !== after < 0) {
      let a = left, b = right;
      while (b - a > 500) { const mid = (a + b) / 2; if (height(mid) - level < 0 === before < 0) a = mid; else b = mid; }
      yield { t: (a + b) / 2, up: after >= 0 };
    }
    left = right; before = after;
  }
}
type Search = Parameters<typeof passages>;
export const crossings = (...search: Search) => [...passages(...search)];
/** The first time it rises through the level, or sinks through it. */
export function next(way: 'rise' | 'set', ...search: Search) { for (const c of passages(...search)) if (c.up === (way === 'rise')) return c.t; }
export const sunHeight = (lat: number, lon: number) => (t: number) => look(sunAt(t), t, lat, lon).alt;
/** Sunset of the local solar day holding t, or null where the Sun does not set. */
export function sunset(t: number, lat: number, lon: number) {
  const noon = t + turn(180, 15 * solarHour(t, lon)) / 15 * 3600000;
  return next('set', sunHeight(lat, lon), noon, 13, -.833) ?? null;
}
