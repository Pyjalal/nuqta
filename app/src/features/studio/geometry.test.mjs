import assert from 'node:assert/strict';
import { lessons, resolve, onGeo, stateAt, starOutline, dist, pt, symmetrize, images, canon, rescale, crossings, orbitGrid, wedgeGrid, designMarkup, latticeCover, starter, clipLine } from './geometry.ts';

const near = (a, b, label, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${label}: ${a} != ${b}`);
assert.equal(lessons.length, 6);
for (const l of lessons) {
  const known = new Set(l.given.points);
  const shapes = l.given.shapes.map(s => resolve(l, s));
  for (const id of known) assert.ok(l.points[id], `${l.id}: given ${id}`);
  l.steps.forEach((st, si) => {
    const tag = `${l.id} step ${si + 1}`;
    assert.ok(st.say && st.why, `${tag}: copy`);
    const first = st.draws[0].s;
    assert.deepEqual(st.taps, first.k === 'c' ? [first.c, first.t] : [first.a, first.b], `${tag}: taps match the first shape`);
    for (const id of st.taps) assert.ok(known.has(id), `${tag}: tap ${id} must already be constructed`);
    for (const d of st.draws) {
      const ids = d.s.k === 'c' ? [d.s.c, d.s.t] : [d.s.a, d.s.b];
      for (const id of ids) assert.ok(known.has(id), `${tag}: ${id} used before it exists`);
      const g = resolve(l, d.s);
      if (g.k === 'c') { assert.ok(g.r > 1, `${tag}: radius`); for (const id of d.s.near ?? []) assert.ok(onGeo(g, l.points[id].p), `${tag}: arc near ${id} is on its circle`); }
      shapes.push(g);
      for (const id of d.rev ?? []) {
        const p = l.points[id].p;
        assert.ok(!known.has(id), `${tag}: ${id} revealed twice`);
        assert.ok(onGeo(g, p), `${tag}: ${id} lies on the shape that reveals it`);
        assert.ok(shapes.filter(s => onGeo(s, p)).length >= 2, `${tag}: ${id} is an intersection`);
        for (const k of known) assert.ok(dist(l.points[k].p, p) > 1, `${tag}: ${id} is a new point`);
        known.add(id);
      }
    }
  });
  const { known: end } = stateAt(l, l.steps.length);
  assert.equal(end.length, known.size, `${l.id}: stateAt agrees`);
  const figs = shapes.filter(s => s.k === 'l' && !s.ext);
  const fillN = l.fill.length / 2;
  l.fill.forEach((p, i) => {
    if (i % 2 === 0) assert.ok(end.some(id => dist(l.points[id].p, p) < 1e-6), `${l.id}: star tip ${i} is a constructed point`);
    else assert.ok(figs.filter(s => onGeo(s, p, 1e-6)).length >= 2, `${l.id}: inner corner ${i} is where two figure lines cross`);
  });
  assert.ok(fillN >= 5);
  const { a, b } = l.tile, det = a.x * b.y - a.y * b.x;
  assert.ok(Math.abs(det) > 1000, `${l.id}: lattice`);
  for (const v of [a, b, pt(a.x - b.x, a.y - b.y)]) assert.ok(Math.hypot(v.x, v.y) > 150, `${l.id}: neighbours do not coincide`);
}
// Edge-to-edge lessons: half of each lattice vector is the midpoint of a figure edge, or a touching tip.
for (const id of ['khatam', 'hexagon', 'rosette', 'decagon']) {
  const l = lessons.find(x => x.id === id), figs = stateAt(l, l.steps.length).shapes.filter(s => s.fig).map(s => s.g);
  for (const v of [l.tile.a, l.tile.b]) {
    const m = pt(v.x / 2, v.y / 2);
    assert.ok(figs.some(g => dist(pt((g.a.x + g.b.x) / 2, (g.a.y + g.b.y) / 2), m) < 1e-6), `${id}: tiles share an edge`);
  }
}
{
  const l = lessons.find(x => x.id === 'breath');
  for (const v of [l.tile.a, l.tile.b]) assert.ok(Object.values(l.points).some(q => dist(q.p, pt(v.x / 2, v.y / 2)) < 1e-6), 'breath: stars touch tip to tip');
  const p = lessons.find(x => x.id === 'pentagon');
  for (const v of [p.tile.a, p.tile.b]) assert.ok(Math.hypot(v.x, v.y) >= 200, 'pentagons do not overlap');
  const P = id => p.points[id].p;
  near(dist(P('O'), P('N')), 100 * (Math.sqrt(5) - 1) / 2, 'ON is the golden section');
  near(dist(P('B'), P('N')), 200 * Math.sin(Math.PI / 5), 'BN is the pentagon side');
  near(dist(P('B'), P('H')) / dist(P('B'), P('G')), (1 + Math.sqrt(5)) / 2, 'diagonal / side = phi');
  const d = lessons.find(x => x.id === 'decagon');
  near(dist(d.points.A.p, d.points.B.p), 100 * (Math.sqrt(5) - 1) / 2, 'decagon side');
}
near(starOutline(8, 2, 100, 0)[1].x, 100 * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8) * Math.cos(Math.PI / 8), 'octagram inner radius');
{ const [p, q] = clipLine(pt(0, 0), pt(1, 1), 180); near(p.x, -180, 'clip'); near(q.y, 180, 'clip'); }
assert.ok(latticeCover(pt(200, 0), pt(0, 200), 1000, 600, 100).length >= 15);

// Free studio
for (const n of [6, 8, 10, 12]) {
  assert.equal(images(pt(10, -40), n).length, 2 * n);
  const grid = orbitGrid(n);
  for (const p of wedgeGrid(n)) for (const q of images(p, n)) assert.ok(grid.some(g => dist(g, q) < 0.01), `grid closed under D${n}`);
  const segs = symmetrize(starter(n), n), keys = new Set(segs.map(s => s.map(v => Math.round(v * 10)).join()));
  const r = 2 * Math.PI / n;
  for (const s of segs) {
    const t = [s[0] * Math.cos(r) - s[1] * Math.sin(r), s[0] * Math.sin(r) + s[1] * Math.cos(r), s[2] * Math.cos(r) - s[3] * Math.sin(r), s[2] * Math.sin(r) + s[3] * Math.cos(r)];
    const k1 = t.map(v => Math.round(v * 10)).join(), k2 = [t[2], t[3], t[0], t[1]].map(v => Math.round(v * 10)).join();
    assert.ok([...keys].some(k => { const a = k.split(',').map(Number), b1 = k1.split(',').map(Number), b2 = k2.split(',').map(Number); return a.every((v, i) => Math.abs(v - b1[i]) <= 1) || a.every((v, i) => Math.abs(v - b2[i]) <= 1); }), `D${n}: rotation maps the pattern onto itself`);
  }
  const c = canon([100, 100, 120, 60], n), again = symmetrize([c], n).length, orig = symmetrize([[100, 100, 120, 60]], n).length;
  assert.equal(again, orig, `canon keeps the orbit for D${n}`);
}
{
  const moved = rescale(starter(8), 8, 12), back = rescale(moved, 12, 8), s8 = starter(8);
  back.forEach((s, i) => s.forEach((v, j) => near(v, s8[i][j], 'rescale round trip', 0.05)));
  const xs = crossings([[-10, 0, 10, 0], [0, -10, 0, 10], [-10, 5, 10, 5]]);
  assert.equal(xs.length, 2, 'two crossings');
  near(xs[0].sin, 1, 'perpendicular crossing');
  const v = [0, -10, 0, 10];
  assert.notDeepEqual(xs[0].over === xs[1].over ? 'same' : 'alternate', 'same', 'over and under alternate along the vertical strand');
  assert.ok(xs.some(x => x.over.join() === v.join()) && xs.some(x => x.over.join() !== v.join()));
  assert.equal(crossings([[0, 0, 10, 0], [10, 0, 10, 10]]).length, 0, 'joined ends are not crossings');
  const svg = designMarkup({ n: 8, segs: starter(8), width: 8, border: 1.5, interlace: true, palette: 2 });
  assert.ok(svg.includes('#3FC1C0') && svg.includes('stroke-linecap="butt"'));
}
console.log('studio geometry: all tests passed');
