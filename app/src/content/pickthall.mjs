// Common digital copies of Pickthall's translation replaced "God" with "Allah" even where he wrote of a god
// ("There is no Allah save Him"). This restores the wording of the printed editions. Each phrase was compared
// with four scanned printings (1930 and later), see docs/pickthall-check.md. The Arabic text is never touched.
const FIXES = [
  [/\b(no|any|other|One|our|[Yy]our) Allah\b/g, '$1 God'],
  [/\b(the|art) Allah-fearing\b/g, '$1 God-fearing'],
  [/\bWho is the Allah Who\b/g, 'Who is the God Who'],
  [/\bthe House \(of Allah\) or visiteth\b/g, 'the House (of God) or visiteth'],
  [/\(who were Allah(['’]s) messengers\)/g, '(who were God$1 messengers)'],
  [/\bin the heaven is Allah, and in the earth Allah\b/g, 'in the heaven is God, and in the earth God'],
];
/** @param {string} text @returns {string} */
export const restorePickthall = text => FIXES.reduce((line, [find, put]) => line.replace(/** @type {RegExp} */ (find), /** @type {string} */ (put)), text);
