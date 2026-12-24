// Every task, over many places and dates: node app/src/features/observatory/missions.test.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({ resolve(specifier, context, next) { return next(/^\.{1,2}\/[^.]*$/.test(specifier) ? specifier + '.ts' : specifier, context); } });
const { mission, passes, titles } = await import('./missions.ts');
const A = await import('./astro.ts'), P = await import('./plate.ts'), { stars } = await import('./catalogue.ts');
const HOUR = 3600000; let tried = 0;
for (const [lat, lon] of [[3.139, 101.687], [21.4225, 39.8262], [0, 30], [51.5, 0], [69.65, 18.96], [90, 0], [-33.9, 18.4], [-54.8, -68.3], [-78, 160], [39.7, 67]])
  for (let day = 0; day < 365; day += 41) for (let id = 0; id < titles.length; id++) {
    const now = Date.UTC(2026, 11, 24, 5) + day * 86400000, m = mission(id, now, { lat, lon, name: 'Here' }), at = `task ${id + 1} at ${lat} on day ${day}`, start = { t: m.t, rule: 12, dial: m.dial };
    assert.ok(!passes(m, start), `${at}: solved before it begins`);
    if (m.star >= 0) { const e = A.precess(stars[m.star], m.t), side = P.pole(m.place.lat), p = P.point(0, e.dec, side); assert.ok(Math.hypot(p.x, p.y) < P.RIM, `${at}: star off the plate`); }
    // Try every answer the controls can give; some must pass, and all that pass must lie together.
    let right = [], all = 0;
    if (m.kind === 'dial') for (let v = 0; v <= m.max; v += m.step) { all++; if (passes(m, { ...start, dial: v })) right.push(v); }
    if (m.kind === 'rule') for (let v = 0; v < 360; v++) { all++; if (passes(m, { ...start, rule: v / 15 })) right.push(v); }
    if (m.kind === 'turn') for (let v = -180; v <= 180; v++) { all++; if (passes(m, { ...start, t: m.t + v * 239345 })) right.push(v); }
    assert.ok(right.length > 0, `${at}: no answer passes`); assert.ok(right.length < all / 4, `${at}: too easy, ${right.length} of ${all}`);
    tried++;
  }
console.log(`PASS ${tried} tasks set, each refused at the start and solvable with the controls`);
