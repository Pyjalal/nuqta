import assert from 'node:assert/strict';
import { solve, HEIR_IDS, SCHOLAR_WARNING } from './solver.ts';
import { CASES } from './cases.ts';
import { EXPECTED } from './cases.expected.ts';
import { LESSONS } from './lessons.ts';

const estate = { gross: 120000, funeral: 0, debts: 0, bequest: 0 };
const eq = (a, b, label) => assert.ok(a[0] * b[1] === a[1] * b[0], `${label}: ${a[0]}/${a[1]} != ${b[0]}/${b[1]}`);

// ---- worked cases
assert.ok(CASES.length >= 40, 'at least 40 worked cases');
assert.deepEqual(CASES.map((c) => c.id), Object.keys(EXPECTED), 'every case has its answer');
for (const c of CASES) {
  const r = solve(estate, c.heirs, c.deceased), want = EXPECTED[c.id];
  for (const [h, f] of Object.entries(want.shares)) {
    const s = r.shares.find((x) => x.heir === h);
    assert.ok(s, `${c.id}: ${h} should inherit`);
    eq(s.fraction, f, `${c.id}/${h}`);
  }
  for (const s of r.shares) assert.ok(want.shares[s.heir], `${c.id}: ${s.heir} should not inherit`);
  for (const h of Object.keys(c.heirs)) assert.ok(want.shares[h] || r.blocked.some((b) => b.heir === h), `${c.id}: ${h} must be inheriting or blocked`);
  assert.deepEqual(r.awl, want.awl, `${c.id}: awl`);
  assert.equal(r.radd, !!want.radd, `${c.id}: radd`);
  if (want.remainder) eq(r.remainder, want.remainder, `${c.id}: remainder`); else assert.equal(r.remainder, undefined, `${c.id}: no remainder`);
  assert.ok(r.warnings.includes(SCHOLAR_WARNING), `${c.id}: scholar warning`);
}

// ---- money: funeral, debts, bequest capped at one third
let r = solve({ gross: 100000, funeral: 2000, debts: 8000, bequest: 40000 }, { son: 1, daughter: 1 }, 'male');
assert.equal(r.bequestApplied, 30000); assert.equal(r.net, 60000);
assert.equal(r.shares.find((s) => s.heir === 'son').amount, 40000);
assert.equal(r.shares.find((s) => s.heir === 'daughter').amount, 20000);
assert.ok(r.warnings.some((w) => /one third/.test(w)) && r.warnings.some((w) => /also an heir/.test(w)));
r = solve({ gross: 1000, funeral: 100, debts: 2000, bequest: 50 }, { son: 1 }, 'male');
assert.equal(r.net, 0); assert.equal(r.bequestApplied, 0);
r = solve({ gross: 1000, funeral: 0, debts: 0, bequest: 100 }, { wife: 1, son: 1 }, 'male');
assert.equal(r.net, 900); assert.equal(r.shares[0].amount, 112.5);
assert.ok(r.warnings.some((w) => /pregnant/.test(w)), 'pregnancy warning with a wife');
r = solve({ gross: NaN, funeral: -5, debts: Infinity, bequest: 1 }, { son: 1.9, wife: 9 }, 'male');
assert.ok(Number.isFinite(r.net)); assert.equal(r.shares.find((s) => s.heir === 'wife').count, 4);

// ---- guards and scope
r = solve(estate, { husband: 1, wife: 1, son: 1 }, 'male');
assert.ok(!r.shares.some((s) => s.heir === 'husband') && r.warnings.some((w) => /husband was ignored/.test(w)));
r = solve(estate, {}, 'male');
assert.deepEqual(r.remainder, [1, 1]); assert.equal(r.shares.length, 0);
r = solve(estate, { husband: 1 }, 'female');
assert.ok(r.warnings.some((w) => /distant kindred/.test(w)) && r.remainder[1] === 2);
r = solve(estate, { wife: 1, daughter: 1 }, 'male');
assert.ok(r.warnings.some((w) => /radd to a spouse/.test(w)), 'later practice warning on radd beside a spouse');
r = solve(estate, { grandfather: 1, fullBrother: 1 }, 'male');
assert.ok(r.blocked[0].reason.includes('Abu Hanifah'));
r = solve(estate, { husband: 1, mother: 1, grandfather: 1 }, 'female');
assert.ok(r.steps.some((s) => /Abu Yusuf/.test(s)));
r = solve(estate, { husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 }, 'female');
assert.ok(r.steps.some((s) => /Mushtaraka/.test(s)), 'Hanafi mushtaraka note');
r = solve(estate, { son: 1, sonsSon: 1 }, 'female');
assert.ok(r.warnings.some((w) => /pregnant/.test(w)), 'pregnancy warning for a woman');

// ---- property tests over generated families
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rand = rng(20240607);
const big = (x) => BigInt(x);
let families = 0, awls = 0, radds = 0, rems = 0;
for (let i = 0; i < 6000; i++) {
  const heirs = {};
  const deceased = rand() < 0.5 ? 'male' : 'female';
  for (const h of HEIR_IDS) {
    if (rand() < 0.22) heirs[h] = h === 'wife' ? 1 + Math.floor(rand() * 4) : h.endsWith('r') && ['father', 'mother', 'husband'].includes(h) ? 1 : 1 + Math.floor(rand() * 3);
  }
  const est = { gross: Math.floor(rand() * 5e6) / 100, funeral: Math.floor(rand() * 5e4) / 100, debts: Math.floor(rand() * 5e5) / 100, bequest: rand() < 0.4 ? Math.floor(rand() * 5e6) / 100 : 0 };
  const r = solve(est, heirs, deceased);
  families++;
  // shares plus remainder sum to exactly 1
  let num = 0n, den = 1n;
  const addf = ([a, b]) => { num = num * big(b) + big(a) * den; den *= big(b); };
  for (const s of r.shares) { addf(s.fraction); assert.ok(s.fraction[0] > 0, 'positive share'); }
  if (r.remainder) addf(r.remainder);
  assert.equal(num, den, `sum is 1 for ${JSON.stringify(heirs)} ${deceased}`);
  // each x count equals the group; every listed heir is either inheriting or blocked
  for (const s of r.shares) {
    assert.ok(s.each[0] * s.count * s.fraction[1] === s.fraction[0] * s.each[1], 'each * count');
    assert.ok(s.basis.length > 5 && s.ref.length > 5, 'basis and ref present');
  }
  const out = new Set(r.shares.map((s) => s.heir)), bl = new Set(r.blocked.map((b) => b.heir));
  for (const h of out) assert.ok(!bl.has(h), `${h} both inherits and is blocked`);
  for (const h of Object.keys(heirs)) {
    const wrongSpouse = (h === 'husband' && deceased === 'male') || (h === 'wife' && deceased === 'female');
    assert.ok(wrongSpouse || out.has(h) || bl.has(h), `${h} unaccounted for`);
  }
  // exclusion rules
  const has = (h) => out.has(h);
  if (heirs.son) for (const h of ['sonsSon', 'sonsDaughter', 'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister']) assert.ok(!has(h), `son excludes ${h}`);
  if (heirs.father || heirs.grandfather) for (const h of ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister']) assert.ok(!has(h), `ancestor excludes ${h}`);
  if (heirs.father) assert.ok(!has('grandfather') && !has('paternalGrandmother'), 'father excludes grandfather and his mother');
  if (heirs.mother) assert.ok(!has('maternalGrandmother') && !has('paternalGrandmother'), 'mother excludes grandmothers');
  if (heirs.son || heirs.sonsSon) assert.ok(!has('maternalBrother') && !has('maternalSister'));
  // two to one between male and female residuaries of the same rank
  if (has('son') && has('daughter')) { const a = r.shares.find((s) => s.heir === 'son').each, b = r.shares.find((s) => s.heir === 'daughter').each; assert.ok(a[0] * b[1] === 2 * b[0] * a[1], 'son gets twice a daughter'); }
  if (has('fullBrother') && has('fullSister') && !heirs.son) { const a = r.shares.find((s) => s.heir === 'fullBrother').each, b = r.shares.find((s) => s.heir === 'fullSister').each; assert.ok(a[0] * b[1] === 2 * b[0] * a[1], 'brother gets twice a sister'); }
  if (has('father') && has('mother') && !r.awl && (heirs.husband || heirs.wife) && !heirs.son && !heirs.daughter && !heirs.sonsSon && !heirs.sonsDaughter) {
    const f = r.shares.find((s) => s.heir === 'father').fraction, m = r.shares.find((s) => s.heir === 'mother').fraction;
    const sibs = ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister'].reduce((t, h) => t + (heirs[h] || 0), 0);
    if (sibs < 2) assert.ok(f[0] * m[1] === 2 * m[0] * f[1], 'father twice the mother beside a spouse');
  }
  if (r.awl) { awls++; assert.ok(r.awl[1] > r.awl[0] && r.base === r.awl[1] && !r.radd && !r.remainder); }
  if (r.radd) { radds++; assert.ok(!r.awl); for (const s of r.shares) if (s.heir !== 'husband' && s.heir !== 'wife' && !s.basis) assert.fail(); }
  if (r.remainder) rems++;
  // money: estate is split fully, to within one minor unit per group
  const total = r.shares.reduce((t, s) => t + Math.round(s.amount * 100), 0) + (r.remainder ? Math.round(r.net * 100 * r.remainder[0] / r.remainder[1]) : 0);
  assert.ok(Math.abs(total - Math.round(r.net * 100)) <= r.shares.length + 1, 'amounts add up to the net estate');
  assert.ok(r.bequestApplied * 3 <= est.gross + 1e-6, 'bequest never above a third');
  assert.ok(r.warnings.includes(SCHOLAR_WARNING));
}
assert.ok(awls > 50 && radds > 100 && rems > 5, `generated families cover awl (${awls}), radd (${radds}) and remainder (${rems})`);

// ---- lessons
assert.equal(LESSONS.length, 10);
for (const l of LESSONS) {
  const res = solve(l.estate, l.heirs, l.deceased);
  for (const [h, f] of Object.entries(l.answer)) { const s = res.shares.find((x) => x.heir === h); assert.ok(s, `${l.id}: ${h}`); eq(s.fraction, f, `${l.id}/${h}`); }
  assert.equal(res.shares.length, Object.keys(l.answer).length, `${l.id}: heirs`);
  assert.deepEqual(res.awl, l.awl, `${l.id}: awl`);
  assert.ok(l.steps.length >= 3 && l.title && l.story && l.question && l.takeaway, `${l.id}: complete`);
  for (const [h, amount] of Object.entries(l.amounts ?? {})) assert.equal(res.shares.find((x) => x.heir === h).amount, amount, `${l.id}: amount ${h}`);
}
assert.deepEqual(LESSONS.map((l) => l.level), [...LESSONS.map((l) => l.level)].sort(), 'lessons graded in order');

console.log(`PASS: ${CASES.length} worked cases, ${families} generated families (awl ${awls}, radd ${radds}, remainder ${rems}), money rules, ${LESSONS.length} lessons`);
