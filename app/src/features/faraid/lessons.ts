import type { Estate, Frac, HeirId } from './solver.ts';

/**
 * Ten graded practice problems, easiest first. Every answer is checked against the solver by solver.test.mjs.
 * Amounts are given in an unnamed currency unit; the rules do not depend on it.
 */
export type Lesson = {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  story: string;
  deceased: 'male' | 'female';
  estate: Estate;
  heirs: Partial<Record<HeirId, number>>;
  question: string;
  /** Total fraction of the estate for each kind of heir. */
  answer: Partial<Record<HeirId, Frac>>;
  /** Money each kind of heir receives, for lessons that ask for amounts. */
  amounts?: Partial<Record<HeirId, number>>;
  awl?: [number, number];
  steps: string[];
  takeaway: string;
};

const none = { funeral: 0, debts: 0, bequest: 0 };

export const LESSONS: Lesson[] = [
  {
    id: 'wife-and-son', level: 1, title: 'A fixed share and a remainder',
    story: 'A man dies. He leaves a wife and one son. The estate is 80,000, with no funeral costs, debts or bequest to take out.',
    deceased: 'male', estate: { gross: 80000, ...none }, heirs: { wife: 1, son: 1 },
    question: 'What fraction of the estate does each receive, and how much money?',
    answer: { wife: [1, 8], son: [7, 8] }, amounts: { wife: 10000, son: 70000 },
    steps: [
      'Start with the fixed shares. A wife receives one eighth when the deceased left a child (Qur\u2019an 4:12). Here that is 80,000 / 8 = 10,000.',
      'The son has no fixed share. A son is a residuary: he takes what is left after the fixed shares.',
      'What is left is 1 - 1/8 = 7/8 of the estate, which is 70,000.',
      'Check: 10,000 + 70,000 = 80,000. The shares add up to the whole estate.',
    ],
    takeaway: 'Fixed shares are paid first. The residuary takes what remains.',
  },
  {
    id: 'father-and-mother', level: 1, title: 'Parents alone',
    story: 'A man dies leaving only his father and his mother. He has no children, no spouse and no brothers or sisters. The estate is 90,000, with nothing to take out.',
    deceased: 'male', estate: { gross: 90000, ...none }, heirs: { father: 1, mother: 1 },
    question: 'What does each parent receive?',
    answer: { mother: [1, 3], father: [2, 3] }, amounts: { mother: 30000, father: 60000 },
    steps: [
      'With no children and fewer than two brothers and sisters, the mother receives one third (Qur\u2019an 4:11). That is 30,000.',
      'The father has no fixed share when there are no descendants. He is a residuary and takes what remains.',
      'What remains is 2/3, which is 60,000.',
      'Notice that the father receives twice the mother\u2019s share. That ratio comes back in Lesson 5.',
    ],
    takeaway: 'A father with no descendants is a residuary. He takes what the fixed shares leave.',
  },
  {
    id: 'funeral-debts-bequest', level: 2, title: 'Funeral, debts, bequest, then heirs',
    story: 'A man dies leaving a son and a daughter. His estate is 100,000. The funeral cost 2,000, he owed 8,000, and he left a bequest of 40,000 to a charity.',
    deceased: 'male', estate: { gross: 100000, funeral: 2000, debts: 8000, bequest: 40000 }, heirs: { son: 1, daughter: 1 },
    question: 'How much of the bequest is valid, and what does each child receive?',
    answer: { son: [2, 3], daughter: [1, 3] }, amounts: { son: 40000, daughter: 20000 },
    steps: [
      'The order is fixed: funeral costs, then debts, then the bequest, then the heirs.',
      'Funeral and debts: 100,000 - 2,000 - 8,000 = 90,000.',
      'A bequest is valid for at most one third of what is left, without the heirs\u2019 consent. One third of 90,000 is 30,000, so only 30,000 of the 40,000 stands. The heirs may agree to more after the death; this lesson assumes they do not.',
      'The heirs divide 90,000 - 30,000 = 60,000.',
      'A son and a daughter are both residuaries together, and the male receives twice the female. That makes 3 parts: 2 parts for the son (40,000) and 1 part for the daughter (20,000).',
    ],
    takeaway: 'Deduct in order, cap the bequest at one third, and only then divide among the heirs.',
  },
  {
    id: 'husband-and-daughter', level: 2, title: 'When the fixed shares leave something over',
    story: 'A woman dies leaving a husband and one daughter. The estate is 80,000. There is no father, no son and no other relative on the list.',
    deceased: 'female', estate: { gross: 80000, ...none }, heirs: { husband: 1, daughter: 1 },
    question: 'What does each receive?',
    answer: { husband: [1, 4], daughter: [3, 4] }, amounts: { husband: 20000, daughter: 60000 },
    steps: [
      'The husband receives one quarter because she left a child (Qur\u2019an 4:12): 20,000.',
      'An only daughter receives one half (Qur\u2019an 4:11): 40,000.',
      'The fixed shares total 1/4 + 1/2 = 3/4. One quarter is left over and there is no residuary to take it.',
      'The leftover goes back to the heirs by fixed share (this is called radd). In the classical Hanafi position the spouse does not take part in radd, so the whole leftover goes to the daughter.',
      'The daughter therefore receives 1/2 + 1/4 = 3/4, which is 60,000. The husband keeps his one quarter, 20,000.',
    ],
    takeaway: 'If nothing is left for residuaries, the leftover returns to the fixed-share heirs, but not to the spouse.',
  },
  {
    id: 'umariyyatayn', level: 3, title: 'Spouse, father and mother',
    story: 'A woman dies leaving a husband, a father and a mother. She has no children and no brothers or sisters. The estate is 120,000.',
    deceased: 'female', estate: { gross: 120000, ...none }, heirs: { husband: 1, father: 1, mother: 1 },
    question: 'What does each receive?',
    answer: { husband: [1, 2], mother: [1, 6], father: [1, 3] }, amounts: { husband: 60000, mother: 20000, father: 40000 },
    steps: [
      'The husband receives one half because there are no children: 60,000.',
      'If the mother simply took one third of the whole (40,000), the father would be left with 20,000, which is less than hers. The Companions (RA) ruled that the mother takes one third of what remains after the spouse. This case and its twin with a wife are called al-\u2018Umariyyatayn.',
      'What remains after the husband is 60,000. One third of it is 20,000 for the mother, which is 1/6 of the whole.',
      'The father is a residuary and takes the rest: 40,000, which is 1/3 of the whole. He receives twice the mother.',
    ],
    takeaway: 'Spouse, father and mother only: the mother takes one third of the remainder after the spouse.',
  },
  {
    id: 'daughter-and-sister', level: 3, title: 'A sister as a residuary with a daughter',
    story: 'A man dies leaving a daughter and a full sister. The estate is 60,000. There is no son, no father and no grandfather.',
    deceased: 'male', estate: { gross: 60000, ...none }, heirs: { daughter: 1, fullSister: 1 },
    question: 'What does each receive?',
    answer: { daughter: [1, 2], fullSister: [1, 2] }, amounts: { daughter: 30000, fullSister: 30000 },
    steps: [
      'An only daughter receives one half (Qur\u2019an 4:11): 30,000.',
      'A full sister would receive one half if she stood alone (Qur\u2019an 4:176). But when the deceased leaves daughters, full sisters become residuaries along with them, as if they were brothers.',
      'She therefore takes what is left after the daughter: 1 - 1/2 = 1/2, which is 30,000.',
      'A son or a father would have excluded her. Neither is present, so she inherits.',
    ],
    takeaway: 'Sisters become residuaries when the deceased leaves daughters and no son, father or grandfather.',
  },
  {
    id: 'minbariyyah', level: 4, title: '\u2018Awl: shares that add up to more than one',
    story: 'A man dies leaving a wife, two daughters, a father and a mother. The estate is 270,000.',
    deceased: 'male', estate: { gross: 270000, ...none }, heirs: { wife: 1, daughter: 2, father: 1, mother: 1 },
    question: 'What does each receive?',
    answer: { wife: [1, 9], daughter: [16, 27], father: [4, 27], mother: [4, 27] },
    amounts: { wife: 30000, daughter: 160000, father: 40000, mother: 40000 }, awl: [24, 27],
    steps: [
      'Write each fixed share over a common base of 24. The wife has 1/8 = 3/24, the two daughters share 2/3 = 16/24, the father has 1/6 = 4/24 (there are daughters, so he takes one sixth and then any remainder) and the mother has 1/6 = 4/24.',
      'Add them: 3 + 16 + 4 + 4 = 27. That is more than the 24 parts that exist.',
      'The remedy is \u2018awl: raise the base from 24 to 27. Everyone keeps the same number of parts but each part is now 1/27 of the estate. Everyone\u2019s share is reduced in the same proportion.',
      'With 270,000, each part is 10,000. The wife receives 3 parts (30,000), the daughters 16 parts (160,000, so 80,000 each), the father 4 parts (40,000) and the mother 4 parts (40,000).',
      'Nothing remains, so the father receives no extra remainder as a residuary.',
    ],
    takeaway: 'When fixed shares exceed the whole, raise the base to the total of the parts.',
  },
  {
    id: 'grandfather-and-sister', level: 4, title: 'The grandfather and a sister (Abu Hanifah)',
    story: 'A man dies leaving his father\u2019s father (the paternal grandfather), his mother and a full sister. His father is already dead. The estate is 90,000.',
    deceased: 'male', estate: { gross: 90000, ...none }, heirs: { grandfather: 1, mother: 1, fullSister: 1 },
    question: 'What does each receive?',
    answer: { grandfather: [2, 3], mother: [1, 3] }, amounts: { grandfather: 60000, mother: 30000 },
    steps: [
      'In the Hanafi school the grandfather stands in the place of the father when the father is absent. This is the position of Abu Hanifah. He therefore excludes brothers and sisters of every kind, so the full sister receives nothing.',
      'The mother receives one third. One sister alone does not reduce her to one sixth (two or more brothers and sisters are needed): 30,000.',
      'The grandfather is a residuary and takes what remains: 2/3, which is 60,000.',
      'Other schools, and two of Abu Hanifah\u2019s students, let the sister share with the grandfather. This app follows the Hanafi position and says so in every answer.',
    ],
    takeaway: 'In the Hanafi school the grandfather excludes brothers and sisters, as the father would.',
  },
  {
    id: 'hanafi-mushtaraka', level: 5, title: 'Maternal half-siblings and a full brother',
    story: 'A woman dies leaving a husband, a mother, two maternal half-brothers and a full brother. The estate is 120,000.',
    deceased: 'female', estate: { gross: 120000, ...none }, heirs: { husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 },
    question: 'What does each receive?',
    answer: { husband: [1, 2], mother: [1, 6], maternalBrother: [1, 3] }, amounts: { husband: 60000, mother: 20000, maternalBrother: 40000 },
    steps: [
      'The husband receives one half: 60,000.',
      'The mother receives one sixth, because there are two or more brothers and sisters: 20,000.',
      'The two maternal half-brothers share one third equally, 20,000 each: 40,000 in all.',
      '1/2 + 1/6 + 1/3 = 1. The fixed shares use the whole estate.',
      'The full brother is a residuary and receives what remains, which is nothing. The Hanafi school stops here. Other schools let the full brother share in the maternal third; the Hanafi school does not.',
    ],
    takeaway: 'A residuary receives only what is left. If nothing is left, he receives nothing.',
  },
  {
    id: 'radd-with-wife', level: 5, title: 'Radd when a wife is among the heirs',
    story: 'A man dies leaving a wife, two daughters and a mother. The estate is 400,000.',
    deceased: 'male', estate: { gross: 400000, ...none }, heirs: { wife: 1, daughter: 2, mother: 1 },
    question: 'What does each receive?',
    answer: { wife: [1, 8], daughter: [7, 10], mother: [7, 40] },
    amounts: { wife: 50000, daughter: 280000, mother: 70000 },
    steps: [
      'Base 24: wife 1/8 = 3 parts, two daughters 2/3 = 16 parts, mother 1/6 = 4 parts. The total is 23 parts, so one part (1/24) is left over and no residuary exists.',
      'The wife is not part of radd in the classical Hanafi position. She keeps 1/8, which is 50,000.',
      'The daughters and the mother share everything else, which is 7/8 of the estate (350,000), in the proportion of their shares, 16 to 4, which is 4 to 1.',
      'Daughters: 4/5 of 350,000 = 280,000. Mother: 1/5 of 350,000 = 70,000. As fractions of the whole estate that is 7/10 and 7/40.',
      'Check: 50,000 + 280,000 + 70,000 = 400,000.',
      'Some later Hanafi jurists allowed radd to a spouse in other situations. Ask a scholar about local practice.',
    ],
    takeaway: 'In radd the spouse keeps the fixed share. The other fixed-share heirs divide the rest in proportion to their shares.',
  },
];
