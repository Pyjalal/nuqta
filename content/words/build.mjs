// Builds the data for "Words of the Qur'an".  Run from the project root:  node content/words/build.mjs
//   words   : the Tanzil Uthmani text (api.alquran.cloud, edition quran-uthmani), fetched once into swarm/tmp/w-words.
//   grammar : the Quranic Arabic Corpus, version 0.4, unchanged. Each card takes only the running words whose lemma,
//             part of speech, tense, voice, person and number fit its selector in lexicon.mjs.
// Nothing here types or alters Qur'an text; every Arabic word written to disk is a slice of the downloaded text.
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { loadWords, loadCorpus, loadLexicon, assign, grammar, rootLetters, sets, parts, outside, examples, root as projectRoot, write } from './lib.mjs';

const words = loadWords(), corpus = loadCorpus(), cards = loadLexicon();
const TOTAL = words.length, N = cards.length;
if (sets.length !== 30 || N !== 300 || sets.some((_, s) => cards.filter(c => c.set === s).length !== 10)) throw new Error(`Expected 30 sets of 10, found ${N} cards`);
for (const key of ['g', 'id']) {
  const seen = new Set();
  for (const c of cards) { if (seen.has(c[key])) throw new Error(`Used twice: ${c[key]}`); seen.add(c[key]); }
}
const { hits, of } = assign(cards, words, corpus);
const stemOf = w => corpus.get(w.at).find(s => s.kind === 'stem');

// 1. checks: one card, one grammar
cards.forEach((c, i) => {
  if (!hits[i].length) throw new Error(`Never occurs: ${c.sel}`);
  const kinds = new Set(hits[i].map(w => { const g = grammar(corpus.get(w.at)); return `${g.pos} ${g.key}`; }));
  if (kinds.size > 1) throw new Error(`Mixed grammar on "${c.g}": ${[...kinds].join(' / ')}`);
});

// 2. the form to show: a real occurrence, as close to the dictionary form as the Qur'an gives
// The pause sign after a word, and the small sign for joining it to the next word, belong to the ayah and not to the word.
const bare = t => t.replace(/[\u06D6-\u06DC\u06E2\u06ED]+$/, '');
// Words that almost always lean on the word after them ("every ...", "the people of ...") are shown that way.
const LEANS = new Set(['rab~', 'gayor', 'kul~', 'baEoD', 'mivol', '>ahol', '>aSoHa`b', 'bunaY~', '>akovar', '*uw', '>aEolam', 'suboHa`n', 'duwn']);
const OWN_ENDING = new Set(['perf 3MP', 'perf 2MS', 'perf 2MP', 'perf 1P', 'impf 3MP', 'impf 2MP', 'impv 2MP']);   // verbs whose "they", "you", "we" is an ending
const definite = g => /^the /.test(g) && !/^the (one|same|people) /.test(g) && !/^the .+ of(;|$)/.test(g);
cards.forEach((c, i) => {
  const tally = new Map(), [, lemma, tense, who] = c.sel.split(/\s+/), leans = LEANS.has(lemma.split(',')[0]);
  for (const w of hits[i]) {
    const segs = corpus.get(w.at), s = stemOf(w), text = bare(w.text);
    const pre = segs.filter(x => x.kind === 'prefix'), al = pre.some(x => x.first === 'Al+');
    let cost = 0;
    const heads = lemma.startsWith('la`kin') && pre.length === 1 && pre[0].first === 'w:CONJ+' ? 0.02 : pre.filter(x => x.first !== 'Al+' && !(c.sel[0] === 'r' && x.tag === 'P') && x.first !== 'ha+').length;
    cost += heads * 100 + (segs.filter(x => x.kind === 'suffix').length - (s.tag === 'V' && OWN_ENDING.has(`${tense} ${who}`) ? 1 : 0)) * 100;
    const rest = c.sel[0] === 't' && !/^t yawom /.test(c.sel) ? 'ACC' : 'NOM';                     // "before", "with" stand in the accusative
    if (s.kase && s.kase !== rest) cost += s.kase === 'GEN' ? 12 : 14;
    if (['N', 'ADJ', 'PN'].includes(s.tag)) { cost += al === definite(c.g) ? 0 : /^an? /.test(c.g) ? 13 : 8; if (!al && !s.indef && !leans && s.tag !== 'PN' && !/[وي]ن\u064E$/.test(text)) cost += 6; }
    if (s.mood) cost += 20;
    if (c.sel[0] === 'v' && /\u0645\u064F$/.test(text)) cost += 1;                             // a helping vowel before the next word
    if ('pw'.includes(c.sel[0]) && /\u0650$/.test(text) && !/[\u0651]\u0650$/.test(text)) cost += 3;                        // a helping vowel before the next word
    if (/^.\u0651|^.[\u064B-\u0650]\u0651/.test(text.normalize('NFC')) && !al) cost += 15;   // doubled only because of the word before
    if (/[\u06E5\u06E6\u0653]$/.test(text)) cost += 5;                             // a sign that belongs to the join with the next word
    if (/[بتثجحخدذرزسشصضطظعغفقكلمنه]$/.test(text)) cost += 4;                                 // last letter left bare before the next word
    const t = tally.get(text) ?? tally.set(text, { n: 0, cost }).get(text);
    t.n++; t.cost = Math.min(t.cost, cost);
  }
  for (const t of [...tally.keys()]) if ('pwr'.includes(c.sel[0]) && t.endsWith('\u0652') && tally.has(t.slice(0, -1))) tally.get(t).cost -= 3;   // keep the word's own quiet ending
  const ranked = [...tally].sort((a, b) => a[1].cost - b[1].cost || b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1));
  c.ar = ranked[0][0]; c.cost = ranked[0][1].cost;
  const shown = hits[i].find(w => bare(w.text) === c.ar), seg = corpus.get(shown.at), st = stemOf(shown);
  const the = c.sel[0] === 'n' && seg.some(x => x.first === 'Al+') && !/^the |this world|the Fire|mankind/.test(c.g);
  const ending = c.sel[0] === 'n' && st.kase && st.kase !== 'NOM' && !leans && !/^n <i\*on /.test(c.sel) && (st.indef || c.cost > 10 || /P$/.test(st.who));
  c.shown = [the && 'Shown with "al", which means "the".', ending && `Shown with the ending it takes in an ayah. As a plain word it ends in ${/\u0650ينَ$/.test(c.ar) ? '"una"' : '"u" or "un"'}.`].filter(Boolean).join(' ');
  c.forms = [...tally].filter(([t]) => t !== c.ar).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1)).slice(0, 5).map(x => x[0]);
  c.shapes = tally.size;
  c.root = /^n \{ll~ah/.test(c.sel) ? '' : stemOf(hits[i][0]).root;     // scholars differ on whether the Name comes from a root
  const roots = new Set(hits[i].map(w => stemOf(w).root)); if (roots.size > 1) throw new Error(`Two roots on "${c.g}": ${[...roots]}`);
  c.rootAr = c.root ? rootLetters(c.root) : '';
  c.n = hits[i].length;
});
// two cards that look the same must never meet in one set, or a question would have two right answers
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (cards[i].set === cards[j].set && cards[i].ar === cards[j].ar) throw new Error(`Same word shown twice in set ${cards[i].set + 1}: ${cards[i].g} / ${cards[j].g}`);

// 3. a plain description of the grammar, shown on the card
const WHO = { '3MS': 'he', '3FS': 'she', '3MP': 'they', '2MS': 'you, one person', '2MP': 'you, all of you', '1P': 'we' };
const TENSE = { perf: 'past', impf: 'present or future', impv: 'command' };
const say = c => {
  const [kind, lemma, a, b, d] = c.sel.split(/\s+/);
  if (kind === 'v') return d === 'pass' ? `Verb, ${TENSE[a]}, passive (done to ${WHO[b] === 'they' ? 'them' : 'it or him'})` : `Verb, ${TENSE[a]}, ${WHO[b]}`;
  if (kind === 'r') return a === 'free' ? 'Pronoun' : 'Pronoun with a small word in front';
  if (kind === 'p') return 'Particle';
  if (kind === 'w') return a === 'DEM' ? 'Pointing word' : 'Joining pronoun';
  if (kind === 'c') return 'Two words written as one';
  if (lemma === '>ay~uhaA') return 'Word for calling';
  if (c.set === 10 || /^n \{ll~ah/.test(c.sel)) return 'Name';
  if (kind === 't' && !/^yawom$/.test(lemma)) return 'Word of time or place';
  return a === 'p' ? 'Noun, more than one' : 'Noun or adjective';
};

// 4. two examples per card: short ayahs, preferring the surahs kept for offline reading (1 and 78-114)
const bundled = s => s === 1 || s >= 78;
const ayahLen = new Map(), surahTotal = new Array(114).fill(0);
for (const w of words) { surahTotal[w.s - 1]++; const k = `${w.s}:${w.a}`; ayahLen.set(k, (ayahLen.get(k) ?? 0) + 1); }
cards.forEach((c, i) => {
  const cand = new Map();
  for (const w of hits[i]) {
    const key = `${w.s}:${w.a}`, len = ayahLen.get(key);
    if (key === '37:130') continue;
    const score = (bundled(w.s) ? 0 : 40) + (len < 3 ? 25 : len > 12 ? 30 + len : Math.abs(len - 7)) + (bare(w.text) === c.ar ? 0 : 6);
    if (!cand.has(key) || cand.get(key).score > score) cand.set(key, { ...w, score });
  }
  const ranked = [...cand.values()].sort((a, b) => a.score - b.score || a.s - b.s || a.a - b.a), pick = [];
  for (const x of ranked) if (pick.length < 2 && !pick.some(p => p.s === x.s)) pick.push(x);
  for (const x of ranked) if (pick.length < 2 && !pick.includes(x)) pick.push(x);
  c.ex = pick.map(p => p.at);
  if (examples[c.id]) { c.ex = examples[c.id].split(' '); for (const at of c.ex) if (!hits[i].some(w => w.at === at)) throw new Error(`${c.id}: example ${at} is not this word`); }
});

// 5. app data
const dataDir = join(projectRoot, 'app/public/data/words');
const main = {
  v: 2, total: TOTAL, covered: of.size, parts,
  sets: sets.map(([t, d], i) => [t, d, Math.floor(i / 6)]),
  e: cards.map(c => [c.id, c.ar, c.rootAr, c.g, c.n, c.set, c.ex.join(' '), say(c), [c.shown, c.note].filter(Boolean).join(' '), c.forms.join('  ')]),
};
write(join(dataDir, 'words.json'), JSON.stringify(main));
const cover = { t: surahTotal, c: hits.map(h => { const m = new Map(); h.forEach(w => m.set(w.s, (m.get(w.s) ?? 0) + 1)); return [...m].sort((a, b) => a[0] - b[0]).flat(); }) };
// For the surahs kept offline: which card each running word belongs to (0 for none), ayah by ayah.
const read = {};
for (const w of words) if (bundled(w.s)) ((read[w.s] ??= [])[w.a - 1] ??= []).push((of.get(w.at) ?? -1) + 1);
cover.r = read;
write(join(dataDir, 'coverage.json'), JSON.stringify(cover));

// 6. the practice pack
const families = new Map();
cards.forEach((c, i) => { if (c.root) (families.get(c.root) ?? families.set(c.root, []).get(c.root)).push(i); });
const num = n => n.toLocaleString('en-US');
const share = of.size / TOTAL * 100;
const pack = {
  id: 'quranwords',
  title: "Words of the Qur'an",
  titleAr: 'كلمات القرآن',
  desc: `300 words, ten at a time, that make up ${Math.floor(share)}% of the running words of the Qur'an. Each card is one word with one kind of meaning. The meanings are short plain English, not a translation, and have not yet been reviewed by a teacher.`,
  order: 29, icon: 'book', domain: 'islam',
  sources: [{
    id: 'qwords',
    title: "Tanzil Project text (tanzil.net). Quranic Arabic Corpus 0.4, copyright 2011 Kais Dukes (corpus.quran.com). Meanings in Nuqta's own words.",
    url: 'https://corpus.quran.com/',
    license: 'Tanzil text: CC BY 3.0, unaltered. Quranic Arabic Corpus: GNU GPL, with the source named and linked. Nuqta wording: CC0-1.0.',
  }],
  units: sets.map(([title], u) => ({
    id: `u${u + 1}`, title, requires: u === 0 ? [] : [`u${u}`],
    items: cards.map((c, i) => ({ c, i })).filter(({ c }) => c.set === u).map(({ c, i }) => ({
      id: `quranwords.${c.id}`, kind: 'fact', ar: c.ar, en: c.g,
      note: [`${say(c)}.`, c.root && `Root ${c.rootAr}.`, c.shown, c.note && (/[.!]$/.test(c.note) ? c.note : `${c.note}.`),
        `It comes ${num(c.n)} times in the Qur'an${c.shapes > 1 ? ', counting its other endings and the small words joined to it' : ''}.`].filter(Boolean).join(' '),
      src: 'qwords', reviewed: false,
      confusable: (c.root ? families.get(c.root) : []).filter(j => j !== i && cards[j].ar !== c.ar).slice(0, 3).map(j => `quranwords.${cards[j].id}`),
    })),
  })),
};
write(join(projectRoot, 'app/src/content/packs/quranwords.json'), JSON.stringify(pack, null, 2) + '\n');

// 7. report
const gz = o => gzipSync(JSON.stringify(o)).length;
write(join(projectRoot, 'content/words/report.md'), [
  '# Words of the Qur\'an: build report', '',
  `Running words in the Tanzil Uthmani text: ${num(TOTAL)}. Every one has an entry in the Quranic Arabic Corpus.`,
  `Cards: ${N}. Running words that belong to a card: ${num(of.size)} (${share.toFixed(2)}%). No running word belongs to two cards.`,
  `A word belongs to a card when its lemma, part of speech, tense, voice, person and number all fit. Words the Corpus marks as two joined stems are counted only by the cards made for them.`,
  `Words that fit the grammar of a card but not its meaning, read by hand and left out: ${Object.values(outside).reduce((n, x) => n + x[1].split(' ').length, 0)}. They are listed with reasons in lexicon.mjs.`,
  `Gzipped size: words.json ${gz(main)} bytes, coverage.json ${gz(cover)} bytes.`, '',
  '| # | shown | meaning | selector | grammar | root | count | spellings | examples |', '|---|---|---|---|---|---|---|---|---|',
  ...cards.map((c, i) => `| ${i + 1} | ${c.ar} | ${c.g} | \`${c.sel.replace(/\|/g, '\\|')}\` | ${say(c)} | ${c.rootAr || '-'} | ${c.n} | ${c.shapes} | ${c.ex.join(', ')} |`),
].join('\n') + '\n');
console.log(`cards ${N}; ${of.size} of ${TOTAL} running words = ${share.toFixed(2)}%; words.json ${gz(main)} B gz; coverage.json ${gz(cover)} B gz`);
if (process.argv.includes('--show')) cards.forEach((c, i) => console.log(`${i + 1}\t${c.ar}\t${c.g}\t${c.rootAr}\t${c.cost}\t${say(c)}\t${c.ex.join(' ')}\t${c.forms.join('  ')}`));
