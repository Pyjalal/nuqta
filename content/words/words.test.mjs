// Tests for "Words of the Qur'an".  Run from the project root:  node content/words/words.test.mjs
// Fails if any card mixes part of speech, tense, voice, person or number, or if what the app ships differs from the text.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadWords, loadCorpus, loadLexicon, assign, grammar, selector, outside, rootLetters, root } from './lib.mjs';
import { words as tokens, skeleton } from '../../app/src/features/words/match.ts';
import { read } from './verdicts.mjs';

const text = loadWords(), corpus = loadCorpus(), cards = loadLexicon();
const { hits, of } = assign(cards, text, corpus);
const app = p => JSON.parse(readFileSync(join(root, 'app', p), 'utf8'));
const shipped = app('public/data/words/words.json'), cover = app('public/data/words/coverage.json'), pack = app('src/content/packs/quranwords.json');
const bare = t => t.replace(/[\u06D6-\u06DC\u06E2\u06ED]+$/, '');
const byAt = new Map(text.map(w => [w.at, w]));

/** Every card whose words do not all share one part of speech, tense, voice, person, number, root and verb form. */
function mixed(list, found) {
  return list.filter((c, i) => new Set(found[i].map(w => {
    const segs = corpus.get(w.at), g = grammar(segs);
    return `${g.pos}|${g.key}|${segs.find(s => s.kind === 'stem').root}`;
  })).size !== 1).map(c => c.id);
}

// 1. one card, one grammar
assert.deepEqual(mixed(cards, hits), [], 'cards that mix grammar');
// ...and the check itself works: the merges the first version of this feature shipped must all be caught.
const both = (...sels) => { const t = sels.map(selector); return { id: sels.join(' + '), test: s => t.some(f => f(s)) }; };
for (const merge of [
  both('n Eamal s', 'v Eamila perf 3MS'),                 // a deed / he did
  both('n Eilom s', 'v Ealima perf 3MS'),                 // knowledge / he knew
  both('v Dal~a impf 3MS', 'v >aDal~a impf 3MS'),         // goes astray / leads astray
  both('v qaAla perf 3MS', 'v qaAla perf 3MS pass'),      // he said / it was said
  both('v Eabada impf 2MP', 'v Eabada impv 2MP'),         // you worship / worship!
  both('p min P', 'w man REL,COND'),                      // from / who
  both('v kaAna perf 3MS', 'v kaAna perf 3MP'),           // he was / they were
  both('n rasuwl s', 'n rasuwl p'),                       // a messenger / messengers
]) assert.equal(mixed([merge], [text.filter(w => merge.test(corpus.get(w.at)))]).length, 1, `not caught: ${merge.id}`);

// 2. the app ships exactly these cards, counts and shares
assert.equal(cards.length, 300);
assert.equal(shipped.total, text.length);
assert.equal(shipped.covered, of.size);
assert.equal(hits.reduce((n, h) => n + h.length, 0), of.size, 'a running word is counted twice');
assert.equal(shipped.e.reduce((n, e) => n + e[4], 0), of.size);
shipped.e.forEach((e, i) => {
  const [id, ar, rootAr, gloss, n, set, ex, , , forms] = e, own = new Set(hits[i].map(w => bare(w.text)));
  assert.equal(id, cards[i].id); assert.equal(gloss, cards[i].g); assert.equal(set, cards[i].set);
  assert.equal(n, hits[i].length, `${id}: count`);
  assert(own.has(ar), `${id}: the form shown is not one of its words in the text`);
  for (const f of forms.split('  ').filter(Boolean)) assert(own.has(f), `${id}: ${f}`);
  const r = corpus.get(hits[i][0].at).find(s => s.kind === 'stem').root;
  if (rootAr) assert.equal(rootAr, rootLetters(r)); else assert(!r || id === 'n-all2ah' || /ll/.test(id), `${id}: root missing`);
  assert.equal(ex.split(' ').length, 2);
  for (const at of ex.split(' ')) assert.equal(of.get(at), i, `${id}: example ${at} is another word`);
  assert(read[id]?.why, `${id}: meaning not read against the references`);
});
// words read by hand and left out are really left out
for (const [id, [why, list]] of Object.entries(outside)) for (const at of list.split(' ')) { assert(why); assert(byAt.has(at), `${id} ${at}`); assert.notEqual(shipped.e[of.get(at)]?.[0], id); }

// 3. coverage by surah
assert.equal(cover.t.reduce((a, b) => a + b), text.length);
cover.c.forEach((row, i) => { for (let k = 0; k < row.length; k += 2) assert.equal(row[k + 1], hits[i].filter(w => w.s === row[k]).length, `${cards[i].id} surah ${row[k]}`); assert.equal(row.filter((_, k) => k % 2).reduce((a, b) => a + b, 0), hits[i].length); });

// 4. the word address points at the same word in the surah files the app really reads, so the highlight lands on it
const basmala = tokens(app('public/data/quran/1.json').ayahs[0].ar).map(skeleton);
let checked = 0;
for (const [s, ayahs] of Object.entries(cover.r)) {
  const file = `public/data/quran/${s}.json`; assert(existsSync(join(root, 'app', file)));
  app(file).ayahs.forEach((a, k) => {
    let list = tokens(a.ar);
    if (+s !== 1 && k === 0 && basmala.every((b, i) => skeleton(list[i] ?? '') === b)) list = list.slice(4);
    assert.equal(list.length, ayahs[k].length, `${s}:${k + 1}`);
    list.forEach((t, w) => { const at = `${s}:${k + 1}:${w + 1}`; assert.equal(skeleton(t), skeleton(byAt.get(at).text), at); assert.equal(ayahs[k][w], (of.get(at) ?? -1) + 1); checked++; });
  });
}

// 5. practice: no question may have two right answers
const items = new Map(pack.units.flatMap(u => u.items.map(i => [i.id, i])));
assert.equal(pack.units.length, 30); assert.equal(items.size, 300);
for (const u of pack.units) {
  assert.equal(u.items.length, 10);
  assert.equal(new Set(u.items.map(i => i.ar)).size, 10, `${u.id}: two cards look the same`);
  assert.equal(new Set(u.items.map(i => i.en)).size, 10);
  for (const i of u.items) { assert.equal(i.reviewed, false); for (const c of i.confusable) assert.notEqual(items.get(c).ar, i.ar, `${i.id} and ${c} look the same`); }
}
assert(pack.desc.includes(`${Math.floor(of.size / text.length * 100)}%`));
console.log(`words: 300 cards, one grammar each; ${of.size} of ${text.length} running words (${(of.size / text.length * 100).toFixed(2)}%); ${checked} words lined up with the offline surahs`);
