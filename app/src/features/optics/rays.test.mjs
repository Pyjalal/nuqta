import assert from 'node:assert/strict';
import { trace, refract, reflect, refractiveIndex, surfaces, createElement, WAVELENGTHS } from './rays.ts';
import { missions } from './missions.ts';
const near = (a, b, tol, label) => assert.ok(Math.abs(a - b) <= tol, `${label}: ${a} != ${b}`);
const rad = d => d * Math.PI / 180;

// Sellmeier indices against the SCHOTT catalogue values at the d line.
near(refractiveIndex('N-BK7', 587.56), 1.5168, 2e-4, 'N-BK7 nd');
near(refractiveIndex('N-SF11', 587.56), 1.78472, 2e-4, 'N-SF11 nd');
assert.ok(refractiveIndex('N-BK7', 486.1) > refractiveIndex('N-BK7', 656.3), 'normal dispersion');

// Snell's law, exactly, at many angles; and total internal reflection past the critical angle.
for (const i of [0, 10, 25, 40, 60, 80]) {
  const o = refract(Math.sin(rad(i)), Math.cos(rad(i)), 0, -1, 1, 1.5);
  assert.equal(o.tir, false);
  near(Math.sin(rad(i)), 1.5 * Math.abs(o.dx), 1e-12, `Snell at ${i} degrees`);
  near(Math.hypot(o.dx, o.dy), 1, 1e-12, 'unit direction');
}
const crit = Math.asin(1 / 1.5) * 180 / Math.PI;
assert.equal(refract(Math.sin(rad(crit - .5)), Math.cos(rad(crit - .5)), 0, 1, 1.5, 1).tir, false, 'below critical');
const t = refract(Math.sin(rad(crit + .5)), Math.cos(rad(crit + .5)), 0, 1, 1.5, 1);
assert.equal(t.tir, true, 'above critical');
near(t.dy, -Math.cos(rad(crit + .5)), 1e-12, 'TIR reflects');
const m = reflect(Math.cos(rad(30)), Math.sin(rad(30)), -1, 0);
near(m.dx, -Math.cos(rad(30)), 1e-12, 'mirror x'); near(m.dy, Math.sin(rad(30)), 1e-12, 'mirror y');

// Bench traces: a straight beam, equal angles at a mirror, a measured index in glass.
let r = trace([createElement('beam', 'b', 100, 200, 0, 20), createElement('screen', 's', 600, 200)]);
assert.equal(r.hits.length, 41); assert.ok(r.hits.every(h => Math.abs(h.position - h.sourceY) < 1e-9), 'straight lines');
r = trace([createElement('beam', 'b', 100, 300, 0, 10), createElement('mirror', 'm', 500, 300, 20)]);
near(r.events[0].incomingAngle, 20, 1e-9, 'incidence'); near(r.events[0].outgoingAngle, 20, 1e-9, 'reflection');
r = trace([createElement('beam', 'b', 100, 200, 30, 10), createElement('glass', 'g', 400, 380, 0, 200)]);
const e = r.events.find(v => v.kind === 'refract' && v.n1 === 1);
near(Math.sin(rad(e.incomingAngle)) / Math.sin(rad(e.outgoingAngle)), refractiveIndex('N-BK7', 587.6), 1e-9, 'Ibn Sahl ratio');
// A parallel glass block returns the beam to its original direction.
const exit = r.events.find(v => v.kind === 'refract' && v.n1 > 1);
near(exit.outgoingAngle, 30, 1e-9, 'parallel block');

// Lens outlines are closed, so their rays always find an exit surface.
for (const type of ['converging', 'diverging', 'glass', 'prism']) {
  const s = surfaces(createElement(type, 'x', 450, 260, 17));
  const end = p => p.kind === 'seg' ? [[p.ax, p.ay], [p.bx, p.by]] : [[p.cx + p.r * Math.cos(p.a0), p.cy + p.r * Math.sin(p.a0)], [p.cx + p.r * Math.cos(p.a1), p.cy + p.r * Math.sin(p.a1)]];
  s.forEach((p, i) => { const a = end(p)[1], b = end(s[(i + 1) % s.length])[0]; near(Math.hypot(a[0] - b[0], a[1] - b[1]), 0, 1e-6, `${type} closed outline`); });
}
// Converging lens forms a real inverted image near the thin-lens prediction; diverging lens spreads a beam.
const lensImage = x => trace([createElement('point', 'p', 150, 260, 0, 40), createElement('converging', 'l', 420, 260, 0, 60), createElement('screen', 's', x, 260, 0, 300)]).screens.s.image;
const blurs = [600, 680, 760, 840].map(x => lensImage(x).blur);
assert.ok(blurs[2] < blurs[0] && blurs[2] < blurs[3], `lens focus ${blurs}`);
assert.ok(lensImage(760).magnification < -.8, 'real image is inverted');
const spot = type => trace([createElement('beam', 'b', 100, 260, 0, 60), createElement(type, 'l', 400, 260), createElement('screen', 's', 700, 260, 0, 400)]).screens.s.spread;
assert.ok(spot('diverging') > spot('glass'), 'diverging lens spreads light');
// Dispersion: blue deviates more than red, towards the prism's base (down the bench).
r = trace([createElement('beam', 'b', 110, 400, -35, 4), createElement('prism', 'p', 430, 260, 0, 160), createElement('screen', 's', 780, 260, 0, 500)]);
const c = Object.fromEntries(r.screens.s.colours.map(x => [x.wavelength, x.mean]));
assert.ok(c[WAVELENGTHS[0]] > c[WAVELENGTHS[1]] && c[WAVELENGTHS[1]] > c[WAVELENGTHS[2]], 'blue bends most');

// Every mission starts unsolved and is solved by the arrangement its hint describes.
const answers = {
  straight: { 'hole-b': { y: 260 } }, camera: { hole: { y: 260 } }, angles: { mirror: { angle: 24 } }, focus: { screen: { x: 640 } },
  sahl: {}, trap: { prism: { angle: 0 } }, split: { lamp: { y: 400, angle: -35 } }, lens: { screen: { x: 756 } },
};
const ledgers = {
  angles: [{ number: 1, element: 'Flat mirror', incidence: 0, outgoing: 0, kind: 'reflect', hits: 0 }, { number: 2, element: 'Flat mirror', incidence: 24, outgoing: 24, kind: 'reflect', hits: 41 }],
  sahl: [{ number: 1, element: 'Glass block', incidence: 25, outgoing: 16.2, kind: 'refract', hits: 0, ratio: 1.517 }, { number: 2, element: 'Glass block', incidence: 40, outgoing: 25, kind: 'refract', hits: 0, ratio: 1.517 }],
};
assert.equal(missions.length, 8);
for (const mission of missions) {
  const start = mission.setup();
  assert.equal(mission.solved(start, trace(start), []), false, `${mission.id} starts unsolved`);
  const bench = start.map(x => ({ ...x, ...(answers[mission.id][x.id] ?? {}) }));
  assert.equal(mission.solved(bench, trace(bench), ledgers[mission.id] ?? []), true, `${mission.id} is solvable`);
}
const busy = missions[7].setup(), t0 = performance.now();
for (let i = 0; i < 30; i++) trace(busy.map(x => ({ ...x, x: x.x + i })));
console.log(`rays: all tests passed (${((performance.now() - t0) / 30).toFixed(1)} ms per trace)`);
