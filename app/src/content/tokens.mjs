// How Ask the Sources splits text into words. The index builder (app/search-index.mjs) and the search (rag.ts)
// share this file, so a question and the passages are always read the same way.
export const DOCS_PER_FILE = 32;
export const TERM_FILES = 128;
const stop = new Set('a an the and or but if of in on at to for from with by as is are was were be been being it its this that these those he she they them his her their you your we our i me my who what how do does did can could should would will shall about into than then there have has had not say says said tell source sources text texts please question according regarding'.split(' '));
const synonyms = new Map(Object.entries({ prayer: ['salah', 'salat', 'namaz', 'prayers'], ablution: ['wudu', 'wudhu', 'wudoo'], alms: ['zakat', 'zakah', 'charity'], fast: ['sawm', 'siyam', 'fasting', 'fasts'], god: ['allah'], quran: ['koran', 'qur’an', 'qur\'an'], intention: ['niyyah', 'intentions'], pilgrimage: ['hajj'], remembrance: ['dhikr', 'zikr'], patience: ['sabr'], repent: ['tawbah', 'repentance'], mercy: ['merciful'] }).flatMap(([key, words]) => [key, ...words].map(word => [word, key])));
export function tokens(text) {
  return (text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/\u0671/g, '\u0627').match(/[a-z\u0621-\u064a]+/g) || []).filter(t => t.length > 1 && !stop.has(t)).map(t => synonyms.get(t) || (t.length > 5 && t.endsWith('ing') ? t.slice(0, -3) : t.length > 4 && t.endsWith('ed') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t));
}
export function termFile(term) {
  let hash = 0;
  for (const c of term) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return hash % TERM_FILES;
}
