/* node src/features/rihla/rihla.test.mjs (from app/): every computed answer, coordinate, date and source on the five roads. */
import assert from 'node:assert/strict';
import * as g from './geo.ts';
import { PLACES, ROUTES, legs, place } from './routes.ts';
import sources from './sources.ts';
import { BOX, LAND } from './coast.ts';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => next(/^\.\/(battuta|hajj|paper|monsoon|books)$/.test(s) ? s + '.ts' : s, c) });

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} is not within ${tol} of ${b}`);
const ymd = (...h) => { const c = g.hijriToCivil(...h); return `${c.y}-${c.m}-${c.d}`; };

// Calendars, against dates the sources give in both.
assert.equal(ymd(1, 1, 1), '622-7-16'); assert.equal(ymd(725, 7, 2), '1325-6-14'); assert.equal(ymd(753, 1, 1), '1352-2-18'); assert.equal(ymd(756, 12, 3), '1355-12-9'); assert.equal(ymd(734, 1, 1), '1333-9-12');
near(g.hijriJd(726, 10, 1), g.civilJd(1326, 9, 1), 1, 'the Damascus caravan leaves'); near(g.hijriJd(361, 9, 7), g.civilJd(972, 6, 22), 1, 'first Friday at al-Azhar');
for (let y = 1; y < 1500; y += 7) for (const m of [1, 6, 12]) { const c = g.hijriToCivil(y, m, 10); assert.equal(g.civilJd(c.y, c.m, c.d, c.y < 1583), g.hijriJd(y, m, 10)); near(g.ahToCe(y + (m - 1) / 12), c.y + (c.m - 1) / 12, .15, 'the ruler agrees with the calendar'); near(g.ceToAh(g.ahToCe(y)), y, 1e-9, 'ruler inverse'); }
assert.equal(g.hijriToCivil(319, 1, 1).y, 931); assert.equal(g.hijriToCivil(319, 12, 10).y, 931); assert.equal(g.hijriToCivil(319, 12, 29).y, 932); // only the last days fall in 932

// Star, projection, distance.
near(g.poleGap(1325), 4.4, .1, 'pole star in 1325'); near(g.poleGap(2000), .736, .01, 'pole star now');
for (const p of Object.values(PLACES)) { const [x, y] = g.project([p[0], p[1]]), q = g.unproject(x, y); near(q[0], p[0], 1e-9, p[2]); near(q[1], p[1], 1e-9, p[2]); }
near(g.km(place('makkah'), place('madinah')), 340, 10, 'Makkah to Madinah'); near(g.km(place('baghdad'), place('cairo')), 1290, 40, 'Baghdad to Cairo');

// Winds against the Rasulid almanac and the seasons the travellers describe.
const months = line => Array.from({ length: 12 }, (_, i) => i + 1).filter(m => g.sail(m, line) === 'fair');
const story = {}; for (const r of ROUTES) Object.assign(story, (await r.load()).default);
assert.deepEqual(months(story['b-kilwa'].ask.line), [1, 2, 3, 11, 12]); assert.deepEqual(months(story['m-aden'].ask.line), [5, 8, 9]); assert.deepEqual(months(story['m-guangzhou'].ask.line), [1, 2, 3, 11, 12]);
assert.equal(g.sail(7, story['m-aden'].ask.line), 'gale');

// Coast: inside the pack's two-character range, and the ports are by the sea.
const A = '!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}', shore = [];
for (const ring of LAND.split(' ')) { let x = 0, y = 0, i = 0; const take = () => { if (ring[i] !== '~') return A.indexOf(ring[i++]) - 44; const v = A.indexOf(ring[i + 1]) * 89 + A.indexOf(ring[i + 2]) - 3960; i += 3; return v; }; while (i < ring.length) { x += take(); y += take(); assert.ok(Number.isFinite(x + y)); shore.push([BOX.s + y / BOX.q, BOX.w + x / BOX.q]); } }
assert.ok(shore.every(([a, b]) => a >= -48.1 && a <= 81.1 && b >= -26.1 && b <= 180.1));
for (const id of ['tangier', 'kilwa', 'calicut', 'aydhab', 'aqaba', 'jiddah', 'mahdia', 'siraf', 'muscat', 'kollam', 'malacca', 'mangalore', 'aden', 'zaytun']) near(Math.min(...shore.map(p => g.km(p, place(id)))), 0, 75, id + ' is on the coast');

let count = 0; const bad = [], ok = (v, m) => { if (!v) bad.push(m); }; const kinds = new Set(), ids = new Set(), used = new Set();
for (const r of ROUTES) r.stops.forEach((s, i) => {
  count++; assert.ok(!ids.has(s.id), s.id); ids.add(s.id); assert.ok(PLACES[s.at], s.at); const t = story[s.id]; assert.ok(t, `no story for ${s.id}`);
  const words = t.text.split(/\s+/).length; assert.ok(words >= 50 && words <= 100, `${s.id}: ${words} words`);
  assert.ok(t.src.length && t.src.every(x => (used.add(x), sources[x])), `${s.id}: sources ${t.src}`); assert.ok(t.ask.learn.length > 60 && t.ask.q.length > 20);
  assert.ok(!/journey|unlock|elevate|TODO/i.test(t.text + t.ask.learn + t.ask.q), s.id + ': house style');
  if (i && s.line) { const roads = legs(r, i); assert.ok(roads.length); for (const road of roads) { assert.deepEqual(road.at(-1).line.at(-1), place(s.at)); for (const part of road) { assert.ok(part.line.length > 1); assert.ok('LST'.includes(part.mode)); for (const [a, b] of part.line) assert.ok(a > -40 && a < 60 && b > -25 && b < 135, `${s.id}: ${a}, ${b}`); } } }
  const a = t.ask, here = place(s.at); kinds.add(a.k);
  if (a.k === 'pick') { assert.equal(a.a.filter(o => o[2]).length, 1, s.id); assert.ok(a.a.length > 2 && a.a.every(o => o[1].length > 25)); }
  if (a.k === 'order') { assert.ok(a.a.length > 3); const y = a.a.map(o => +(o[1].match(/^\d{3,4}/)?.[0] ?? NaN)); y.forEach((v, n) => { if (n && v && y[n - 1] && /\d{3}/.test(a.a[n][1])) assert.ok(v >= y[n - 1] || s.id === 'l-cairo', `${s.id}: ${y}`); }); }
  if (a.k === 'date') { const ce = a.from === 'ah' ? g.hijriToCivil(a.year, a.month ?? 6, 15).y : a.year, ah = a.from === 'ah' ? a.year : Math.floor(g.ceToAh(a.year + .6)); assert.ok(a.learn.includes(String(ce)) || a.learn.includes(String(ah)), `${s.id}: ${ce} / ${ah}`); }
  if (a.k === 'moon') { const m = g.monthOf(...a.find), c = g.hijriToCivil(...a.find); assert.ok(a.learn.includes(`${g.MONTHS[m - 1]} ${c.y}`), `${s.id}: ${g.MONTHS[m - 1]} ${c.y}`); assert.ok(a.q.includes(g.MONTHS[g.monthOf(...a.know) - 1]), s.id); }
  if (a.k === 'star') { const said = +a.learn.match(/([\d.]+)(½)?°/)[1] + (/½°/.test(a.learn.match(/[\d.]+½?°/)[0]) ? .5 : 0); near(said, here[0], .6, s.id + ' latitude'); }
  if (a.k === 'measure') { const d = g.km(place(a.from), place(a.to)), said = +a.learn.match(/([\d,]+) km/)[1].replace(',', ''); near(said, d, d * .03, s.id); assert.ok(a.max > d * 1.3 && a.max < d * 4, s.id + ' range'); }
  if (a.k === 'pin') assert.ok(a.tol >= 250 && a.tol <= 450);
  if (a.k === 'water') { const n = g.fewest(a.wells, a.carry); assert.equal(n, 3); assert.equal(g.dry(a.wells, [1, 3, 4], a.carry), -1); assert.equal(g.dry(a.wells, [1, 2, 4], a.carry), -1); assert.equal(g.dry(a.wells, [1, 2, 3], a.carry), 5); assert.ok(g.dry(a.wells, [2, 4], a.carry) > 0);
    const at = [[32.03, 44.4], [30.63, 43.85], [29.625, 43.613], [29.399, 43.562], [28.481, 43.33], [27.12, 42.52]]; let sum = 0; a.wells.forEach((w, n2) => { if (n2) sum += g.km(at[n2 - 1], at[n2]); near(w.km, sum, 4, w.name); }); }
});
assert.deepEqual(bad, []); assert.ok(count >= 40); assert.ok(kinds.size >= 5); assert.deepEqual(Object.keys(sources).filter(k => !used.has(k)), [], 'a source nobody uses');
let line = 0; ROUTES[0].stops.forEach((_, i) => legs(ROUTES[0], i).flat().forEach(l => { line += g.lengthKm(l.line); })); near(line, 74000, 1500, 'Ibn Battuta’s line');
console.log(`rihla: ${count} stops, ${kinds.size} kinds of question, ${used.size} sources, all consistent`);
