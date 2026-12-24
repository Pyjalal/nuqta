// Builds the data behind Ask the Sources: app/corpus (Qur'an and Nawawi, as downloaded) plus every course pack
// become small gzip files in public/data/rag. vite.config.ts calls unpack() on each start, so the index always
// matches the packs; it returns at once when nothing changed.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync, gzipSync } from 'node:zlib';
import { restorePickthall } from './src/content/pickthall.mjs';
import { DOCS_PER_FILE, TERM_FILES, termFile, tokens } from './src/content/tokens.mjs';

const here = path => new URL(path, import.meta.url);
const out = here('./public/data/rag/');
const packsDir = here('./src/content/packs/');
const quranUrl = 'https://api.alquran.cloud/v1/quran/';
const nawawiUrl = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-nawawi.json';
export const corpusUrls = { pickthall: quranUrl + 'en.pickthall', uthmani: quranUrl + 'quran-uthmani', nawawi: nawawiUrl };
export const corpusFile = name => here(`./corpus/${name}.json.br`);
export const corpus = name => JSON.parse(brotliDecompressSync(readFileSync(corpusFile(name))).toString());

const sources = [
  { id: 'quran', title: 'The Qur’an · Uthmani & Pickthall', url: 'https://alquran.cloud/api', license: 'Uthmani text: Tanzil, CC BY 3.0 (tanzil.net/docs/text_license). Pickthall English translation (1930): public domain in many jurisdictions; local copyright rules apply.', reviewed: false, note: 'The Arabic is preserved exactly from the AlQuran Cloud edition. The translation follows it too, with “God” restored in 70 verses where the digital copy had replaced the printed word. App presentation awaits scholar review.' },
  { id: 'nawawi', title: 'Forty Hadith of an-Nawawi', url: nawawiUrl, license: 'Hadith API repository: The Unlicense. Upstream translations retain any applicable rights.', reviewed: false, note: 'English source text, preserved verbatim. Numbering follows the source edition; the collection contains 42 hadith.' },
];

function passages(packFiles) {
  const docs = [];
  const [english, arabic] = [corpus('pickthall'), corpus('uthmani')];
  if (english.code !== 200 || arabic.code !== 200) throw new Error('Qur’an API returned an invalid corpus');
  for (const surah of english.data.surahs) {
    const original = new Map(arabic.data.surahs.find(s => s.number === surah.number)?.ayahs.map(a => [a.number, a.text]));
    for (const ayah of surah.ayahs) {
      if (!original.has(ayah.number)) throw new Error(`Missing Uthmani text for ${ayah.number}`);
      docs.push({ text: restorePickthall(ayah.text), ar: original.get(ayah.number), ref: `Qur’an ${surah.number}:${ayah.numberInSurah} · ${surah.englishName}`, source: 'The Qur’an · Pickthall' });
    }
  }
  if (docs.length !== 6236) throw new Error(`Expected 6236 ayahs; got ${docs.length}`);
  const title = 'Forty Hadith of an-Nawawi';
  for (const hadith of corpus('nawawi').hadiths) if (hadith.text?.trim()) docs.push({ text: hadith.text, ref: `${title} · Hadith ${hadith.hadithnumber}`, source: title });
  for (const file of packFiles) {
    const pack = JSON.parse(readFileSync(new URL(file, packsDir), 'utf8'));
    for (const unit of pack.units || []) for (const item of unit.items || []) {
      const text = [item.en, item.tr, item.note, ...(item.body || []), ...(item.steps || [])].filter(Boolean).join('\n');
      if (!text || !item.src) continue;
      const source = pack.sources?.find(s => s.id === item.src || item.src.startsWith(`${s.id}:`));
      const place = item.reference ?? (item.quranRef ? `Qur’an ${item.quranRef}` : source && item.src.length > source.id.length ? item.src.slice(source.id.length + 1).trim() : '');
      docs.push({ text, ar: item.ar || undefined, ref: [pack.title, unit.title, place].filter(Boolean).join(' · '), source: source?.title || item.src });
    }
  }
  return docs;
}

export function unpack() {
  const packFiles = readdirSync(packsDir).filter(f => f.endsWith('.json')).sort();
  const inputs = [here('./search-index.mjs'), ...['pickthall', 'tokens'].map(f => here(`./src/content/${f}.mjs`)),
    ...Object.keys(corpusUrls).map(corpusFile), ...packFiles.map(f => new URL(f, packsDir))];
  const hash = createHash('sha256');
  // Ignore line endings, so a Windows and a Linux checkout get the same revision.
  for (const file of inputs) hash.update(file.pathname.endsWith('.br') ? readFileSync(file) : readFileSync(file, 'utf8').replaceAll('\r\n', '\n'));
  const revision = hash.digest('hex').slice(0, 10);
  const index = new URL('index.json', out);
  try { const built = JSON.parse(readFileSync(index, 'utf8')); if (built.revision === revision) return built; } catch { /* Not built yet. */ }

  const docs = passages(packFiles);
  // Each word lists its passages as pairs: the distance from the previous passage number, and how often the word occurs.
  const terms = Array.from({ length: TERM_FILES }, () => Object.create(null));
  const last = new Map();
  const lengths = docs.map((doc, id) => {
    const words = tokens(`${doc.text} ${doc.ar || ''} ${doc.ref}`);
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);
    for (const [word, count] of counts) {
      (terms[termFile(word)][word] ||= []).push(id - (last.get(word) || 0), count);
      last.set(word, id);
    }
    return words.length;
  });
  mkdirSync(out, { recursive: true });
  const written = new Set(['index.json']);
  // The extension is .bin because Android's packager unpacks and renames .gz assets.
  const write = (name, value) => { written.add(name + '.bin'); writeFileSync(new URL(name + '.bin', out), gzipSync(JSON.stringify(value), { level: 9 })); };
  write('lengths', lengths);
  terms.forEach((words, i) => write(`terms-${i}`, words));
  for (let i = 0; i < docs.length; i += DOCS_PER_FILE)
    write(`docs-${i / DOCS_PER_FILE}`, docs.slice(i, i + DOCS_PER_FILE).map(d => [d.text, d.ar || 0, d.ref, d.source]));
  const built = { revision, passages: docs.length, sources };
  // Files are written over rather than cleared first, so a build and a dev server can start together.
  for (const old of readdirSync(out)) if (!written.has(old)) rmSync(new URL(old, out), { force: true });
  writeFileSync(index, JSON.stringify(built));
  return built;
}
