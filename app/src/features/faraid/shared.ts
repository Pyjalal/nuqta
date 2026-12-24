import { HEIR_IDS, HEIR_INFO, type Frac, type HeirId, type Share } from './solver';

/** The eight-point khatam, 48 units to a point. */
export const STAR = '0,-48 13,-31 34,-34 31,-13 48,0 31,13 34,34 13,31 0,48 -13,31 -34,34 -31,13 -48,0 -31,-13 -34,-34 -13,-31';
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fmt = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const num = (f: Frac) => f[0] / f[1];
export const same = (a: Frac, b: Frac) => a[0] * b[1] === a[1] * b[0];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a || 1);
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const plus = (a: Frac, b: Frac): Frac => {
  const n = a[0] * b[1] + b[0] * a[1], d = a[1] * b[1], g = gcd(Math.abs(n), d);
  return [n / g, d / g];
};

/** Names short enough for a tile or a sector. The full relation is in HEIR_INFO and is used in every explanation. */
const SHORT: Partial<Record<HeirId, string>> = {
  grandfather: 'grandfather', fullNephew: 'full brother’s son', paternalNephew: 'half-brother’s son',
  fullUncle: 'father’s full brother', paternalUncle: 'father’s half-brother',
  fullCousin: 'full uncle’s son', paternalCousin: 'half-uncle’s son',
};
export const tidy = (s: string) => s.replace(/'/g, '’');
export const short = (h: HeirId) => tidy(SHORT[h] ?? HEIR_INFO[h].en);
export const shortN = (h: HeirId, n: number) => (n > 1 ? `${n} ${h === 'wife' ? 'wives' : short(h) + 's'}` : short(h));
export const nameN = (h: HeirId, n: number) => tidy(n > 1 ? `${n} ${HEIR_INFO[h].pl}` : HEIR_INFO[h].en);

/* Each relation keeps its own pigment. When two inheriting relations want the same one, the later takes a free one. */
const LIKES: Partial<Record<HeirId, number>> = {
  husband: 0, wife: 0, daughter: 2, fullSister: 2, father: 3, grandfather: 3, mother: 4, maternalGrandmother: 4,
  paternalGrandmother: 5, maternalBrother: 5, sonsDaughter: 6, paternalSister: 6, maternalSister: 6,
};
export function tones(heirs: HeirId[]): Partial<Record<HeirId, number>> {
  const free = new Set([0, 1, 2, 3, 4, 5, 6]);
  const out: Partial<Record<HeirId, number>> = {};
  const late: HeirId[] = [];
  for (const h of heirs) {
    const want = LIKES[h] ?? 1;
    if (free.delete(want)) out[h] = want; else late.push(h);
  }
  for (const h of late) { const t = [1, 5, 6, 2, 3, 4, 0].find(x => free.has(x)) ?? 1; free.delete(t); out[h] = t; }
  return out;
}

const LABELS = new Map<string, HeirId>(HEIR_IDS.flatMap(h => [[HEIR_INFO[h].en, h], [HEIR_INFO[h].pl, h]] as [string, HeirId][]));
/** The solver writes each fixed share as an indented step. Read them back so the base can be drawn. */
export function fixedShares(steps: string[]): Map<HeirId, Frac> {
  const out = new Map<HeirId, Frac>();
  for (const s of steps) {
    const m = /^ {2}(.+?): (\d+)(?:\/(\d+))?\. /.exec(s);
    const h = m && LABELS.get(m[1]);
    if (m && h) out.set(h, [+m[2], +(m[3] ?? 1)]);
  }
  return out;
}
export const joined = (list: string[]) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);
export const total = (shares: Pick<Share, 'fraction'>[]) => shares.reduce<Frac>((s, x) => plus(s, x.fraction), [0, 1]);
