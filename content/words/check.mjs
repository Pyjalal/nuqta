// Checks every meaning and root against published references and writes the record to check.md.
//   node content/words/check.mjs
// References (read here, never copied into the app):
//   1. quran.com word-by-word English, for every single occurrence of every card (api.quran.com, chapter by chapter).
//   2. The Quranic Arabic Corpus dictionary page of each root (corpus.quran.com/qurandictionary.jsp), for the root and its total.
//   3. The mustafa0x revision of the Corpus, an independent set of corrections, for root and part of speech.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache, fetchOnce, loadLexicon, loadWords, loadCorpus, assign, rootLetters, write, here } from './lib.mjs';
import { read } from './verdicts.mjs';

const words = loadWords(), corpus = loadCorpus(), cards = loadLexicon();
const { hits } = assign(cards, words, corpus);

// 1. word by word English
mkdirSync(join(cache, 'wbw'), { recursive: true });
const english = new Map();
for (let s = 1; s <= 114; s++) {
  const file = fetchOnce(`https://api.quran.com/api/v4/verses/by_chapter/${s}?words=true&per_page=300&language=en`, `wbw/${s}.json`);
  for (const v of JSON.parse(readFileSync(file, 'utf8')).verses) for (const w of v.words) if (w.char_type_name === 'word') english.set(`${v.verse_key}:${w.position}`, w.translation.text);
}
if (english.size !== words.length) throw new Error(`Word-by-word has ${english.size} words, the text has ${words.length}`);

// 2. dictionary page of each root
mkdirSync(join(cache, 'roots'), { recursive: true });
const rootTotal = new Map();
for (const segs of corpus.values()) for (const s of segs) if (s.root) rootTotal.set(s.root, (rootTotal.get(s.root) ?? 0) + 1);
function dictionary(root) {
  const name = `roots/${[...root].map(c => c.charCodeAt(0).toString(16)).join('')}.html`;
  const file = join(cache, name);
  if (!existsSync(file)) { fetchOnce(`https://corpus.quran.com/qurandictionary.jsp?q=${encodeURIComponent(root)}`, name); }
  const text = readFileSync(file, 'utf8').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  const m = /The (?:triliteral|quadriliteral) root (.{3,60}?) \( ([^)]+?) \) occurs ([\d,]+|once|twice)/.exec(text);
  return m ? { name: m[1].trim(), n: m[3] === 'once' ? 1 : m[3] === 'twice' ? 2 : +m[3].replace(',', '') } : null;
}

// 3. the revised Corpus
const revised = new Map();
for (const line of readFileSync(fetchOnce('https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt', 'morph.txt'), 'utf8').split('\n')) {
  const [loc, , tag, feat = ''] = line.trim().split('\t');
  if (!loc || /PREF|SUFF/.test(feat)) continue;
  const at = loc.split(':').slice(0, 3).join(':');
  if (!revised.has(at)) revised.set(at, { tag, root: /ROOT:([^|]+)/.exec(feat)?.[1] ?? '', pass: /\|PASS\b/.test('|' + feat), tense: /PERF|IMPF|IMPV/.exec(feat)?.[0] ?? '' });
}

const norm = t => t.toLowerCase().replace(/[()[\].,;:!?"'’]/g, ' ').replace(/\s+/g, ' ').trim();
const stop = new Set('the a an of to is are was were be it he she they we you i that this and or for all one who which what in as with those have has had been will not do does did person feminine someone something people'.split(' '));
const stem = w => w.replace(/(ings?|ed|es|s|ly|er|est)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, '');
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n);
const flat = r => r.replace(/[أإآء]/g, 'ا').replace(/ى/g, 'ي');

const rows = [], problems = [];
cards.forEach((c, i) => {
  const root = corpus.get(hits[i][0].at).find(s => s.kind === 'stem').root;
  const seen = new Map(); let agree = 0, rootOk = 0, tagOk = 0;
  const extra = read[c.id]?.also ?? [];
  const direct = new Set(extra.map(x => x.toLowerCase()));
  const keys = [...norm(c.g).split(/[ -]/).filter(w => w && !stop.has(w)).map(stem), ...extra.map(stem)];
  const small = norm(c.g).split(' ').filter(Boolean);
  for (const w of hits[i]) {
    const en = norm(english.get(w.at)); seen.set(en, (seen.get(en) ?? 0) + 1);
    const got = en.split(/[ -]/).map(stem);
    if (en.split(/[ -]/).some(x => direct.has(x))) agree++; else if (keys.length ? keys.some(k => got.includes(k)) : small.some(k => en.split(' ').includes(k))) agree++;
    const r = revised.get(w.at);
    if (flat(r?.root ?? '') === flat(root ? rootLetters(root).replace(/ /g, '') : '')) rootOk++;
    const seg = corpus.get(w.at).find(s => s.kind === 'stem');
    if ((seg.tag === 'V') === (r?.tag === 'V') && (seg.tag !== 'V' || (seg.tense === r.tense && seg.passive === r.pass))) tagOk++;
  }
  const n = hits[i].length, dict = root ? dictionary(root) : null;
  if (process.argv.includes('--odd')) { const odd = hits[i].filter(w => { const got = norm(english.get(w.at)).split(/[ -]/).map(stem); return !keys.some(k => got.includes(k)); }); const m = new Map(); for (const w of odd) { const e = norm(english.get(w.at)); if (!m.has(e)) m.set(e, w.at); } console.log(`${i + 1} ${c.id} [${c.g}] ${[...m].slice(0, 16).map(x => `${x[1]} ${x[0]}`).join(' / ')}`); }
  const row = { i, id: c.id, g: c.g, n, agree: agree / n, root, dict, rootOk: rootOk / n, tagOk: tagOk / n, seen: top(seen, 9), verdict: read[c.id] };
  rows.push(row);
  if (root && (!dict || dict.n !== rootTotal.get(root))) problems.push(`${c.id}: dictionary page ${dict ? `says ${dict.n}, file has ${rootTotal.get(root)}` : 'could not be read'}`);
});
if (process.argv.includes('--table')) for (const r of rows) console.log(`${r.i + 1}\t${(r.agree * 100).toFixed(0)}%\t${r.n}\t${r.id}\t[${r.g}]\troot ${r.root || '-'} ${r.dict ? r.dict.name + ' ' + r.dict.n : ''} rev ${(r.rootOk * 100).toFixed(0)}/${(r.tagOk * 100).toFixed(0)}\t${r.seen.map(x => x.join(' ')).join(' / ')}`);
console.log('dictionary problems:', problems.length); problems.forEach(p => console.log(' ', p));

const unread = rows.filter(r => !r.verdict);
write(join(here, 'check.md'), [
  '# Words of the Qur\'an: check of every meaning and root', '',
  'Written by `node content/words/check.mjs`. Every card was compared with three published references, then read one by one.', '',
  '- **wbw**: share of this card\'s occurrences whose quran.com word-by-word English uses the same wording as the card (or a listed equal wording). A low figure means different English for the same sense, and those cards were read by hand; the reason is in the last column.',
  '- **dictionary**: the root as named on its corpus.quran.com dictionary page, and the total that page gives. It must equal the total in the file.',
  '- **revised**: share of occurrences where the independent revision of the Corpus (mustafa0x/quran-morphology) gives the same root, and the same verb or noun, tense and voice.', '',
  `Cards: ${rows.length}. Read by hand: ${rows.length - unread.length}. Roots whose dictionary page agrees: ${rows.filter(r => r.root && r.dict?.n === rootTotal.get(r.root)).length} of ${rows.filter(r => r.root).length}.`,
  'None of this is a scholar\'s review. Every card stays `reviewed:false`.', '',
  '| # | card | meaning | n | wbw | dictionary | revised root / grammar | most common word-by-word English | reading |', '|---|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.i + 1} | ${r.id} | ${r.g} | ${r.n} | ${(r.agree * 100).toFixed(0)}% | ${r.root ? (r.dict ? `${r.dict.name}, ${r.dict.n}` : 'not read') : 'no root'} | ${(r.rootOk * 100).toFixed(0)}% / ${(r.tagOk * 100).toFixed(0)}% | ${r.seen.slice(0, 4).map(x => x[0]).join('; ')} | ${r.verdict ? (r.verdict.why ?? 'agrees') : 'NOT READ'} |`), '',
].join('\n'));
console.log(`check.md written; not yet read by hand: ${unread.length}`);
