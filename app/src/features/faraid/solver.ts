/**
 * Hanafi inheritance (faraid). Exact integer fractions only; money is handled in whole minor units (BigInt).
 * Scope: one generation of descendants through a son (son's son, son's daughter), the listed ascendants,
 * siblings, nephews through brothers, paternal uncles and their sons. Everything else is flagged, never guessed.
 */
export const HEIR_IDS = [
  'husband', 'wife', 'son', 'daughter', 'sonsSon', 'sonsDaughter', 'father', 'mother', 'grandfather',
  'maternalGrandmother', 'paternalGrandmother', 'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister',
  'maternalBrother', 'maternalSister', 'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle',
  'fullCousin', 'paternalCousin',
] as const;
export type HeirId = (typeof HEIR_IDS)[number];
export type Frac = [number, number];
export type Estate = { gross: number; funeral: number; debts: number; bequest: number };
export type Share = { heir: HeirId; count: number; fraction: Frac; each: Frac; amount: number; basis: string; ref: string };
export type Blocked = { heir: HeirId; by: string; reason: string };
export type Result = {
  net: number; bequestApplied: number; base: number; awl?: [number, number]; radd: boolean;
  shares: Share[]; blocked: Blocked[]; steps: string[]; warnings: string[];
  /** Part of the estate no listed heir can take (spouse alone, or nobody). Distant kindred or the public treasury, for a scholar. */
  remainder?: Frac;
};

export const HEIR_INFO: Record<HeirId, { en: string; pl: string; ar: string; max: number }> = {
  husband: { en: 'husband', pl: 'husbands', ar: 'زوج', max: 1 },
  wife: { en: 'wife', pl: 'wives', ar: 'زوجة', max: 4 },
  son: { en: 'son', pl: 'sons', ar: 'ابن', max: 99 },
  daughter: { en: 'daughter', pl: 'daughters', ar: 'بنت', max: 99 },
  sonsSon: { en: "son's son", pl: "son's sons", ar: 'ابن الابن', max: 99 },
  sonsDaughter: { en: "son's daughter", pl: "son's daughters", ar: 'بنت الابن', max: 99 },
  father: { en: 'father', pl: 'fathers', ar: 'أب', max: 1 },
  mother: { en: 'mother', pl: 'mothers', ar: 'أم', max: 1 },
  grandfather: { en: 'paternal grandfather', pl: 'paternal grandfathers', ar: 'جد', max: 1 },
  maternalGrandmother: { en: "mother's mother", pl: "mother's mothers", ar: 'جدة لأم', max: 1 },
  paternalGrandmother: { en: "father's mother", pl: "father's mothers", ar: 'جدة لأب', max: 1 },
  fullBrother: { en: 'full brother', pl: 'full brothers', ar: 'أخ شقيق', max: 99 },
  fullSister: { en: 'full sister', pl: 'full sisters', ar: 'أخت شقيقة', max: 99 },
  paternalBrother: { en: 'paternal half-brother', pl: 'paternal half-brothers', ar: 'أخ لأب', max: 99 },
  paternalSister: { en: 'paternal half-sister', pl: 'paternal half-sisters', ar: 'أخت لأب', max: 99 },
  maternalBrother: { en: 'maternal half-brother', pl: 'maternal half-brothers', ar: 'أخ لأم', max: 99 },
  maternalSister: { en: 'maternal half-sister', pl: 'maternal half-sisters', ar: 'أخت لأم', max: 99 },
  fullNephew: { en: "full brother's son", pl: "full brother's sons", ar: 'ابن الأخ الشقيق', max: 99 },
  paternalNephew: { en: "paternal half-brother's son", pl: "paternal half-brother's sons", ar: 'ابن الأخ لأب', max: 99 },
  fullUncle: { en: "father's full brother", pl: "father's full brothers", ar: 'عم شقيق', max: 99 },
  paternalUncle: { en: "father's paternal half-brother", pl: "father's paternal half-brothers", ar: 'عم لأب', max: 99 },
  fullCousin: { en: "son of father's full brother", pl: "sons of father's full brother", ar: 'ابن العم الشقيق', max: 99 },
  paternalCousin: { en: "son of father's paternal half-brother", pl: "sons of father's paternal half-brother", ar: 'ابن العم لأب', max: 99 },
};

export const SCHOLAR_WARNING =
  'This is a learning aid, not a ruling. A qualified scholar must confirm the division of a real estate before anything is distributed.';

const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const frac = (n: number, d = 1): Frac => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
const add = (a: Frac, b: Frac) => frac(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Frac, b: Frac) => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Frac, b: Frac) => frac(a[0] * b[0], a[1] * b[1]);
const div = (a: Frac, b: Frac) => frac(a[0] * b[1], a[1] * b[0]);
const cmp = (a: Frac, b: Frac) => a[0] * b[1] - b[0] * a[1];
export const fracText = (f: Frac) => (f[1] === 1 ? String(f[0]) : `${f[0]}/${f[1]}`);
const ZERO: Frac = [0, 1];
const ONE: Frac = [1, 1];

const cents = (x: number) => BigInt(Math.round(Math.max(0, Number.isFinite(x) ? x : 0) * 100));
const money = (c: bigint) => (Number(c) / 100).toFixed(2);
const portion = (total: bigint, f: Frac) => (total * 2n * BigInt(f[0]) + BigInt(f[1])) / (2n * BigInt(f[1]));

const RANK: Partial<Record<HeirId, number>> = {
  son: 1, sonsSon: 2, father: 3, grandfather: 4, fullBrother: 5, fullSister: 5, paternalBrother: 6, paternalSister: 6,
  fullNephew: 7, paternalNephew: 8, fullUncle: 9, paternalUncle: 10, fullCousin: 11, paternalCousin: 12,
};
const Q = 'Qur\u2019an';
const REF = {
  spouse: `${Q} 4:12`, children: `${Q} 4:11`, parents: `${Q} 4:11`, siblingsMaternal: `${Q} 4:12`, siblings: `${Q} 4:176`,
  asaba: 'Hadith of Ibn \u2018Abbas (RA), al-Bukhari 6732 and Muslim 1615: what remains goes to the nearest male relative',
  grandmother: 'Sunnah; al-Sirajiyyah, chapter on the grandmothers',
  grandfather: 'al-Sirajiyyah, chapter on the grandfather',
  umar: `${Q} 4:11; al-\u2018Umariyyatayn, al-Sirajiyyah`,
  awl: 'al-Sirajiyyah, chapter on \u2018awl',
  radd: 'al-Sirajiyyah, chapter on radd',
};

type Entry = { heir: HeirId; frac: Frac; basis: string; ref: string };
type Tier = { label: string; members: [HeirId, number][] };

export function solve(
  estate: Estate,
  heirsIn: Partial<Record<HeirId, number>>,
  deceased: 'male' | 'female',
): Result {
  const warnings: string[] = [SCHOLAR_WARNING];
  const steps: string[] = [];
  const warn = (w: string) => { if (!warnings.includes(w)) warnings.push(w); };

  // ---- heirs, cleaned
  const n = {} as Record<HeirId, number>;
  for (const h of HEIR_IDS) {
    const raw = Number(heirsIn[h] ?? 0);
    let v = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
    if (v > HEIR_INFO[h].max) { warn(`The count for the ${HEIR_INFO[h].en} was reduced to ${HEIR_INFO[h].max}, the most the rules allow.`); v = HEIR_INFO[h].max; }
    n[h] = v;
  }
  if (deceased === 'male' && n.husband) { n.husband = 0; warn('A man cannot have a husband among his heirs; the husband was ignored.'); }
  if (deceased === 'female' && n.wife) { n.wife = 0; warn('A woman cannot have a wife among her heirs; the wife was ignored.'); }

  // ---- money: funeral, then debts, then bequest up to one third
  const gross = cents(estate.gross);
  const afterFuneral = gross > cents(estate.funeral) ? gross - cents(estate.funeral) : 0n;
  if (cents(estate.funeral) > gross) warn('The funeral costs are larger than the estate, so nothing is left for debts or heirs.');
  const afterDebts = afterFuneral > cents(estate.debts) ? afterFuneral - cents(estate.debts) : 0n;
  if (cents(estate.debts) > afterFuneral && afterFuneral > 0n) warn('The debts are larger than what remains after the funeral. Creditors take everything and heirs receive nothing, unless creditors forgive part of the debt.');
  const third = afterDebts / 3n;
  const wanted = cents(estate.bequest);
  const bequestC = wanted < third ? wanted : third;
  const netC = afterDebts - bequestC;
  if (wanted > third) warn('A bequest above one third of the estate after funeral and debts takes effect only if all heirs agree after the death. The calculation caps it at one third.');
  if (wanted > 0n) warn('A bequest to a person who is also an heir takes effect only if all the other heirs agree after the death. This calculation assumes the bequest is for a non-heir.');
  steps.push(`Estate ${money(gross)}. First the funeral costs (${money(gross - afterFuneral)}), then the debts (${money(afterFuneral - afterDebts)}), leaving ${money(afterDebts)}.`);
  steps.push(wanted > 0n
    ? `The bequest is limited to one third of ${money(afterDebts)}, which is ${money(third)}. Bequest applied: ${money(bequestC)}.`
    : 'There is no bequest.');
  steps.push(`The estate to divide among the heirs is ${money(netC)}.`);

  // ---- hajb (exclusion)
  const alive = { ...n };
  const blockedMap = new Map<HeirId, { by: string; reason: string }>();
  const block = (h: HeirId, by: string, reason: string) => {
    if (alive[h] > 0) { blockedMap.set(h, { by, reason }); alive[h] = 0; }
  };
  const label = (h: HeirId, c = n[h]) => (c > 1 ? HEIR_INFO[h].pl : HEIR_INFO[h].en);
  const maleDesc = n.son > 0 || n.sonsSon > 0;
  const femDesc = n.daughter > 0 || n.sonsDaughter > 0;
  const desc = maleDesc || femDesc;
  const spouse = n.husband > 0 || n.wife > 0;
  const sibCount = n.fullBrother + n.fullSister + n.paternalBrother + n.paternalSister + n.maternalBrother + n.maternalSister;

  if (n.father) {
    block('grandfather', 'the father', 'A nearer male ancestor excludes the grandfather.');
    block('paternalGrandmother', 'the father', 'The father excludes his own mother.');
  }
  if (n.mother) {
    block('maternalGrandmother', 'the mother', 'The mother excludes both grandmothers.');
    block('paternalGrandmother', 'the mother', 'The mother excludes both grandmothers.');
  }
  if (n.son) {
    block('sonsSon', 'the son', 'A son excludes the children of a son.');
    block('sonsDaughter', 'the son', 'A son excludes the children of a son.');
  } else if (n.daughter >= 2 && !n.sonsSon) {
    block('sonsDaughter', 'the daughters', 'Two or more daughters already take the full two thirds, and no son\u2019s son is present to make her a residuary.');
  }
  const sibBlock = n.son ? 'the son' : n.sonsSon ? "the son's son" : n.father ? 'the father' : n.grandfather ? 'the grandfather' : '';
  if (sibBlock) {
    const reason = sibBlock === 'the grandfather'
      ? 'Abu Hanifah\u2019s position, followed in the Hanafi school: the grandfather stands in place of the father and excludes brothers and sisters of every kind.'
      : `${sibBlock[0].toUpperCase()}${sibBlock.slice(1)} excludes full and paternal brothers and sisters.`;
    for (const h of ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister'] as HeirId[]) block(h, sibBlock, reason);
  }
  const mBlock = desc ? 'the descendants' : n.father ? 'the father' : n.grandfather ? 'the grandfather' : '';
  if (mBlock) {
    const reason = mBlock === 'the grandfather'
      ? 'Abu Hanifah\u2019s position: the grandfather excludes maternal brothers and sisters, as the father does.'
      : `Maternal brothers and sisters inherit only when the deceased has no children and no father or grandfather (${mBlock}).`;
    block('maternalBrother', mBlock, reason); block('maternalSister', mBlock, reason);
  }
  const fb = alive.fullBrother, fs = alive.fullSister;
  const fsMg = fs > 0 && fb === 0 && femDesc;
  if (fb > 0) {
    block('paternalBrother', 'the full brother', 'A full brother is nearer in blood and excludes paternal half-siblings.');
    block('paternalSister', 'the full brother', 'A full brother is nearer in blood and excludes paternal half-siblings.');
  } else if (fsMg) {
    block('paternalBrother', 'the full sister', 'A full sister who is a residuary with the daughters takes the place of a full brother and excludes paternal half-siblings.');
    block('paternalSister', 'the full sister', 'A full sister who is a residuary with the daughters takes the place of a full brother and excludes paternal half-siblings.');
  } else if (fs >= 2 && alive.paternalBrother === 0) {
    block('paternalSister', 'the full sisters', 'Two or more full sisters already take the full two thirds.');
  }
  const pb = alive.paternalBrother, ps = alive.paternalSister;
  const psMg = ps > 0 && pb === 0 && fs === 0 && fb === 0 && femDesc;

  // ---- residuary tiers, nearest first
  const tiers: Tier[] = [];
  if (n.son) tiers.push({ label: 'the sons', members: [['son', 2], ['daughter', 1]] });
  if (!n.son && n.sonsSon) tiers.push({ label: "the son's sons", members: [['sonsSon', 2], ['sonsDaughter', 1]] });
  if (alive.father) tiers.push({ label: 'the father', members: [['father', 1]] });
  if (alive.grandfather) tiers.push({ label: 'the grandfather', members: [['grandfather', 1]] });
  if (fb) tiers.push({ label: 'the full brothers', members: [['fullBrother', 2], ['fullSister', 1]] });
  else if (fsMg) tiers.push({ label: 'the full sisters', members: [['fullSister', 1]] });
  if (pb) tiers.push({ label: 'the paternal half-brothers', members: [['paternalBrother', 2], ['paternalSister', 1]] });
  else if (psMg) tiers.push({ label: 'the paternal half-sisters', members: [['paternalSister', 1]] });
  for (const [h, l] of [['fullNephew', 'the full brother\u2019s sons'], ['paternalNephew', 'the paternal half-brother\u2019s sons'],
    ['fullUncle', 'the full uncles'], ['paternalUncle', 'the paternal uncles'], ['fullCousin', 'the cousins (full uncle\u2019s sons)'],
    ['paternalCousin', 'the cousins (paternal uncle\u2019s sons)']] as [HeirId, string][]) {
    if (alive[h]) tiers.push({ label: l, members: [[h, 2]] });
  }
  const taker = tiers.find((t) => t.members.some(([h]) => alive[h] > 0));
  const takerRank = taker ? Math.min(...taker.members.map(([h]) => RANK[h] ?? 99)) : 99;

  // ---- fixed shares
  const entries = new Map<HeirId, Entry>();
  const put = (heir: HeirId, f: Frac, basis: string, ref: string) => entries.set(heir, { heir, frac: f, basis, ref });
  const fixedNote: string[] = [];
  const dLabel = maleDesc ? 'a son or a son\u2019s son' : 'a child';
  if (n.husband) {
    put('husband', desc ? frac(1, 4) : frac(1, 2), desc ? 'One quarter, because the deceased left children or a son\u2019s child.' : 'One half, because the deceased left no children and no son\u2019s child.', REF.spouse);
  }
  if (n.wife) {
    put('wife', desc ? frac(1, 8) : frac(1, 4), `${desc ? 'One eighth, because the deceased left children or a son\u2019s child' : 'One quarter, because the deceased left no children and no son\u2019s child'}${n.wife > 1 ? '. The wives share it equally' : ''}.`, REF.spouse);
  }
  const spouseShare = n.husband ? entries.get('husband')!.frac : n.wife ? entries.get('wife')!.frac : ZERO;
  for (const h of ['father', 'grandfather'] as HeirId[]) {
    if (alive[h] && desc) {
      put(h, frac(1, 6), maleDesc
        ? `One sixth, because the deceased left ${dLabel}.`
        : 'One sixth, and then whatever remains as a residuary, because the deceased left only daughters or a son\u2019s daughter.',
      h === 'father' ? REF.parents : REF.grandfather);
    }
  }
  if (n.mother) {
    if (desc || sibCount >= 2) {
      put('mother', frac(1, 6), desc
        ? 'One sixth, because the deceased left children or a son\u2019s child.'
        : 'One sixth, because the deceased left two or more brothers and sisters (even those who are excluded still reduce the mother\u2019s share).', REF.parents);
    } else if (spouse && n.father) {
      put('mother', mul(sub(ONE, spouseShare), frac(1, 3)), 'One third of what remains after the spouse, not one third of the whole (al-\u2018Umariyyatayn: spouse, father and mother only). The father then receives twice her share.', REF.umar);
      steps.push('Spouse, father and mother only: the mother takes one third of what is left after the spouse, so that the father keeps twice her share (al-\u2018Umariyyatayn).');
    } else {
      put('mother', frac(1, 3), 'One third, because the deceased left no children and fewer than two brothers and sisters.', REF.parents);
      if (spouse && alive.grandfather) steps.push('With a spouse, the mother and the grandfather the mother takes one third of the whole estate: the \u2018Umariyyatayn rule is for the father only. Scholars recorded Abu Yusuf differing on this; ask a scholar if it arises.');
    }
  }
  const gms = (['maternalGrandmother', 'paternalGrandmother'] as HeirId[]).filter((h) => alive[h] > 0);
  for (const h of gms) put(h, mul(frac(1, 6), frac(1, gms.length)), gms.length > 1 ? 'The two grandmothers share one sixth equally.' : 'One sixth, because the mother is absent.', REF.grandmother);
  const girls = (h: HeirId, count: number, ref: string, whole: Frac) => put(h, count === 1 ? whole : frac(2, 3), count === 1 ? 'One half, as an only daughter.' : 'Two thirds shared equally, as two or more daughters.', ref);
  if (!n.son && alive.daughter) {
    girls('daughter', alive.daughter, REF.children, frac(1, 2));
    if (alive.daughter === 1) entries.get('daughter')!.basis = 'One half, as an only daughter with no son.';
  }
  if (alive.sonsDaughter && !n.son && !n.sonsSon) {
    if (!n.daughter) {
      girls('sonsDaughter', alive.sonsDaughter, REF.children, frac(1, 2));
      entries.get('sonsDaughter')!.basis = alive.sonsDaughter === 1 ? 'One half, as an only child\u2019s daughter standing in for a daughter.' : 'Two thirds shared equally, standing in for daughters.';
    } else {
      put('sonsDaughter', frac(1, 6), 'One sixth, completing the two thirds that belong to daughters, because there is one daughter.', REF.children);
    }
  }
  if (fs && !fb && !fsMg) {
    put('fullSister', fs === 1 ? frac(1, 2) : frac(2, 3), fs === 1 ? 'One half, as an only full sister with no children, father or grandfather.' : 'Two thirds shared equally, as two or more full sisters.', REF.siblings);
  }
  if (ps && !pb && !psMg && !fb) {
    if (fs === 0) put('paternalSister', ps === 1 ? frac(1, 2) : frac(2, 3), ps === 1 ? 'One half, as an only paternal half-sister.' : 'Two thirds shared equally, as two or more paternal half-sisters.', REF.siblings);
    else if (fs === 1) put('paternalSister', frac(1, 6), 'One sixth, completing the two thirds that belong to sisters, because there is one full sister.', REF.siblings);
  }
  const mc = alive.maternalBrother + alive.maternalSister;
  if (mc > 0) {
    const tot = mc === 1 ? frac(1, 6) : frac(1, 3);
    for (const h of ['maternalBrother', 'maternalSister'] as HeirId[]) {
      if (alive[h]) put(h, mul(tot, frac(alive[h], mc)), mc === 1 ? 'One sixth, as a single maternal half-sibling.' : 'One third shared equally among the maternal half-brothers and sisters, with no difference between male and female.', REF.siblingsMaternal);
    }
  }

  let F = ZERO;
  for (const e of entries.values()) F = add(F, e.frac);
  for (const h of HEIR_IDS) {
    const e = entries.get(h);
    if (e) fixedNote.push(`${label(h)}: ${fracText(e.frac)}. ${e.basis}`);
  }
  if (fixedNote.length) steps.push('Fixed shares first:', ...fixedNote.map((s) => `  ${s}`));

  let awl: [number, number] | undefined;
  let radd = false;
  let remainder: Frac | undefined;
  let R = ZERO;
  const baseOf = () => { let b = 1; for (const e of entries.values()) b = lcm(b, e.frac[1]); return b; };
  let base = baseOf();
  if (cmp(F, ONE) > 0) {
    const nb = (F[0] * base) / F[1];
    awl = [base, nb];
    for (const e of entries.values()) e.frac = div(e.frac, F);
    base = nb;
    steps.push(`The fixed shares add up to ${fracText(F)}, more than the whole. This is \u2018awl: the base ${awl[0]} is raised to ${awl[1]} and every share is reduced in the same proportion.`);
    warn('\u2018Awl applied: the fixed shares exceeded the estate, so every fixed share was reduced proportionally.');
  } else {
    R = sub(ONE, F);
  }

  const asabaNote: string[] = [];
  if (cmp(R, ZERO) > 0 && taker) {
    const mem = taker.members.filter(([h]) => alive[h] > 0);
    const units = mem.reduce((s, [h, w]) => s + w * alive[h], 0);
    for (const [h, w] of mem) {
      const part = mul(R, frac(w * alive[h], units));
      const old = entries.get(h);
      if (old) { old.frac = add(old.frac, part); old.basis += ' The remainder is also his, as a residuary.'; }
      else put(h, part, mem.length > 1 ? `Residuary: the remainder is divided so that each male receives twice the share of each female (${units} parts).` : 'Residuary: takes all that remains after the fixed shares.', REF.asaba);
    }
    asabaNote.push(`Residue ${fracText(R)} goes to ${taker.label}${mem.length > 1 ? `, divided in ${units} parts, two for each male and one for each female` : ''}.`);
    R = ZERO;
  } else if (cmp(R, ZERO) > 0) {
    const nonSpouse = [...entries.values()].filter((e) => e.heir !== 'husband' && e.heir !== 'wife');
    if (nonSpouse.length) {
      let N = ZERO;
      for (const e of nonSpouse) N = add(N, e.frac);
      const target = sub(ONE, spouseShare);
      for (const e of nonSpouse) e.frac = mul(div(e.frac, N), target);
      radd = true;
      asabaNote.push(`No residuary heir exists, so the remaining ${fracText(R)} returns (radd) to the fixed-share heirs other than the spouse, in proportion to their shares.`);
      if (spouse) warn('Classical Hanafi texts give no radd to a spouse. Later Hanafi jurists allowed radd to a spouse when there is no other heir at all and no distant kindred; follow your scholar on local practice.');
    } else {
      remainder = R;
      asabaNote.push(`No listed heir can take the remaining ${fracText(R)}.`);
      warn('Part of the estate has no listed heir. It passes to distant kindred (dhawu al-arham), such as a daughter\u2019s children, a sister\u2019s children or maternal uncles and aunts, and if none exist, to the public treasury. Later Hanafi jurists allowed radd to a lone spouse in that last case. The calculator does not decide this; ask a scholar.');
    }
    R = ZERO;
  }
  steps.push(...asabaNote);
  if (cmp(F, ONE) === 0 && taker && !asabaNote.length && fixedNote.length) steps.push('The fixed shares use the whole estate, so the residuaries receive nothing.');

  // ---- blocked list
  const blocked: Blocked[] = [];
  for (const h of HEIR_IDS) {
    if (n[h] === 0 || entries.has(h)) continue;
    const b = blockedMap.get(h);
    if (b) { blocked.push({ heir: h, by: b.by, reason: b.reason }); continue; }
    const r = RANK[h];
    if (taker && r !== undefined && r > takerRank) blocked.push({ heir: h, by: taker.label, reason: `A nearer male line (${taker.label}) takes the remainder first.` });
    else blocked.push({ heir: h, by: 'the fixed shares', reason: 'Nothing remains for the residuaries after the fixed shares.' });
  }
  if (blocked.some((b) => b.heir === 'fullBrother' && b.by === 'the fixed shares') && mc >= 2 && cmp(F, ONE) === 0) {
    steps.push('Husband, mother or grandmother, two or more maternal half-siblings and full brothers: the fixed shares use the whole estate. The Hanafi school gives the full brothers nothing and does not make them share in the maternal third (the Mushtaraka resolution of other schools is not used).');
  }
  if (!entries.size && !remainder) remainder = ONE;
  if (remainder && !entries.size) warn('No listed heir was entered. The estate passes to distant kindred or the public treasury; ask a scholar.');

  if (n.wife) warn('If a wife is pregnant, the unborn child may inherit. Do not divide the estate until the birth; the shares depend on the child.');
  if (deceased === 'female') warn('If the deceased woman herself was pregnant at death, the unborn child may inherit. Wait for the birth before dividing.');
  warn('If any heir is missing (whereabouts unknown), that share must be held back until a court or scholar rules. The calculator does not guess.');
  if (n.sonsSon || n.sonsDaughter) warn('Only one generation below a son is covered. Grandchildren of a son are not calculated here.');

  // ---- output
  const shares: Share[] = [];
  let sum = remainder ?? ZERO;
  for (const h of HEIR_IDS) {
    const e = entries.get(h);
    if (!e || alive[h] === 0) continue;
    sum = add(sum, e.frac);
    shares.push({ heir: h, count: alive[h], fraction: e.frac, each: div(e.frac, frac(alive[h])), amount: Number(portion(netC, e.frac)) / 100, basis: e.basis, ref: e.ref });
  }
  if (cmp(sum, ONE) !== 0) throw new Error(`Shares add up to ${fracText(sum)}, not 1`);
  if (shares.length) base = Math.max(1, awl ? awl[1] : baseOf());
  else base = 1;
  const res: Result = {
    net: Number(netC) / 100, bequestApplied: Number(bequestC) / 100, base, radd, shares, blocked, steps, warnings,
  };
  if (awl) res.awl = awl;
  if (remainder) res.remainder = remainder;
  return res;
}
