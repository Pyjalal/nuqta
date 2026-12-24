// node app/src/features/observatory/astro.test.mjs   (Node 22.15 or later strips the types itself)
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (spec, ctx, next) => next(/^\.\/\w+$/.test(spec) ? spec + '.ts' : spec, ctx) });
const A = await import('./astro.ts'), P = await import('./plate.ts');
const { stars, names, mansions, groups } = await import('./catalogue.ts');
const at = iso => Date.parse(iso), named = en => stars[names.find(n => n[1] === en)[0]];
const worst = {};
const near = (got, want, tolerance, label, group) => { const e = Math.abs(got - want); if (group) worst[group] = Math.max(worst[group] ?? 0, e); assert.ok(e <= tolerance, `${label}: got ${got}, published ${want}, allowed ±${tolerance}`); };
const angle = (got, want, tolerance, label, group) => near(A.turn(got, want), 0, tolerance, label, group);
const minutes = (got, iso, tolerance, label, group) => near((got - at(iso)) / 60000, 0, tolerance, label, group);

/* 1. Sidereal time. Meeus, Astronomical Algorithms (2nd ed.), examples 12.a and 12.b; US Naval Observatory
      api/siderealtime, 2026-12-24 18:00 UT, Makkah: LMST 02:52:24.5734. */
angle(A.siderealTime(at('1987-04-10T00:00Z')), (13 + 10 / 60 + 46.3668 / 3600) * 15, 1e-5, 'Meeus 12.a', 'sidereal time °');
angle(A.siderealTime(at('1987-04-10T19:21Z')), (8 + 34 / 60 + 57.0896 / 3600) * 15, 1e-5, 'Meeus 12.b', 'sidereal time °');
angle(A.siderealTime(at('2026-12-24T18:00Z'), 39.8262), (2 + 52 / 60 + 24.5734 / 3600) * 15, 1e-4, 'USNO LMST Makkah', 'sidereal time °');

/* 2. Stars above five real places. US Naval Observatory, Celestial Navigation Data API (aa.usno.navy.mil/api/celnav),
      columns hc (altitude, no refraction) and zn (azimuth), read 2026-12-24. */
const places = { kl: [3.139, 101.6869, '2026-12-24T13:00Z'], cape: [-33.9249, 18.4241, '2026-06-21T20:00Z'], tromso: [69.6492, 18.9553, '2026-02-10T18:00Z'], samarkand: [39.6747, 67.0058, '2026-09-01T18:00Z'], london: [51.4769, 0, '2010-03-15T20:00Z'] };
for (const [place, star, alt, az] of [
  ['kl', 'Aldebaran', 48.839768, 68.218423], ['kl', 'Sirius', 16.399689, 108.485788], ['kl', 'Canopus', 11.463509, 145.498117], ['kl', 'Fomalhaut', 36.011571, 229.520614], ['kl', 'Polaris', 3.729093, .18578],
  ['cape', 'Antares', 71.769697, 71.113691], ['cape', 'Spica', 56.68202, 306.390028], ['cape', 'Rigil Kentaurus', 62.4745, 188.504079], ['cape', 'Canopus', 6.055784, 206.771111],
  ['tromso', 'Capella', 65.870254, 163.058794], ['tromso', 'Vega', 20.612799, 335.66198], ['tromso', 'Betelgeuse', 26.505087, 158.438054],
  ['samarkand', 'Vega', 60.435358, 280.846963], ['samarkand', 'Altair', 54.506942, 215.376396], ['samarkand', 'Alkaid', 17.741477, 320.084234],
  ['london', 'Regulus', 39.466944, 127.22175], ['london', 'Procyon', 43.699126, 177.726219], ['london', 'Rigel', 23.343189, 217.694776]]) {
  const [lat, lon, iso] = places[place], t = at(iso), got = A.look(A.precess(named(star), t), t, lat, lon);
  near(got.alt, alt, .03, `USNO ${star} altitude, ${place}`, 'star altitude °');
  near(A.turn(got.az, az) * A.cos(alt), 0, .03, `USNO ${star} azimuth, ${place}`, 'star azimuth on the sky °');
}

/* 3. Sun, Moon and planets. JPL Horizons (ssd.jpl.nasa.gov/api/horizons.api), apparent RA/Dec of date, geocentre,
      and topocentric azimuth/elevation without refraction at Makkah, 2026-12-24 18:00 UT. */
const t0 = at('2026-12-24T18:00Z'), t1 = at('2036-11-03T00:00Z'), makkah = [21.4225, 39.8262];
for (const [t, ra, dec] of [[t0, 273.19745, -23.4049], [t1, 218.7222, -15.16971]]) { angle(A.sunAt(t).ra, ra, .02, 'Horizons Sun RA', 'Sun °'); near(A.sunAt(t).dec, dec, .02, 'Horizons Sun Dec', 'Sun °'); }
for (const [t, ra, dec, au, lit] of [[t0, 104.22749, 26.02369, .00238507564584, 99.19078], [t1, 28.39023, 6.46349, .00260087021184, 98.65233]]) {
  const m = A.moonAt(t); angle(m.ra, ra, .02, 'Horizons Moon RA', 'Moon °'); near(m.dec, dec, .02, 'Horizons Moon Dec', 'Moon °');
  near(m.km, au * 149597870.7, 150, 'Horizons Moon distance', 'Moon distance km'); near(A.moonPhase(t).lit * 100, lit, .05, 'Horizons lit fraction', 'Moon lit %');
}
const top = A.moonLook(A.moonAt(t0), t0, ...makkah);
angle(top.az, 72.376494, .03, 'Horizons Moon azimuth, Makkah', 'Moon from the ground °'); near(top.alt, 33.494955, .03, 'Horizons Moon elevation, Makkah', 'Moon from the ground °');
near(A.look(A.sunAt(t0), t0, ...makkah).alt, -43.883182, .02, 'Horizons Sun elevation, Makkah', 'Sun °');
for (const [i, rows] of [[0, [[268.24401, -24.57172], [225.68211, -17.84494]]], [1, [[224.9514, -13.62775], [188.37634, -1.81016]]], [2, [[161.53165, 11.08949], [205.87945, -10.07973]]], [3, [[149.33631, 13.4258], [85.19682, 22.75812]]], [4, [[8.42399, .9289], [153.92176, 12.14054]]]])
  rows.forEach(([ra, dec], k) => { const p = A.planetAt(A.planets[i][4], A.planets[i][3], [t0, t1][k]); angle(p.ra, ra, .25, `Horizons ${A.planets[i][0]} RA`, 'planets °'); near(p.dec, dec, .15, `Horizons ${A.planets[i][0]} Dec`, 'planets °'); });

/* 4. Moon series and libration. Meeus examples 47.a and 53.a, 1992 April 12, 0h TD: longitude 133.162655,
      latitude -3.229126, distance 368409.7 km; optical libration l' -1.206, b' +4.194. (0h TD is 59 s earlier in UT.) */
{ const m = A.moonAt(at('1992-04-11T23:59:01Z')); angle(m.lon, 133.162655, .004, 'Meeus 47.a longitude', 'Meeus Moon °'); near(m.lat, -3.229126, .004, 'Meeus 47.a latitude', 'Meeus Moon °'); near(m.km, 368409.7, 80, 'Meeus 47.a distance'); near(m.faceLon, -1.206, .02, 'Meeus 53.a l′', 'libration °'); near(m.faceLat, 4.194, .02, 'Meeus 53.a b′', 'libration °'); }

/* 5. Phases. US Naval Observatory, api/moon/phases, December 2026 and January 2027. */
for (const [iso, cycle] of [['2026-12-01T06:08Z', .75], ['2026-12-09T00:52Z', 0], ['2026-12-17T05:42Z', .25], ['2026-12-24T01:28Z', .5], ['2027-01-07T20:24Z', 0]]) angle(A.moonPhase(at(iso)).cycle * 360, cycle * 360, .03, `USNO phase ${iso}`, 'phase °');
minutes(A.conjunction(t0), '2026-12-09T00:52Z', 3, 'USNO previous new moon', 'conjunction min'); minutes(A.conjunction(t0, 1), '2027-01-07T20:24Z', 3, 'USNO next new moon', 'conjunction min');

/* 6. Sunset and solar noon. US Naval Observatory, api/rstt/oneday (published to the minute). */
for (const [lat, lon, set] of [[21.4225, 39.8262, '2026-12-24T14:45Z'], [3.139, 101.6869, '2026-12-24T11:11Z'], [-33.9249, 18.4241, '2026-06-21T15:45Z'], [51.5074, -.1278, '2026-06-21T20:22Z'], [69.6492, 18.9553, '2026-02-10T14:19Z']]) minutes(A.sunset(at(set.slice(0, 11) + '12:00Z') - lon * 240000, lat, lon), set, 1.2, `USNO sunset ${lat}`, 'sunset min');
near(A.solarHour(at('2026-12-24T09:20Z'), 39.8262), 12, .02, 'USNO solar noon, Makkah 12:20', 'solar noon h');
assert.equal(A.sunset(at('2026-06-21T12:00Z'), 80, 0), null, 'the midnight sun does not set'); assert.equal(A.sunset(at('2026-12-21T12:00Z'), 80, 0), null, 'the polar night has no sunset');

/* 7. Qibla. AlAdhan, api.aladhan.com/v1/qibla, read 2026-12-24: London, Kuala Lumpur, New York, Cape Town, Sydney, Reykjavik. */
for (const [lat, lon, bearing] of [[51.5074,-0.1278,118.9872],[3.139,101.6869,292.5377],[40.7128,-74.006,58.4817],[-33.9249,18.4241,23.3525],[-33.8688,151.2093,277.4996],[64.1466,-21.9426,106.1177]]) angle(A.qibla(lat, lon), bearing, .02, 'AlAdhan qibla ' + lat, 'qibla °');

/* 8. Coordinates and the astrolabe. The altitude is read off the plate by pure geometry: find the muqantara whose
      circle passes through the star's point on the turned rete. It must equal the altitude computed for the live sky. */
const readAltitude = (p, lat) => { let lo = -90, hi = 90.01; for (let i = 0; i < 60; i++) { const a = (lo + hi) / 2, s = A.sin(Math.abs(lat)) + A.sin(a), c = P.altitudeCircle(a, lat); const inside = s > 0 ? Math.hypot(p.x, p.y - c.y) < c.r : Math.hypot(p.x, p.y - c.y) > Math.abs(c.r); if (inside) lo = a; else hi = a; } return (lo + hi) / 2; };
let readings = 0;
for (const lat of [-78, -33.9249, -5, 0, 3.139, 21.4225, 39.6747, 69.6492, 88]) for (const iso of ['2026-12-24T18:00Z', '2026-06-21T03:20Z', '2031-03-05T11:45Z']) {
  const t = at(iso), side = P.pole(lat), lst = A.siderealTime(t, 40);
  for (const [i] of names) {
    const s = A.precess(stars[i], t), sky = A.horizon(lst - s.ra, s.dec, lat), p = P.point(lst - s.ra, s.dec, side);
    near(readAltitude(p, lat), sky.alt, 1e-6, `astrolabe altitude ${names[readings % names.length][1]} at ${lat}`, 'astrolabe altitude °');
    if (Math.abs(sky.alt) < 89) { const q = P.grid(sky.alt, sky.az, lat); near(Math.hypot(q.x - p.x, q.y - p.y) / (1 + Math.hypot(p.x, p.y)), 0, 1e-9, 'plate grid and rete agree', 'plate against rete'); }
    const back = P.unpoint(p, side); angle(back.hour, lst - s.ra, 1e-9, 'unpoint'); near(back.dec, s.dec, 1e-9, 'unpoint'); readings++;
  }
  // The Sun rides the ecliptic circle, and the pin's altitude is the latitude.
  const sun = A.sunAt(t), c = side > 0 ? 270 : 90, sp = P.point(-sun.ra, sun.dec, side), cp = { x: side * P.ecliptic.offset * A.sin(-c), y: -P.ecliptic.offset * A.cos(c) };
  near(Math.hypot(sp.x - cp.x, sp.y - cp.y), P.ecliptic.r, 2e-4, 'Sun on the ecliptic ring'); near(readAltitude({ x: 0, y: 0 }, lat), Math.abs(lat), 1e-6, 'the pin is the pole');
}
// Orientation, as on a northern astrolabe: noon at the top, west on the right, turning clockwise.
assert.ok(P.point(30, 0, 1).x > 0 && P.point(0, 0, 1).y < 0 && P.grid(5, 270, 21).x > 0 && P.grid(5, 90, 21).x < 0 && P.grid(5, 270, -21).x < 0);
for (const lat of [-90, -45, 0, 45, 90]) for (const [h, d] of [[10, 5], [200, -40], [359, 70]]) { const a = A.horizon(h, d, lat), b = A.fromHorizon(a.alt, a.az, lat); near(b.dec, d, 1e-7, 'inverse'); if (Math.abs(lat) < 90) angle(b.hour, h, 1e-7, 'inverse'); }
near(A.towards({ alt: 0, az: 10 }, { alt: 0, az: 40 }), 90, 1e-9, 'right of'); near(A.towards({ alt: 10, az: 10 }, { alt: 40, az: 10 }), 0, 1e-9, 'above');

/* 9. The catalogue: complete, in range, mansions in ecliptic order. */
assert.ok(stars.length >= 330 && stars.every(s => s.ra >= 0 && s.ra < 360 && Math.abs(s.dec) <= 90 && s.mag > -1.6 && s.mag < 7));
assert.equal(mansions.length, 28); assert.equal(names.length, 47);
const tilt = A.obliquity(0), lonOf = (ra, dec) => A.norm(A.atan2(A.sin(ra) * A.cos(tilt) + A.tan(dec) * A.sin(tilt), A.cos(ra)));
const lons = mansions.map(m => lonOf(m[3], m[4])); lons.forEach((l, i) => { const step = A.norm(lons[(i + 1) % 28] - l); assert.ok(step > 1 && step < 32, `mansion ${i + 1} to ${i + 2}: ${step}`); });
for (const [, , lines] of groups) for (const line of lines) assert.ok(line.every(i => stars[i]));
console.log('PASS', readings, 'astrolabe readings. Largest differences from the published values:'); for (const k in worst) console.log('  ' + k.padEnd(28), worst[k].toPrecision(2));
