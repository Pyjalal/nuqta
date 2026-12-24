import type { HeirId } from './solver.ts';

/**
 * Worked cases for the Hanafi faraid solver. Each expected answer was worked out by hand from the rules in
 * docs/faraid-sources.md, independently of the solver code. `source` names the chapter of the Hanafi text
 * where the rule is taught (al-Sirajiyyah by Sirajuddin al-Sajawandi); page numbers are not claimed.
 * Shares are the total for the group of heirs of that kind, as [numerator, denominator].
 */
export type Case = {
  id: string;
  title: string;
  source: string;
  deceased: 'male' | 'female';
  heirs: Partial<Record<HeirId, number>>;
  expect: Partial<Record<HeirId, [number, number]>>;
  awl?: [number, number];
  radd?: boolean;
  remainder?: [number, number];
};

const S = 'al-Sirajiyyah, ';
const m = 'male' as const;
const f = 'female' as const;

export const CASES: Case[] = [
  { id: 'wife-son', title: 'Wife and son', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { wife: 1, son: 1 }, expect: { wife: [1, 8], son: [7, 8] } },
  { id: 'husband-son', title: 'Husband and son', source: `${S}chapter on the fixed shares`, deceased: f, heirs: { husband: 1, son: 1 }, expect: { husband: [1, 4], son: [3, 4] } },
  { id: 'wife-nephew', title: 'Wife and a full brother\u2019s son', source: `${S}chapter on the residuaries`, deceased: m, heirs: { wife: 1, fullNephew: 1 }, expect: { wife: [1, 4], fullNephew: [3, 4] } },
  { id: 'two-sons-daughter', title: 'Two sons and a daughter', source: `${S}chapter on the residuaries`, deceased: m, heirs: { son: 2, daughter: 1 }, expect: { son: [4, 5], daughter: [1, 5] } },
  { id: 'full-family', title: 'Wife, two sons, daughter, father and mother', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { wife: 1, son: 2, daughter: 1, father: 1, mother: 1 }, expect: { wife: [1, 8], son: [13, 30], daughter: [13, 120], father: [1, 6], mother: [1, 6] } },
  { id: 'father-son', title: 'Father and son', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { father: 1, son: 1 }, expect: { father: [1, 6], son: [5, 6] } },
  { id: 'father-sons-son', title: 'Father and son\u2019s son', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { father: 1, sonsSon: 1 }, expect: { father: [1, 6], sonsSon: [5, 6] } },
  { id: 'son-excludes-sons-son', title: 'Son and son\u2019s son', source: `${S}chapter on exclusion (hajb)`, deceased: m, heirs: { son: 1, sonsSon: 1 }, expect: { son: [1, 1] } },
  { id: 'daughter-parents', title: 'Daughter, father and mother', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { daughter: 1, father: 1, mother: 1 }, expect: { daughter: [1, 2], mother: [1, 6], father: [1, 3] } },
  { id: 'two-daughters-parents', title: 'Two daughters, father and mother', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { daughter: 2, father: 1, mother: 1 }, expect: { daughter: [2, 3], mother: [1, 6], father: [1, 6] } },
  { id: 'daughter-sons-daughter-parents', title: 'Daughter, son\u2019s daughter, father and mother', source: `${S}chapter on the son\u2019s daughters`, deceased: m, heirs: { daughter: 1, sonsDaughter: 1, father: 1, mother: 1 }, expect: { daughter: [1, 2], sonsDaughter: [1, 6], father: [1, 6], mother: [1, 6] } },
  { id: 'two-daughters-sons-daughter', title: 'Two daughters and a son\u2019s daughter', source: `${S}chapter on the son\u2019s daughters`, deceased: m, heirs: { daughter: 2, sonsDaughter: 1 }, expect: { daughter: [1, 1] }, radd: true },
  { id: 'two-daughters-sons-son-and-daughter', title: 'Two daughters, a son\u2019s son and a son\u2019s daughter', source: `${S}chapter on the son\u2019s daughters`, deceased: m, heirs: { daughter: 2, sonsSon: 1, sonsDaughter: 1 }, expect: { daughter: [2, 3], sonsSon: [2, 9], sonsDaughter: [1, 9] } },
  { id: 'sons-daughter-alone', title: 'A son\u2019s daughter alone', source: `${S}chapter on radd`, deceased: m, heirs: { sonsDaughter: 1 }, expect: { sonsDaughter: [1, 1] }, radd: true },
  { id: 'wife-daughter-sons-son', title: 'Wife, daughter and son\u2019s son', source: `${S}chapter on the son\u2019s children`, deceased: m, heirs: { wife: 1, daughter: 1, sonsSon: 1 }, expect: { wife: [1, 8], daughter: [1, 2], sonsSon: [3, 8] } },
  { id: 'parents-only', title: 'Father and mother only', source: `${S}chapter on the fixed shares`, deceased: m, heirs: { father: 1, mother: 1 }, expect: { mother: [1, 3], father: [2, 3] } },
  { id: 'umariyyatayn-husband', title: 'Husband, father and mother (first \u2018Umariyyah)', source: `${S}chapter on the two cases of \u2018Umar (RA)`, deceased: f, heirs: { husband: 1, father: 1, mother: 1 }, expect: { husband: [1, 2], mother: [1, 6], father: [1, 3] } },
  { id: 'umariyyatayn-wife', title: 'Wife, father and mother (second \u2018Umariyyah)', source: `${S}chapter on the two cases of \u2018Umar (RA)`, deceased: m, heirs: { wife: 1, father: 1, mother: 1 }, expect: { wife: [1, 4], mother: [1, 4], father: [1, 2] } },
  { id: 'mother-two-brothers', title: 'Mother and two full brothers', source: `${S}chapter on the mother`, deceased: m, heirs: { mother: 1, fullBrother: 2 }, expect: { mother: [1, 6], fullBrother: [5, 6] } },
  { id: 'mother-one-brother', title: 'Mother and one full brother', source: `${S}chapter on the mother`, deceased: m, heirs: { mother: 1, fullBrother: 1 }, expect: { mother: [1, 3], fullBrother: [2, 3] } },
  { id: 'mother-two-different-brothers', title: 'Mother, full brother and paternal half-brother', source: `${S}chapter on the mother`, deceased: m, heirs: { mother: 1, fullBrother: 1, paternalBrother: 1 }, expect: { mother: [1, 6], fullBrother: [5, 6] } },
  { id: 'father-mother-two-brothers', title: 'Father, mother and two full brothers', source: `${S}chapter on exclusion (hajb)`, deceased: m, heirs: { father: 1, mother: 1, fullBrother: 2 }, expect: { mother: [1, 6], father: [5, 6] } },
  { id: 'minbariyyah', title: 'Wife, two daughters, father and mother (al-Minbariyyah)', source: `${S}chapter on \u2018awl`, deceased: m, heirs: { wife: 1, daughter: 2, father: 1, mother: 1 }, expect: { wife: [1, 9], daughter: [16, 27], father: [4, 27], mother: [4, 27] }, awl: [24, 27] },
  { id: 'awl-husband-sisters-mother', title: 'Husband, two full sisters and mother', source: `${S}chapter on \u2018awl`, deceased: f, heirs: { husband: 1, fullSister: 2, mother: 1 }, expect: { husband: [3, 8], fullSister: [1, 2], mother: [1, 8] }, awl: [6, 8] },
  { id: 'awl-ten', title: 'Husband, mother, two full sisters and two maternal half-siblings', source: `${S}chapter on \u2018awl`, deceased: f, heirs: { husband: 1, mother: 1, fullSister: 2, maternalBrother: 1, maternalSister: 1 }, expect: { husband: [3, 10], mother: [1, 10], fullSister: [2, 5], maternalBrother: [1, 10], maternalSister: [1, 10] }, awl: [6, 10] },
  { id: 'awl-husband-two-daughters-parents', title: 'Husband, two daughters, father and mother', source: `${S}chapter on \u2018awl`, deceased: f, heirs: { husband: 1, daughter: 2, father: 1, mother: 1 }, expect: { husband: [1, 5], daughter: [8, 15], father: [2, 15], mother: [2, 15] }, awl: [12, 15] },
  { id: 'awl-husband-daughter-parents', title: 'Husband, daughter, father and mother', source: `${S}chapter on \u2018awl`, deceased: f, heirs: { husband: 1, daughter: 1, father: 1, mother: 1 }, expect: { husband: [3, 13], daughter: [6, 13], father: [2, 13], mother: [2, 13] }, awl: [12, 13] },
  { id: 'awl-wife-mother-sisters', title: 'Wife, mother and two full sisters', source: `${S}chapter on \u2018awl`, deceased: m, heirs: { wife: 1, mother: 1, fullSister: 2 }, expect: { wife: [3, 13], mother: [2, 13], fullSister: [8, 13] }, awl: [12, 13] },
  { id: 'awl-husband-mother-paternal-sister', title: 'Husband, mother and a paternal half-sister', source: `${S}chapter on \u2018awl`, deceased: f, heirs: { husband: 1, mother: 1, paternalSister: 1 }, expect: { husband: [3, 8], mother: [1, 4], paternalSister: [3, 8] }, awl: [6, 8] },
  { id: 'mushtaraka-one-brother', title: 'Husband, mother, two maternal half-siblings and a full brother (Hanafi resolution)', source: `${S}chapter on the full brothers and the maternal siblings`, deceased: f, heirs: { husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 }, expect: { husband: [1, 2], mother: [1, 6], maternalBrother: [1, 3] } },
  { id: 'mushtaraka-two-brothers', title: 'The same with two full brothers', source: `${S}chapter on the full brothers and the maternal siblings`, deceased: f, heirs: { husband: 1, mother: 1, maternalBrother: 1, maternalSister: 1, fullBrother: 2 }, expect: { husband: [1, 2], mother: [1, 6], maternalBrother: [1, 6], maternalSister: [1, 6] } },
  { id: 'mushtaraka-brother-sister', title: 'The same with a full brother and a full sister', source: `${S}chapter on the full brothers and the maternal siblings`, deceased: f, heirs: { husband: 1, mother: 1, maternalSister: 2, fullBrother: 1, fullSister: 1 }, expect: { husband: [1, 2], mother: [1, 6], maternalSister: [1, 3] } },
  { id: 'husband-daughter-radd', title: 'Husband and daughter', source: `${S}chapter on radd`, deceased: f, heirs: { husband: 1, daughter: 1 }, expect: { husband: [1, 4], daughter: [3, 4] }, radd: true },
  { id: 'husband-mother-radd', title: 'Husband and mother', source: `${S}chapter on radd`, deceased: f, heirs: { husband: 1, mother: 1 }, expect: { husband: [1, 2], mother: [1, 2] }, radd: true },
  { id: 'four-wives-daughter', title: 'Four wives and a daughter', source: `${S}chapter on radd`, deceased: m, heirs: { wife: 4, daughter: 1 }, expect: { wife: [1, 8], daughter: [7, 8] }, radd: true },
  { id: 'wife-two-daughters-mother-radd', title: 'Wife, two daughters and mother (radd beside a wife)', source: `${S}chapter on radd`, deceased: m, heirs: { wife: 1, daughter: 2, mother: 1 }, expect: { wife: [1, 8], daughter: [7, 10], mother: [7, 40] }, radd: true },
  { id: 'wife-sister-radd', title: 'Wife and full sister', source: `${S}chapter on radd`, deceased: m, heirs: { wife: 1, fullSister: 1 }, expect: { wife: [1, 4], fullSister: [3, 4] }, radd: true },
  { id: 'maternal-brother-radd', title: 'A maternal half-brother alone', source: `${S}chapter on radd`, deceased: m, heirs: { maternalBrother: 1 }, expect: { maternalBrother: [1, 1] }, radd: true },
  { id: 'maternal-pair-radd', title: 'A maternal half-brother and half-sister', source: `${S}chapter on radd`, deceased: m, heirs: { maternalBrother: 1, maternalSister: 1 }, expect: { maternalBrother: [1, 2], maternalSister: [1, 2] }, radd: true },
  { id: 'maternal-sister-full-brother', title: 'Maternal half-sister and full brother', source: `${S}chapter on the maternal siblings`, deceased: m, heirs: { maternalSister: 1, fullBrother: 1 }, expect: { maternalSister: [1, 6], fullBrother: [5, 6] } },
  { id: 'sister-with-daughter', title: 'Daughter and full sister', source: `${S}chapter on sisters as residuaries with daughters`, deceased: m, heirs: { daughter: 1, fullSister: 1 }, expect: { daughter: [1, 2], fullSister: [1, 2] } },
  { id: 'paternal-sister-with-daughter', title: 'Daughter and paternal half-sister', source: `${S}chapter on sisters as residuaries with daughters`, deceased: m, heirs: { daughter: 1, paternalSister: 1 }, expect: { daughter: [1, 2], paternalSister: [1, 2] } },
  { id: 'sister-blocks-paternal-sister', title: 'Daughter, full sister and paternal half-sister', source: `${S}chapter on sisters as residuaries with daughters`, deceased: m, heirs: { daughter: 1, fullSister: 1, paternalSister: 1 }, expect: { daughter: [1, 2], fullSister: [1, 2] } },
  { id: 'daughter-sons-daughter-sister', title: 'Daughter, son\u2019s daughter and full sister', source: `${S}chapter on sisters as residuaries with daughters`, deceased: m, heirs: { daughter: 1, sonsDaughter: 1, fullSister: 1 }, expect: { daughter: [1, 2], sonsDaughter: [1, 6], fullSister: [1, 3] } },
  { id: 'brother-sister', title: 'Full brother and full sister', source: `${S}chapter on the brothers and sisters`, deceased: m, heirs: { fullBrother: 1, fullSister: 1 }, expect: { fullBrother: [2, 3], fullSister: [1, 3] } },
  { id: 'full-excludes-paternal', title: 'Full brother and paternal half-brother', source: `${S}chapter on exclusion (hajb)`, deceased: m, heirs: { fullBrother: 1, paternalBrother: 1 }, expect: { fullBrother: [1, 1] } },
  { id: 'two-sisters-paternal-sister', title: 'Two full sisters and a paternal half-sister', source: `${S}chapter on the brothers and sisters`, deceased: m, heirs: { fullSister: 2, paternalSister: 1 }, expect: { fullSister: [1, 1] }, radd: true },
  { id: 'two-sisters-paternal-pair', title: 'Two full sisters, a paternal half-brother and a paternal half-sister', source: `${S}chapter on the brothers and sisters`, deceased: m, heirs: { fullSister: 2, paternalBrother: 1, paternalSister: 1 }, expect: { fullSister: [2, 3], paternalBrother: [2, 9], paternalSister: [1, 9] } },
  { id: 'sister-paternal-sister', title: 'One full sister and one paternal half-sister', source: `${S}chapter on the brothers and sisters`, deceased: m, heirs: { fullSister: 1, paternalSister: 1 }, expect: { fullSister: [3, 4], paternalSister: [1, 4] }, radd: true },
  { id: 'husband-sister-paternal-brother', title: 'Husband, full sister and paternal half-brother', source: `${S}chapter on the brothers and sisters`, deceased: f, heirs: { husband: 1, fullSister: 1, paternalBrother: 1 }, expect: { husband: [1, 2], fullSister: [1, 2] } },
  { id: 'grandfather-brother', title: 'Grandfather and full brother (Abu Hanifah)', source: `${S}chapter on the grandfather`, deceased: m, heirs: { grandfather: 1, fullBrother: 1 }, expect: { grandfather: [1, 1] } },
  { id: 'grandfather-mother-sister', title: 'Grandfather, mother and full sister (Abu Hanifah)', source: `${S}chapter on the grandfather`, deceased: m, heirs: { grandfather: 1, mother: 1, fullSister: 1 }, expect: { grandfather: [2, 3], mother: [1, 3] } },
  { id: 'akdariyyah-hanafi', title: 'Husband, mother, grandfather and full sister (al-Akdariyyah, Hanafi answer)', source: `${S}chapter on the grandfather`, deceased: f, heirs: { husband: 1, mother: 1, grandfather: 1, fullSister: 1 }, expect: { husband: [1, 2], mother: [1, 3], grandfather: [1, 6] } },
  { id: 'grandfather-son', title: 'Grandfather and son', source: `${S}chapter on the grandfather`, deceased: m, heirs: { grandfather: 1, son: 1 }, expect: { grandfather: [1, 6], son: [5, 6] } },
  { id: 'grandfather-daughter', title: 'Grandfather and daughter', source: `${S}chapter on the grandfather`, deceased: m, heirs: { grandfather: 1, daughter: 1 }, expect: { grandfather: [1, 2], daughter: [1, 2] } },
  { id: 'father-excludes-grandfather', title: 'Father and grandfather', source: `${S}chapter on exclusion (hajb)`, deceased: m, heirs: { father: 1, grandfather: 1 }, expect: { father: [1, 1] } },
  { id: 'grandmother-blocked-by-mother', title: 'Mother, father\u2019s mother and full brother', source: `${S}chapter on the grandmothers`, deceased: m, heirs: { mother: 1, paternalGrandmother: 1, fullBrother: 1 }, expect: { mother: [1, 3], fullBrother: [2, 3] } },
  { id: 'two-grandmothers', title: 'Both grandmothers and a full brother', source: `${S}chapter on the grandmothers`, deceased: m, heirs: { maternalGrandmother: 1, paternalGrandmother: 1, fullBrother: 1 }, expect: { maternalGrandmother: [1, 12], paternalGrandmother: [1, 12], fullBrother: [5, 6] } },
  { id: 'father-blocks-paternal-grandmother', title: 'Father, mother\u2019s mother and father\u2019s mother', source: `${S}chapter on the grandmothers`, deceased: m, heirs: { father: 1, maternalGrandmother: 1, paternalGrandmother: 1 }, expect: { maternalGrandmother: [1, 6], father: [5, 6] } },
  { id: 'nephews', title: 'Wife, full and paternal half-brother\u2019s sons', source: `${S}chapter on the residuaries`, deceased: m, heirs: { wife: 1, fullNephew: 1, paternalNephew: 1 }, expect: { wife: [1, 4], fullNephew: [3, 4] } },
  { id: 'husband-uncle', title: 'Husband and paternal uncle', source: `${S}chapter on the residuaries`, deceased: f, heirs: { husband: 1, paternalUncle: 1 }, expect: { husband: [1, 2], paternalUncle: [1, 2] } },
  { id: 'uncles', title: 'Husband, full uncle and paternal uncle', source: `${S}chapter on the residuaries`, deceased: f, heirs: { husband: 1, fullUncle: 1, paternalUncle: 1 }, expect: { husband: [1, 2], fullUncle: [1, 2] } },
  { id: 'cousins', title: 'Wife and two kinds of cousin', source: `${S}chapter on the residuaries`, deceased: m, heirs: { wife: 1, fullCousin: 1, paternalCousin: 2 }, expect: { wife: [1, 4], fullCousin: [3, 4] } },
  { id: 'nephew-with-sister-fixed', title: 'Full sister and full brother\u2019s son', source: `${S}chapter on the residuaries`, deceased: m, heirs: { fullSister: 1, fullNephew: 1 }, expect: { fullSister: [1, 2], fullNephew: [1, 2] } },
  { id: 'brother-blocks-nephew', title: 'Paternal half-brother and full brother\u2019s son', source: `${S}chapter on exclusion (hajb)`, deceased: m, heirs: { paternalBrother: 1, fullNephew: 1 }, expect: { paternalBrother: [1, 1] } },
  { id: 'husband-alone', title: 'Husband alone (no heir for the rest)', source: `${S}chapter on radd and distant kindred`, deceased: f, heirs: { husband: 1 }, expect: { husband: [1, 2] }, remainder: [1, 2] },
];
