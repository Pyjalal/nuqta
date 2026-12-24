// Shared helpers for the Words of the Qur'an build. Nothing here writes Qur'an text:
// every Arabic word that reaches the app is cut out of the downloaded Tanzil Uthmani text.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { skeleton, words as tokens } from '../../app/src/features/words/match.ts';
import { sets, parts, outside, examples } from './lexicon.mjs';
export { skeleton };

export const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '../..');
// Downloads live in swarm/tmp (git-ignored, outside app/).
export const cache = join(root, 'swarm/tmp/w-words');
export const QURAN_URL = 'https://api.alquran.cloud/v1/quran/quran-uthmani';
// The Corpus file exactly as its author published it (version 0.4, copyright block intact). Its licence allows verbatim
// copies and forbids changed ones, so the build refuses any file whose checksum differs from the published one.
export const CORPUS_URL = 'https://raw.githubusercontent.com/cltk/arabic_morphology_quranic-corpus/master/quranic-corpus-morphology-0.4.txt';
export const CORPUS_SHA256 = 'a1d12923815341face765083805d2148ed2d9f5cc3f7d6665219d887675d8c46';

export function fetchOnce(url, name) {
  mkdirSync(cache, { recursive: true });
  const file = join(cache, name);
  if (!existsSync(file)) execFileSync('curl', ['--fail', '--silent', '--show-error', '--location', '--max-time', '180', '-o', file, url]);
  return file;
}

/** The Qur'an as a flat list of words: { s, a, w, text } exactly as written in the Uthmani edition. */
export function loadWords() {
  const data = JSON.parse(readFileSync(fetchOnce(QURAN_URL, 'quran.json'), 'utf8')).data.surahs;
  // Waqf signs standing alone are not words. A surah's opening basmala is not part of its first ayah
  // (surah 1 keeps it as ayah 1). Tanzil spells 37:130 as two tokens; the Corpus counts one word.
  const basmala = tokens(data[0].ayahs[0].text).map(skeleton);
  const words = [];
  for (const sura of data) {
    for (const ay of sura.ayahs) {
      let list = tokens(ay.text);
      if (sura.number !== 1 && sura.number !== 9 && ay.numberInSurah === 1 && basmala.every((b, i) => skeleton(list[i] ?? '') === b)) list = list.slice(basmala.length);
      if (sura.number === 37 && ay.numberInSurah === 130) list = [...list.slice(0, 2), `${list[2]} ${list[3]}`, ...list.slice(4)];
      list.forEach((t, i) => words.push({ s: sura.number, a: ay.numberInSurah, w: i + 1, at: `${sura.number}:${ay.numberInSurah}:${i + 1}`, text: t }));
    }
  }
  return words;
}

const PGN = /^(?:[123]?[MF]?[SDP]|[MF]|[12]P|[12]S)$/;
/** One Corpus segment, read into plain fields. */
function segment(form, tag, feat) {
  const f = feat.split('|'), val = k => f.find(x => x.startsWith(k + ':'))?.slice(k.length + 1) ?? '';
  return {
    form, tag, kind: f[0] === 'STEM' ? 'stem' : f[0] === 'PREFIX' ? 'prefix' : 'suffix', first: f[1] ?? '',
    lemma: val('LEM'), root: val('ROOT'), mood: val('MOOD'), who: f.find(x => PGN.test(x)) ?? '',
    tense: ['PERF', 'IMPF', 'IMPV'].find(x => f.includes(x)) ?? '', passive: f.includes('PASS') && !f.includes('PCPL'),
    vform: f.find(x => /^\([IVX]+\)$/.test(x)) ?? '(I)', kase: ['NOM', 'ACC', 'GEN'].find(x => f.includes(x)) ?? '', indef: f.includes('INDEF'),
  };
}

/** Quranic Arabic Corpus morphology: word address -> segments. */
export function loadCorpus() {
  const text = readFileSync(fetchOnce(CORPUS_URL, 'quranic-corpus-morphology-0.4.txt'));
  const sum = createHash('sha256').update(text).digest('hex');
  if (sum !== CORPUS_SHA256) throw new Error(`The Corpus file is not the published version 0.4 (sha256 ${sum}).`);
  const map = new Map();
  for (const line of text.toString('utf8').split('\n')) {
    if (line[0] !== '(') continue;
    const [loc, form, tag, feat] = line.trim().split('\t');
    const at = loc.slice(1, -1).split(':').slice(0, 3).join(':');
    (map.get(at) ?? map.set(at, []).get(at)).push(segment(form, tag, feat));
  }
  return map;
}

const NUMBER = who => (/P$/.test(who) ? 'p' : /D$/.test(who) ? 'd' : 's');
/** The grammar of a word's stem that one card may never mix: part of speech, tense, voice, person and number. */
export function grammar(segs) {
  const stems = segs.filter(s => s.kind === 'stem');
  if (stems.length > 1) return { pos: 'joined', key: stems.map(s => `${s.lemma}:${s.tag}`).join('+') };
  const s = stems[0];
  if (s.tag === 'V') return { pos: 'verb', key: `${s.tense} ${s.passive ? 'passive' : 'active'} ${s.who} ${s.vform}` };
  if (s.tag === 'PRON') return { pos: 'pronoun', key: s.who };
  if (['REL', 'DEM'].includes(s.tag) || (s.tag === 'COND' && ['man', 'maA'].includes(s.lemma))) return { pos: 'relative or pointing word', key: s.who };
  if (['N', 'PN', 'ADJ'].includes(s.tag)) return { pos: 'noun', key: NUMBER(s.who) };
  if (['T', 'LOC'].includes(s.tag)) return { pos: 'noun', key: NUMBER(s.who) };   // Arabic counts these as nouns
  return { pos: 'particle', key: '' };
}

const TENSES = { perf: 'PERF', impf: 'IMPF', impv: 'IMPV' };
/** Turns one lexicon selector into a test on a word's Corpus segments. */
export function selector(text) {
  const [kind, lemmaText, ...rest] = text.trim().split(/\s+/);
  const lemmas = (lemmaText ?? '').split(',');
  const one = segs => { const st = segs.filter(s => s.kind === 'stem'); return st.length === 1 ? st[0] : null; };
  const lem = s => s && lemmas.includes(s.lemma);
  if (kind === 'v') {
    const [tense, who, voice] = rest;
    return segs => { const s = one(segs); return !!lem(s) && s.tag === 'V' && s.tense === TENSES[tense] && s.who === who && s.passive === (voice === 'pass'); };
  }
  if (kind === 'n' || kind === 't') {
    const tags = kind === 'n' ? ['N', 'PN', 'ADJ'] : ['N', 'T', 'LOC'], num = rest[0] ?? '-';
    return segs => { const s = one(segs); return !!lem(s) && tags.includes(s.tag) && (num === '-' || (num === 'f' ? s.who === 'FS' || s.who === 'F' : num === 'm' ? s.who === 'MS' || s.who === 'M' : NUMBER(s.who) === num)); };
  }
  if (kind === 'p' || kind === 'w') {
    const tags = rest[0].split(','), who = rest[1];
    return segs => { const s = one(segs); return !!lem(s) && tags.includes(s.tag) && (!who || s.who === who); };
  }
  if (kind === 'r') {
    return segs => {
      const s = one(segs); if (!s || s.tag !== 'PRON' || s.lemma || s.who !== lemmaText) return false;
      const head = segs.find(x => x.kind === 'prefix' && x.tag === 'P')?.first ?? '';
      return rest[0] === 'free' ? !head : rest[0] === 'l' ? head === 'l:P+' : head === 'bi+';
    };
  }
  if (kind === 'c') {
    const want = lemmaText.split('+').map(x => x.split(':'));
    return segs => { const st = segs.filter(s => s.kind === 'stem'); return st.length === want.length && st.every((s, i) => s.lemma === want[i][0] && s.tag === want[i][1]); };
  }
  throw new Error(`Unknown selector: ${text}`);
}

/** A short plain id made from the selector, so an item keeps its id when the course is reordered. */
const NAMES = { "'": 'h', '>': 'a', '<': 'i', '&': 'w', '}': 'y', '|': 'aa', '{': 'a', '`': 'a', '~': '2', '^': '', '*': 'dh', $: 'sh', H: 'hh', S: 'ss', D: 'dd', T: 'tt', Z: 'zz', E: 'e', A: 'a', Y: 'a', p: 't', F: 'an', '_': '', '#': '' };
const slug = sel => sel.trim().split(/\s+/).map((p, i, all) => (i === 1 && all[0] !== 'r' ? p.split('+').map(x => x.split(':')[0]).join('-').split(',')[0].replace(/[^a-z\-0-9]|p/g, c => NAMES[c] ?? '') : p.toLowerCase().replace(/[^a-z0-9]/g, ''))).filter(Boolean).join('-');

/** The course as written in lexicon.mjs. */
export function loadLexicon() {
  const out = [];
  sets.forEach(([, , body], set) => body.trim().split('\n').forEach(line => {
    const [sel, g, note = ''] = line.split(' | ').map(x => x.trim());
    if (!g) throw new Error(`No meaning on line: ${line}`);
    out.push({ set, sel, g, note, id: slug(sel), test: selector(sel) });
  }));
  return out;
}
export { sets, parts, outside, examples };

/** Gives every running word to at most one card. Throws if two cards claim the same word. */
export function assign(entries, words, corpus) {
  const hits = entries.map(() => []), of = new Map();
  const left = entries.map(e => new Set((outside[e.id]?.[1] ?? '').split(' ').filter(Boolean)));
  for (const id of [...Object.keys(outside), ...Object.keys(examples)]) if (!entries.some(e => e.id === id)) throw new Error(`No card called ${id}`);
  for (const w of words) {
    const segs = corpus.get(w.at);
    if (!segs) throw new Error(`The Corpus has no word ${w.at}`);
    let found = -1;
    entries.forEach((e, i) => {
      if (!e.test(segs)) return;
      if (found >= 0) throw new Error(`${w.at} is claimed by two cards: ${entries[found].sel} and ${e.sel}`);
      if (left[i].delete(w.at)) return;
      found = i; hits[i].push(w);
    });
    if (found >= 0) of.set(w.at, found);
  }
  left.forEach((x, i) => { if (x.size) throw new Error(`${entries[i].id}: exception fits no word: ${[...x]}`); });
  return { hits, of };
}

const RAD = { A: 'أ', b: 'ب', t: 'ت', v: 'ث', j: 'ج', H: 'ح', x: 'خ', d: 'د', '*': 'ذ', r: 'ر', z: 'ز', s: 'س', $: 'ش', S: 'ص', D: 'ض', T: 'ط', Z: 'ظ', E: 'ع', g: 'غ', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي' };
/** Root letters, separated for reading. Letters of the alphabet, not Qur'an text. */
export const rootLetters = r => [...r].map(c => { if (!RAD[c]) throw new Error(`Unknown root letter ${c} in ${r}`); return RAD[c]; }).join(' ');

export function write(file, text) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
