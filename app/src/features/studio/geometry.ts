// Girih Studio geometry. Every coordinate is computed; nothing is eyeballed.
// Lesson boards use a view of [-VIEW, VIEW] with the base circle radius 100.
export type Pt = { x: number; y: number };
export const VIEW = 180;
const RAD = Math.PI / 180, S3 = Math.sqrt(3), S5 = Math.sqrt(5);
export const pt = (x: number, y: number): Pt => ({ x, y });
export const polar = (r: number, deg: number): Pt => pt(r * Math.cos(deg * RAD), r * Math.sin(deg * RAD));
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const f = (n: number) => String(Math.round(n * 100) / 100);

export type Shape = { k: 'c'; c: string; t: string; near?: string[] } | { k: 'l'; a: string; b: string; ext?: boolean };
export type Draw = { s: Shape; rev?: string[] };
export type Step = { taps: string[]; draws: Draw[]; say: string; why: string };
export type Lesson = {
  id: string; title: string; ar: string; subtitle: string;
  idea: { name: 'Symmetry' | 'Rotation' | 'Tessellation' | 'Ratio'; text: string };
  found?: string; payoff: string;
  points: Record<string, { p: Pt; about: string }>;
  given: { points: string[]; shapes: Shape[] };
  steps: Step[];
  fill: Pt[];
  tile: { a: Pt; b: Pt };
};

const circ = (c: string, t: string, near?: string[], rev?: string[]): Draw => ({ s: { k: 'c', c, t, near }, rev });
const ext = (a: string, b: string, rev?: string[]): Draw => ({ s: { k: 'l', a, b, ext: true }, rev });
/** Star polygon {n/k} through the ids in order; k = 1 is the plain polygon. Compounds are drawn one ring after another. */
export function star(ids: string[], k: number): Draw[] {
  const out: Draw[] = [], seen = new Set<number>();
  for (let s = 0; s < ids.length; s++) {
    if (seen.has(s)) continue;
    let i = s;
    do { seen.add(i); const j = (i + k) % ids.length; out.push({ s: { k: 'l', a: ids[i], b: ids[j] } }); i = j; } while (i !== s);
  }
  return out;
}
/** Outline of the star {n/k} with tips at radius r, the first tip at deg0. */
export function starOutline(n: number, k: number, r: number, deg0: number): Pt[] {
  const inner = r * Math.cos(k * Math.PI / n) / Math.cos((k - 1) * Math.PI / n), out: Pt[] = [];
  for (let i = 0; i < n; i++) { out.push(polar(r, deg0 + 360 * i / n), polar(inner, deg0 + 180 / n + 360 * i / n)); }
  return out;
}
const ring = (labels: string, r: number, deg0: number, step: number) =>
  Object.fromEntries([...labels].map((l, i) => [l, polar(r, deg0 + step * i)]));
type Raw = Record<string, Pt>;
const describe = (raw: Raw, about: Record<string, string>, fallback: string) =>
  Object.fromEntries(Object.entries(raw).map(([id, p]) => [id, { p, about: about[id] ?? fallback }]));

const O = pt(0, 0);
const cross: Raw = { O, A: pt(100, 0), C: pt(-100, 0), P: pt(0, -100 * S3), Q: pt(0, 100 * S3), B: pt(0, -100), D: pt(0, 100) };
const crossAbout: Record<string, string> = {
  O: 'the centre', A: 'the first point on the line', C: 'where the circle crosses the line on the far side',
  P: 'the upper crossing of the two large arcs', Q: 'the lower crossing of the two large arcs',
  B: 'the top of the circle', D: 'the bottom of the circle',
};
const crossSteps = (why: string): Step[] => [
  { taps: ['O', 'A'], draws: [circ('O', 'A', undefined, ['C'])], say: 'Put the compass needle on O, open it to A and draw the circle.', why },
  { taps: ['A', 'C'], draws: [circ('A', 'C', ['P', 'Q'])], say: 'Needle on A, open the compass to C, and draw an arc above and below.', why: 'Two arcs of the same radius from both ends of a line cross on the line that cuts it in half at a right angle.' },
  { taps: ['C', 'A'], draws: [circ('C', 'A', ['P', 'Q'], ['P', 'Q'])], say: 'Now needle on C, open to A, and draw the matching arcs.', why: 'P and Q are each the same distance from A as from C.' },
  { taps: ['P', 'Q'], draws: [ext('P', 'Q', ['B', 'D'])], say: 'Lay the straightedge through P and Q.', why: 'This line is perpendicular to the first. The circle is now cut into four equal quarters at A, B, C and D.' },
];

const khatam: Lesson = {
  id: 'khatam', title: 'Eight-fold star', ar: 'خاتم', subtitle: 'Two squares, one seal',
  idea: { name: 'Symmetry', text: 'Turn this star by 45 degrees and it lands on itself. Fold it along any of its eight mirror lines and the halves match. Eight turns and eight mirrors: that is 8-fold symmetry, and it is why the star feels calm.' },
  found: 'Khatam is Arabic for a seal. The star of two squares is one of the most common shapes in Islamic geometric art.',
  payoff: 'Octagons meet edge to edge and leave small squares between them, so the stars can run on forever.',
  points: describe({ ...cross, E: pt(100, -100), F: pt(-100, -100), G: polar(100, -45), H: polar(100, -135), I: polar(100, 135), J: polar(100, 45) },
    { ...crossAbout, E: 'where the arcs from A and B cross', F: 'where the arcs from B and C cross' }, 'where a diagonal meets the circle'),
  given: { points: ['O', 'A'], shapes: [{ k: 'l', a: 'O', b: 'A', ext: true }] },
  steps: [
    ...crossSteps('Every point of the star will sit on this circle, so all eight tips are the same distance from O.'),
    { taps: ['A', 'O'], draws: [circ('A', 'O', ['E'])], say: 'Needle on A, open to O, and draw a short arc out past the corner between A and B.', why: 'This arc holds every point that is one radius away from A.' },
    { taps: ['B', 'O'], draws: [circ('B', 'O', ['E', 'F'], ['E'])], say: 'Needle on B, open to O, and draw arcs to the left and the right.', why: 'E is one radius from A and one radius from B, so it sits on the line that halves the angle between them.' },
    { taps: ['C', 'O'], draws: [circ('C', 'O', ['F'], ['F'])], say: 'Needle on C, open to O, and cross the arc from B.', why: 'F does the same job for the quarter between B and C.' },
    { taps: ['E', 'O'], draws: [ext('E', 'O', ['G', 'I'])], say: 'Lay the straightedge from E through O.', why: 'This diagonal halves two right angles at O, marking G and I on the circle.' },
    { taps: ['F', 'O'], draws: [ext('F', 'O', ['H', 'J'])], say: 'Lay the straightedge from F through O.', why: 'Now the circle is cut into eight equal parts of 45 degrees each.' },
    { taps: ['A', 'B'], draws: star(['A', 'B', 'C', 'D'], 1), say: 'Join A to B. The other sides of the square follow.', why: 'Joining every second point of the eight makes a square.' },
    { taps: ['G', 'H'], draws: star(['G', 'H', 'I', 'J'], 1), say: 'Join G to H to draw the second square.', why: 'The second square is the first turned by 45 degrees. Together they make the eight-pointed star.' },
    { taps: ['A', 'G'], draws: star(['A', 'G', 'B', 'H', 'C', 'I', 'D', 'J'], 1), say: 'Join A to G, and the octagon closes around the star.', why: 'The octagon is the shape that lets this star repeat across a wall.' },
  ],
  fill: starOutline(8, 2, 100, 0),
  tile: { a: polar(200 * Math.cos(22.5 * RAD), 22.5), b: polar(200 * Math.cos(22.5 * RAD), 112.5) },
};

const hexagon: Lesson = {
  id: 'hexagon', title: 'Six-fold star', ar: 'نجمة سداسية', subtitle: 'The radius walks round',
  idea: { name: 'Tessellation', text: 'Hexagons cover a floor with no gaps because three corners of 120 degrees make a full turn of 360. Among regular shapes only triangles, squares and hexagons can tile alone.' },
  payoff: 'Each hexagon shares its sides with six neighbours, and the stars inside sit edge to edge like a honeycomb.',
  points: describe({ O, ...ring('AFEDCB', 100, 0, 60) }, {
    O: 'the centre', A: 'the first point on the circle', B: 'where the arc from A crosses the circle above',
    F: 'where the arc from A crosses the circle below', C: 'the point the arc from B marks', D: 'the point opposite A', E: 'the fifth of the six points',
  }, 'a point on the circle'),
  given: { points: ['O', 'A'], shapes: [] },
  steps: [
    { taps: ['O', 'A'], draws: [circ('O', 'A')], say: 'Put the compass needle on O, open it to A and draw the circle.', why: 'All six points of the star will lie on this circle.' },
    { taps: ['A', 'O'], draws: [circ('A', 'O', ['B', 'F'], ['B', 'F'])], say: 'Keep the same opening. Needle on A, and draw an arc through O that cuts the circle twice.', why: 'Triangle OAB has three equal sides, each one radius long, so the angle at O is exactly 60 degrees.' },
    { taps: ['B', 'O'], draws: [circ('B', 'O', ['C'], ['C'])], say: 'Move the needle to B and draw the same arc to find C.', why: 'The radius fits around its own circle exactly six times.' },
    { taps: ['C', 'O'], draws: [circ('C', 'O', ['D'], ['D']), circ('D', 'O', ['E'], ['E'])], say: 'Needle on C, and let the compass walk on to D and then E.', why: 'Stepping one opening around the circle finds the six points without measuring a single angle.' },
    { taps: ['A', 'B'], draws: star(['A', 'B', 'C', 'D', 'E', 'F'], 1), say: 'Join A to B. The hexagon follows round.', why: 'Six equal sides and six equal angles of 120 degrees: a regular hexagon.' },
    { taps: ['A', 'C'], draws: star(['A', 'C', 'E'], 1), say: 'Join A to C, skipping one point.', why: 'Every second point gives a triangle with three equal sides.' },
    { taps: ['B', 'D'], draws: star(['B', 'D', 'F'], 1), say: 'Join B to D for the second triangle.', why: 'The second triangle is the first turned by 60 degrees. Overlapped, they make the six-pointed star.' },
  ],
  fill: starOutline(6, 2, 100, 0),
  tile: { a: polar(100 * S3, 30), b: polar(100 * S3, 90) },
};

const rosetteIds = 'ALKJIHGFEDCB';
const rosette: Lesson = {
  id: 'rosette', title: 'Twelve-fold rosette', ar: 'وردة', subtitle: 'Seven circles, twelve points',
  idea: { name: 'Rotation', text: 'Turn the rosette by 30 degrees and every line lands on another. Twelve such turns bring it home. A rosette is one idea repeated by rotation around a centre.' },
  payoff: 'Twelve-sided rosettes touch along their sides and leave small triangles between them.',
  points: describe({ O, ...ring(rosetteIds, 100, 0, 30), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [String(i), polar(100 * S3, 30 - 60 * i)])) }, {
    O: 'the centre', A: 'the first point on the circle', C: 'where the circle around A crosses the first circle', K: 'where the circle around A crosses the first circle',
  }, 'a point on the circle'),
  given: { points: ['O', 'A'], shapes: [] },
  steps: [
    { taps: ['O', 'A'], draws: [circ('O', 'A')], say: 'Put the compass needle on O, open it to A and draw the circle.', why: 'This circle will hold all twelve points of the rosette.' },
    { taps: ['A', 'O'], draws: [circ('A', 'O', undefined, ['C', 'K'])], say: 'Keep the opening. Needle on A, and draw a whole circle through O.', why: 'It crosses the first circle 60 degrees either side of A, at C and K.' },
    {
      taps: ['C', 'O'], say: 'Needle on C and draw another circle. The compass walks on around the ring.',
      why: 'Six circles around the first one, each through O. Their outer crossings, 1 to 6, fall exactly between neighbouring points.',
      draws: [circ('C', 'O', undefined, ['E', '1']), circ('E', 'O', undefined, ['G', '2']), circ('G', 'O', undefined, ['I', '3']), circ('I', 'O', undefined, ['4']), circ('K', 'O', undefined, ['5', '6'])],
    },
    { taps: ['1', 'O'], draws: [ext('1', 'O', ['B', 'H']), ext('2', 'O', ['D', 'J']), ext('3', 'O', ['F', 'L'])], say: 'Lay the straightedge from 1 through O. The lines through 2 and 3 follow.', why: 'Each line halves a 60-degree angle, so the circle is now cut into twelve parts of 30 degrees.' },
    { taps: ['A', 'B'], draws: star([...'ABCDEFGHIJKL'], 1), say: 'Join A to B, and the twelve-sided outline follows.', why: 'The dodecagon is the frame the rosette tiles with.' },
    { taps: ['A', 'F'], draws: star([...'ABCDEFGHIJKL'], 5), say: 'Join A to F, five points along.', why: 'Joining every fifth point draws one unbroken line that visits all twelve points before it returns to A.' },
  ],
  fill: starOutline(12, 5, 100, 0),
  tile: { a: polar(200 * Math.cos(15 * RAD), 15), b: polar(200 * Math.cos(15 * RAD), 75) },
};

const penta = { B: polar(100, -90), G: polar(100, -18), H: polar(100, 54), I: polar(100, 126), J: polar(100, 198) };
const pentagon: Lesson = {
  id: 'pentagon', title: 'Pentagon', ar: 'مخمس', subtitle: 'Hidden in a half',
  idea: { name: 'Ratio', text: 'The distance ON comes out as about 0.618 of the radius, and the diagonal of the pentagon is about 1.618 times its side. Both are the golden ratio, (1 + √5) / 2, which no ruler marking can give exactly but a compass can.' },
  payoff: 'A pentagon cannot tile alone: three corners of 108 degrees leave a 36-degree gap. Here it repeats in rows, and girih makers fill such gaps with other shapes.',
  points: describe({ ...cross, U: polar(100, -60), V: polar(100, 60), M: pt(50, 0), N: pt(50 - 50 * S5, 0), ...penta }, {
    ...crossAbout, U: 'where the arc from A crosses the circle above', V: 'where the arc from A crosses the circle below',
    M: 'the midpoint of OA', N: 'where the arc from M meets the line', B: 'the top of the circle and the first corner of the pentagon',
  }, 'a corner of the pentagon'),
  given: { points: ['O', 'A'], shapes: [{ k: 'l', a: 'O', b: 'A', ext: true }] },
  steps: [
    ...crossSteps('The pentagon will be inscribed in this circle.'),
    { taps: ['A', 'O'], draws: [circ('A', 'O', ['U', 'V'], ['U', 'V'])], say: 'Needle on A, open to O, and cut the circle above and below.', why: 'U and V are each one radius from O and one radius from A.' },
    { taps: ['U', 'V'], draws: [ext('U', 'V', ['M'])], say: 'Lay the straightedge through U and V.', why: 'Points the same distance from O and A lie on the line that halves OA, so it crosses at the midpoint M.' },
    { taps: ['M', 'B'], draws: [circ('M', 'B', ['N'], ['N'])], say: 'Needle on M, open to B, and swing an arc down to the line.', why: 'MB is the long side of a right triangle with sides one half and one, so MB is √5 / 2. Taking away the half leaves ON = (√5 − 1) / 2.' },
    { taps: ['B', 'N'], draws: [circ('B', 'N', ['G', 'J'], ['G', 'J'])], say: 'Needle on B, open to N, and cut the circle on both sides.', why: 'The distance BN is exactly the side of the pentagon that fits this circle.' },
    { taps: ['G', 'B'], draws: [circ('G', 'B', ['H'], ['H']), circ('J', 'B', ['I'], ['I'])], say: 'Needle on G, open to B, and step on to H. Then the same from J.', why: 'The same opening walks the side length around the circle.' },
    { taps: ['B', 'G'], draws: star(['B', 'G', 'H', 'I', 'J'], 1), say: 'Join B to G, and the pentagon follows.', why: 'Five equal sides, five corners of 108 degrees.' },
    { taps: ['B', 'H'], draws: star(['B', 'G', 'H', 'I', 'J'], 2), say: 'Join B to H, skipping one corner, to draw the pentagram.', why: 'Each diagonal is the golden ratio times the side, and the diagonals cut one another in that same ratio.' },
  ],
  fill: starOutline(5, 2, 100, -90),
  tile: { a: pt(210, 0), b: polar(210, 60) },
};

const deca = [...'ABCDEFGHIJ'];
const decagon: Lesson = {
  id: 'decagon', title: 'Ten-fold star', ar: 'نجمة عشرية', subtitle: 'From five to ten',
  idea: { name: 'Ratio', text: 'The side of this decagon is the length ON from the pentagon lesson: about 0.618 of the radius, the golden ratio again. Ten-fold patterns are built from this one proportion.' },
  found: 'Ten-fold girih covers the Darb-i Imam shrine in Isfahan, built in 1453.',
  payoff: 'Decagons share a side with four neighbours. The gaps between them are where girih makers place smaller stars and bow-tie shapes.',
  points: describe({ O, ...Object.fromEntries(deca.map((l, i) => [l, polar(100, -90 + 36 * i)])) }, { O: 'the centre', A: 'a corner of the pentagon', C: 'a corner of the pentagon', E: 'a corner of the pentagon', G: 'a corner of the pentagon', I: 'a corner of the pentagon' }, 'a point opposite a corner of the pentagon'),
  given: { points: ['O', 'A', 'C', 'E', 'G', 'I'], shapes: [{ k: 'c', c: 'O', t: 'A' }] },
  steps: [
    { taps: ['A', 'O'], draws: [ext('A', 'O', ['F'])], say: 'The pentagon corners A, C, E, G and I are ready. Lay the straightedge from A through O.', why: 'A line through the centre meets the circle again exactly opposite, at F.' },
    { taps: ['C', 'O'], draws: [ext('C', 'O', ['H']), ext('E', 'O', ['J']), ext('G', 'O', ['B']), ext('I', 'O', ['D'])], say: 'Now from C through O. The lines through the other corners follow.', why: 'The opposite of each corner falls halfway between two others. Five and five make ten points, 36 degrees apart.' },
    { taps: ['A', 'B'], draws: star(deca, 1), say: 'Join A to B, and the decagon follows.', why: 'Ten equal sides, each about 0.618 of the radius.' },
    { taps: ['A', 'D'], draws: star(deca, 3), say: 'Join A to D, three points along.', why: 'Every third point makes a ten-pointed star in one line. Each tip is 72 degrees, twice the tip of a pentagram.' },
  ],
  fill: starOutline(10, 3, 100, -90),
  tile: { a: pt(200 * Math.cos(18 * RAD), 0), b: polar(200 * Math.cos(18 * RAD), 72) },
};

const breath: Lesson = {
  id: 'breath', title: 'Breath of the Compassionate', ar: 'نفس الرحمن', subtitle: 'Cross and star',
  idea: { name: 'Tessellation', text: 'Only stars are drawn, yet crosses appear between them. In a tiling the spaces are shapes too: the star and the cross need each other to cover the plane.' },
  found: 'Star and cross tiles in lustre-painted ceramic lined walls in Kashan, Iran, in the 13th century.',
  payoff: 'Every star touches four neighbours at its tips. The crosses were never drawn: they are the spaces the stars leave.',
  points: describe({ A: pt(-100, -100), B: pt(100, -100), C: pt(100, 100), D: pt(-100, 100), O, X: pt(0, -100 + 100 * S3), E: pt(0, -100), F: pt(100, 0), G: pt(0, 100), H: pt(-100, 0), I: polar(100, -135), J: polar(100, -45), K: polar(100, 45), L: polar(100, 135) }, {
    A: 'a corner of the tile', B: 'a corner of the tile', C: 'a corner of the tile', D: 'a corner of the tile', O: 'the centre of the tile',
    X: 'where the arcs from A and B cross', E: 'the middle of the top side', G: 'the middle of the bottom side', F: 'the middle of the right side', H: 'the middle of the left side',
  }, 'where the circle crosses a diagonal'),
  given: { points: ['A', 'B', 'C', 'D'], shapes: [{ k: 'l', a: 'A', b: 'B' }, { k: 'l', a: 'B', b: 'C' }, { k: 'l', a: 'C', b: 'D' }, { k: 'l', a: 'D', b: 'A' }] },
  steps: [
    { taps: ['A', 'C'], draws: [ext('A', 'C')], say: 'This square is one tile of the wall. Lay the straightedge from A to C.', why: 'The diagonals of a square are mirror lines of the pattern.' },
    { taps: ['B', 'D'], draws: [ext('B', 'D', ['O'])], say: 'Now from B to D.', why: 'The diagonals cross at O, the centre of the tile.' },
    { taps: ['A', 'B'], draws: [circ('A', 'B', ['X'])], say: 'Needle on A, open to B, and draw an arc inside the tile.', why: 'Arcs of the same radius from both ends of AB will cross on its mirror line.' },
    { taps: ['B', 'A'], draws: [circ('B', 'A', ['X'], ['X'])], say: 'Needle on B, open to A, and cross the first arc.', why: 'X is the same distance from A and from B.' },
    { taps: ['X', 'O'], draws: [ext('X', 'O', ['E', 'G'])], say: 'Lay the straightedge through X and O.', why: 'This line cuts the top and bottom sides exactly in half, at E and G.' },
    { taps: ['O', 'E'], draws: [circ('O', 'E', undefined, ['F', 'H', 'I', 'J', 'K', 'L'])], say: 'Needle on O, open to E, and draw the circle.', why: 'The circle fits inside the square and touches each side at its middle, marking F and H. It crosses the diagonals at I, J, K and L.' },
    { taps: ['E', 'F'], draws: star(['E', 'F', 'G', 'H'], 1), say: 'Join E to F, and the first square follows.', why: 'Its corners are the middles of the sides, where the next tile will meet this one.' },
    { taps: ['I', 'J'], draws: star(['I', 'J', 'K', 'L'], 1), say: 'Join I to J for the second square.', why: 'Two squares make the eight-pointed star. Its side tips touch the edge of the tile.' },
  ],
  fill: starOutline(8, 2, 100, 0),
  tile: { a: pt(200, 0), b: pt(0, 200) },
};

export const lessons: Lesson[] = [khatam, hexagon, rosette, pentagon, decagon, breath];

// ---------- resolving shapes ----------
export type Geo = { k: 'c'; c: Pt; r: number; from: Pt; arcs?: [number, number][] } | { k: 'l'; a: Pt; b: Pt; ext: boolean };
export function resolve(l: Lesson, s: Shape): Geo {
  const P = (id: string) => l.points[id].p;
  if (s.k === 'l') return { k: 'l', a: P(s.a), b: P(s.b), ext: !!s.ext };
  const c = P(s.c), from = P(s.t), r = dist(c, from);
  const span = Math.min(0.42, 36 / r);
  const arcs = s.near?.map(id => { const q = P(id), a = Math.atan2(q.y - c.y, q.x - c.x); return [a - span, a + span] as [number, number]; });
  return { k: 'c', c, r, from, arcs };
}
export function onGeo(g: Geo, p: Pt, eps = 1e-6): boolean {
  if (g.k === 'c') return Math.abs(dist(g.c, p) - g.r) < eps;
  const dx = g.b.x - g.a.x, dy = g.b.y - g.a.y, len = Math.hypot(dx, dy);
  if (Math.abs((p.x - g.a.x) * dy - (p.y - g.a.y) * dx) / len > eps) return false;
  if (g.ext) return true;
  const t = ((p.x - g.a.x) * dx + (p.y - g.a.y) * dy) / (len * len);
  return t > -1e-9 && t < 1 + 1e-9;
}
/** Clip the infinite line through a and b to the square [-v, v]. */
export function clipLine(a: Pt, b: Pt, v = VIEW): [Pt, Pt] {
  const dx = b.x - a.x, dy = b.y - a.y;
  let t0 = -1e9, t1 = 1e9;
  for (const [p, q] of [[-dx, a.x + v], [dx, v - a.x], [-dy, a.y + v], [dy, v - a.y]]) {
    if (Math.abs(p) < 1e-12) continue;
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  return [pt(a.x + dx * t0, a.y + dy * t0), pt(a.x + dx * t1, a.y + dy * t1)];
}
/** SVG path for a resolved shape. Circles start at the point the compass was opened to, as a hand would draw them. */
export function geoPath(g: Geo): string {
  if (g.k === 'l') {
    const [p, q] = g.ext ? clipLine(g.a, g.b) : [g.a, g.b];
    return `M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}`;
  }
  const { c, r } = g, at = (a: number) => `${f(c.x + r * Math.cos(a))} ${f(c.y + r * Math.sin(a))}`;
  if (g.arcs) return g.arcs.map(([a, b]) => `M${at(a)}A${f(r)} ${f(r)} 0 0 1 ${at(b)}`).join('');
  const a0 = Math.atan2(g.from.y - c.y, g.from.x - c.x);
  return `M${at(a0)}A${f(r)} ${f(r)} 0 1 1 ${at(a0 + Math.PI)}A${f(r)} ${f(r)} 0 1 1 ${at(a0)}`;
}
export type Placed = { g: Geo; step: number; fig: boolean };
/** Points known and shapes drawn before step k (given shapes carry step -1). */
export function stateAt(l: Lesson, k: number): { known: string[]; shapes: Placed[] } {
  const known = [...l.given.points], shapes: Placed[] = l.given.shapes.map(s => ({ g: resolve(l, s), step: -1, fig: false }));
  l.steps.slice(0, k).forEach((st, i) => st.draws.forEach(d => {
    shapes.push({ g: resolve(l, d.s), step: i, fig: d.s.k === 'l' && !d.s.ext });
    d.rev?.forEach(id => { if (!known.includes(id)) known.push(id); });
  }));
  return { known, shapes };
}
export const toolOf = (s: Step) => s.draws[0].s.k === 'c' ? 'compass' : 'ruler';
/** The finished figure of a lesson: its straight figure lines plus the star outline. */
export function motifPath(l: Lesson): string {
  return l.steps.flatMap(s => s.draws).filter(d => d.s.k === 'l' && !d.s.ext).map(d => geoPath(resolve(l, d.s))).join('');
}
export const polyPath = (ps: Pt[]) => 'M' + ps.map(p => `${f(p.x)} ${f(p.y)}`).join('L') + 'Z';
/** Lattice translations whose tile centres fall inside a w x h box centred on the origin. */
export function latticeCover(a: Pt, b: Pt, w: number, h: number, pad: number): Pt[] {
  const out: Pt[] = [], height = Math.abs(a.x * b.y - a.y * b.x) / Math.max(Math.hypot(a.x, a.y), Math.hypot(b.x, b.y));
  const lim = Math.ceil((Math.hypot(w, h) / 2 + pad) / height) + 1;
  for (let i = -lim; i <= lim; i++) for (let j = -lim; j <= lim; j++) {
    const p = pt(i * a.x + j * b.x, i * a.y + j * b.y);
    if (Math.abs(p.x) <= w / 2 + pad && Math.abs(p.y) <= h / 2 + pad) out.push(p);
  }
  return out;
}

// ---------- free studio ----------
export type Seg = [number, number, number, number];
export type Sym = 6 | 8 | 10 | 12;
export type Design = { n: Sym; segs: Seg[]; width: number; border: number; interlace: boolean; palette: number };
export const FREE_R = 150;
const BASE = -Math.PI / 2;
const rot = (p: Pt, a: number) => pt(p.x * Math.cos(a) - p.y * Math.sin(a), p.x * Math.sin(a) + p.y * Math.cos(a));
/** Reflect across the line through the origin at angle b. */
const reflect = (p: Pt, b: number) => pt(p.x * Math.cos(2 * b) + p.y * Math.sin(2 * b), p.x * Math.sin(2 * b) - p.y * Math.cos(2 * b));
/** Snap points inside the fundamental region: the wedge between the mirror at the top and the next mirror. */
export function wedgeGrid(n: number): Pt[] {
  const w = Math.PI / n, out = [pt(0, 0)];
  for (let k = 1; k <= 6; k++) {
    const m = k < 3 ? 2 : 4;
    for (let j = 0; j <= m; j++) out.push(polar(25 * k, (BASE + w * j / m) / RAD));
  }
  return out;
}
/** The 2n images of a point under the dihedral group D_n. */
export function images(p: Pt, n: number): Pt[] {
  const out: Pt[] = [], m = reflect(p, BASE);
  for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n; out.push(rot(p, a), rot(m, a)); }
  return out;
}
const key = (p: Pt) => `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
export function orbitGrid(n: number): Pt[] {
  const seen = new Map<string, Pt>();
  for (const p of wedgeGrid(n)) for (const q of images(p, n)) seen.set(key(q), q);
  return [...seen.values()];
}
export function nearest(p: Pt, list: Pt[]): Pt {
  let best = list[0], d = Infinity;
  for (const q of list) { const e = dist(p, q); if (e < d) { d = e; best = q; } }
  return best;
}
const segKey = (s: Seg) => { const a = key(pt(s[0], s[1])), b = key(pt(s[2], s[3])); return a < b ? a + '|' + b : b + '|' + a; };
const round = (n: number) => Math.round(n * 100) / 100;
/** Move a segment by a group element so its midpoint lies in the fundamental wedge. The pattern it generates is unchanged. */
export function canon(s: Seg, n: number): Seg {
  let a = pt(s[0], s[1]), b = pt(s[2], s[3]);
  const mid = pt((a.x + b.x) / 2, (a.y + b.y) / 2);
  if (Math.hypot(mid.x, mid.y) > 1e-9) {
    const step = 2 * Math.PI / n;
    let rel = Math.atan2(mid.y, mid.x) - BASE;
    rel = ((rel % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const k = Math.floor(rel / step + 1e-9) % n;
    a = rot(a, -k * step); b = rot(b, -k * step);
    if (rel - k * step > Math.PI / n + 1e-9) { a = reflect(a, BASE + Math.PI / n); b = reflect(b, BASE + Math.PI / n); }
  }
  return [round(a.x), round(a.y), round(b.x), round(b.y)];
}
/** Re-express canonical segments for a new symmetry by scaling angles measured from the top mirror. */
export function rescale(segs: Seg[], from: number, to: number): Seg[] {
  const map = (x: number, y: number) => { const r = Math.hypot(x, y), a = Math.atan2(y, x) - BASE; const rel = Math.atan2(Math.sin(a), Math.cos(a)); return polar(r, (BASE + rel * from / to) / RAD); };
  return segs.map(s => { const p = map(s[0], s[1]), q = map(s[2], s[3]); return canon([p.x, p.y, q.x, q.y], to); });
}
export function symmetrize(segs: Seg[], n: number): Seg[] {
  const seen = new Map<string, Seg>();
  for (const s of segs) {
    const A = images(pt(s[0], s[1]), n), B = images(pt(s[2], s[3]), n);
    A.forEach((p, i) => { const q: Seg = [p.x, p.y, B[i].x, B[i].y]; if (dist(p, B[i]) > 1e-6) seen.set(segKey(q), q); });
  }
  return [...seen.values()];
}
export type Crossing = { x: number; y: number; over: Seg; sin: number };
/** Interior crossings of the segments, with an over/under choice that alternates along each segment where it can. */
export function crossings(segs: Seg[]): Crossing[] {
  const hits: { x: number; y: number; i: number; j: number; sin: number; over: number }[] = [], along: { h: number; t: number }[][] = segs.map(() => []);
  const e = 1e-6;
  for (let i = 0; i < segs.length; i++) {
    const [ax, ay, bx, by] = segs[i], rx = bx - ax, ry = by - ay;
    for (let j = i + 1; j < segs.length; j++) {
      const [cx, cy, dx, dy] = segs[j];
      if (Math.max(cx, dx) < Math.min(ax, bx) - e || Math.min(cx, dx) > Math.max(ax, bx) + e || Math.max(cy, dy) < Math.min(ay, by) - e || Math.min(cy, dy) > Math.max(ay, by) + e) continue;
      const sx = dx - cx, sy = dy - cy, den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((cx - ax) * sy - (cy - ay) * sx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
      if (t <= 1e-4 || t >= 1 - 1e-4 || u <= 1e-4 || u >= 1 - 1e-4) continue;
      const h = hits.length;
      hits.push({ x: ax + rx * t, y: ay + ry * t, i, j, sin: Math.abs(den) / (Math.hypot(rx, ry) * Math.hypot(sx, sy)), over: -1 });
      along[i].push({ h, t }); along[j].push({ h, t: u });
    }
  }
  along.forEach((list, s) => {
    list.sort((p, q) => p.t - q.t);
    const first = list.findIndex(x => hits[x.h].over >= 0);
    const phase = first < 0 ? 0 : ((hits[list[first].h].over === s ? 0 : 1) + first) % 2;
    list.forEach((x, idx) => { const h = hits[x.h]; if (h.over < 0) h.over = (idx + phase) % 2 === 0 ? s : (h.i === s ? h.j : h.i); });
  });
  return hits.map(h => ({ x: h.x, y: h.y, over: segs[h.over], sin: h.sin }));
}

export const PALETTES = [
  { name: 'Iznik', hint: 'cobalt and turquoise on white, with red', ground: '#1E3F8A', field: '#F7F3EA', band: '#2E9C9A', line: '#14285C', accent: '#C2402F' },
  { name: 'Alhambra', hint: 'ivory bands on green and ochre', ground: '#3C5A3E', field: '#EFE2C4', band: '#F8F1DF', line: '#7A4E1E', accent: '#C49A3A' },
  { name: 'Samarkand', hint: 'turquoise on lapis, with gold', ground: '#0F2E4F', field: '#1B5D8C', band: '#3FC1C0', line: '#0A1C2E', accent: '#E2C16B' },
  { name: 'Fez', hint: 'zellige green and terracotta', ground: '#0D4A3A', field: '#F3ECDC', band: '#127A5C', line: '#0A2B22', accent: '#B84A2A' },
  { name: 'Cairo', hint: 'sandstone and bronze', ground: '#3A2818', field: '#E9DCC0', band: '#C9A86A', line: '#4A3020', accent: '#8C5A2B' },
];
export const segPath = (list: Seg[]) => list.map(s => `M${f(s[0])} ${f(s[1])}L${f(s[2])} ${f(s[3])}`).join('');
let woven: { segs: Seg[]; n: number; all: Seg[]; over: Crossing[] } | null = null;
/** Every strand and where strands cross. Neither depends on width or colour, so the last answer is kept while those change. */
function weave(segs: Seg[], n: number) {
  if (woven?.segs !== segs || woven.n !== n) { const all = symmetrize(segs, n); woven = { segs, n, all, over: crossings(all) }; }
  return woven;
}
/** Inner SVG markup of a design in the view -170..170. */
export function designMarkup(d: Design): string {
  const p = PALETTES[d.palette] ?? PALETTES[0], { all: segs, over } = weave(d.segs, d.n), W = d.width, B = d.border, full = W + 2 * B;
  const stroke = (c: string, w: number, cap = 'round') => `fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round"`;
  let out = `<rect x="-170" y="-170" width="340" height="340" fill="${p.ground}"/><circle r="164" fill="none" stroke="${p.accent}" stroke-width="0.8"/><circle r="158" fill="${p.field}" stroke="${p.accent}" stroke-width="2.5"/>`;
  if (!segs.length) return out;
  const all = segPath(segs);
  if (B > 0) out += `<path d="${all}" ${stroke(p.line, full)}/>`;
  out += `<path d="${all}" ${stroke(p.band, W)}/>`;
  if (d.interlace && B > 0) for (const c of over) {
    const [ax, ay, bx, by] = c.over, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    const sin = Math.max(c.sin, 0.25), half = full / 2 / sin + full / 2 * Math.sqrt(1 - sin * sin) / sin + 1.4;
    const t0 = Math.max(-((c.x - ax) * ux + (c.y - ay) * uy), -half), t1 = Math.min(((bx - c.x) * ux + (by - c.y) * uy), half);
    const seg = (a: number, b: number) => `M${f(c.x + ux * a)} ${f(c.y + uy * a)}L${f(c.x + ux * b)} ${f(c.y + uy * b)}`;
    // The outline stops just short of the band so anti-aliased ends never leave a dark seam across the strand.
    out += `<path d="${seg(t0 + 0.9, t1 - 0.9)}" ${stroke(p.line, full, 'butt')}/><path d="${seg(t0, t1)}" ${stroke(p.band, W, 'butt')}/>`;
  }
  return out;
}
export const designSvg = (d: Design, px = 1200) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-170 -170 340 340" width="${px}" height="${px}">${designMarkup(d)}</svg>`;
/** Two strands for an empty studio: long lines that meet at every tip, and a small star turned between them. */
export function starter(n: Sym): Seg[] {
  const w = 180 / n, top = BASE / RAD, k = n / 2 - 1;
  const a = polar(FREE_R, top), b = polar(FREE_R, top + 2 * w * k), c = polar(FREE_R, top + 2 * w * (k - 1));
  return [[a.x, a.y, b.x, b.y], [a.x, a.y, c.x, c.y]].map(s => canon(s as Seg, n));
}
