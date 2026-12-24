import {pack,unpack} from '../../app/search-index.mjs';
import { restorePickthall } from '../../app/src/content/pickthall.mjs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = path.join(root, 'app/public/data/rag');
const cache = path.join(root, 'content/rag/cache');
await Promise.all([mkdir(out, { recursive: true }), mkdir(cache, { recursive: true })]);
const stop = new Set('a an the and or but if of in on at to for from with by as is are was were be been being it its this that these those he she they them his her their you your we our i me my who what how do does did can could should would will shall about into than then there have has had not say says said tell source sources text texts please question according regarding'.split(' '));
const synonyms = Object.fromEntries(Object.entries({ prayer: ['salah', 'salat', 'namaz', 'prayers'], ablution: ['wudu', 'wudhu', 'wudoo'], alms: ['zakat', 'zakah', 'charity'], fast: ['sawm', 'siyam', 'fasting', 'fasts'], god: ['allah'], quran: ['koran', 'qur’an', 'qur\'an'], intention: ['niyyah', 'intentions'], pilgrimage: ['hajj'], remembrance: ['dhikr', 'zikr'], patience: ['sabr'], repent: ['tawbah', 'repentance'], mercy: ['merciful'] }).flatMap(([key, words]) => [key, ...words].map(word => [word, key])));
export function tokens(text) {
  return (text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/\u0671/g, '\u0627').match(/[a-z\u0621-\u064a]+/g) || []).filter(t => t.length > 1 && !stop.has(t)).map(t => synonyms[t] || (t.length > 5 && t.endsWith('ing') ? t.slice(0, -3) : t.length > 4 && t.endsWith('ed') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t));
}
function bucket(term) { let h = 0; for (const c of term) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 256; }
async function fetchJson(name, url, optional = false) {
  const file = path.join(cache, `${name}.json`);
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { /* Fetch missing cache. */ }
  try {
    let data;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      data = await response.json();
    } catch (original) {
      const host = new URL(url).hostname;
      const dns = await fetch(`https://dns.google/resolve?name=${host}&type=A`).then(response => response.json());
      const ip = dns.Answer?.find(answer => answer.type === 1)?.data;
      if (!ip) throw original;
      const response = await exec('curl', ['--fail', '--silent', '--show-error', '--max-time', '30', '--resolve', `${host}:443:${ip}`, url], { maxBuffer: 16 * 1024 * 1024 });
      data = JSON.parse(response.stdout);
    }
    await writeFile(file, JSON.stringify(data));
    return data;
  } catch (error) { if (!optional) throw error; console.warn(`Optional corpus unavailable: ${error.message}`); return undefined; }
}
const quranUrl = 'https://api.alquran.cloud/v1/quran/';
const hadithUrl = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
const [english, arabic, nawawi, riyad] = await Promise.all([
  fetchJson('pickthall', `${quranUrl}en.pickthall`),
  fetchJson('uthmani', `${quranUrl}quran-uthmani`),
  fetchJson('nawawi', `${hadithUrl}eng-nawawi.json`),
  fetchJson('riyad', `${hadithUrl}eng-riyadussalihin.json`, true),
]);
if (english.code !== 200 || arabic.code !== 200) throw new Error('Qur’an API returned an invalid corpus');
const sources = [
  { id: 'quran', title: 'The Qur’an · Uthmani & Pickthall', url: 'https://alquran.cloud/api', license: 'Uthmani text: Tanzil, CC BY 3.0 (tanzil.net/docs/text_license). Pickthall English translation (1930): public domain in many jurisdictions; local copyright rules apply.', reviewed: false, note: 'The Arabic is preserved exactly from the AlQuran Cloud edition. The translation follows it too, with “God” restored in 70 verses where the digital copy had replaced the printed word. App presentation awaits scholar review.' },
  { id: 'nawawi', title: 'Forty Hadith of an-Nawawi', url: `${hadithUrl}eng-nawawi.json`, license: 'Hadith API repository: The Unlicense. Upstream translations retain any applicable rights.', reviewed: false, note: 'English source text, preserved verbatim. Numbering follows the source edition; the collection contains 42 hadith.' },
];
const docs = [];
for (const surah of english.data.surahs) {
  const ar = arabic.data.surahs.find(s => s.number === surah.number);
  for (const ayah of surah.ayahs) {
    const original = ar?.ayahs.find(a => a.number === ayah.number);
    if (!original) throw new Error(`Missing Uthmani text for ${ayah.number}`);
    docs.push({ text: restorePickthall(ayah.text), ar: original.text, ref: `Qur’an ${surah.number}:${ayah.numberInSurah} · ${surah.englishName}`, source: 'The Qur’an · Pickthall', sourceId: 'quran' });
  }
}
if (docs.length !== 6236) throw new Error(`Expected 6236 ayahs; got ${docs.length}`);
for (const [data, id, title] of [[nawawi, 'nawawi', 'Forty Hadith of an-Nawawi'], [riyad, 'riyad', 'Riyad as-Salihin']]) {
  if (!data?.hadiths?.length) continue;
  if (id === 'riyad') sources.push({ id, title, url: `${hadithUrl}eng-riyadussalihin.json`, license: 'Hadith API repository: The Unlicense. Upstream translations retain any applicable rights.', reviewed: false, note: 'English source text, preserved verbatim. Numbering follows the source edition.' });
  for (const hadith of data.hadiths) if (hadith.text?.trim()) docs.push({ text: hadith.text, ref: `${title} · Hadith ${hadith.hadithnumber}`, source: title, sourceId: id });
}
// Course citations are left out of the search manifest: every search downloads it, and the Sources screen reads them from the packs.
const packsDir = path.join(root, 'app/src/content/packs');
let packFiles = [];
try { packFiles = (await readdir(packsDir)).filter(f => f.endsWith('.json')).sort(); } catch { /* Packs may still be being built. */ }
for (const file of packFiles) {
  const pack = JSON.parse(await readFile(path.join(packsDir, file), 'utf8'));
  for (const unit of pack.units || []) for (const item of unit.items || []) {
    const text = [item.en, item.tr, item.note, ...(item.body || []), ...(item.steps || [])].filter(Boolean).join('\n');
    if (!text || !item.src) continue;
    const source = pack.sources?.find(s => s.id === item.src || item.src.startsWith(`${s.id}:`));
    const place = item.reference ?? (item.quranRef ? `Qur’an ${item.quranRef}` : source && item.src.length > source.id.length ? item.src.slice(source.id.length + 1).trim() : '');
    docs.push({ text, ...(item.ar ? { ar: item.ar } : {}), ref: [pack.title, unit.title, place].filter(Boolean).join(' · '), source: source?.title || item.src, sourceId: `${pack.id}:${item.src}` });
  }
}
const terms = Array.from({ length: 256 }, () => ({}));
let totalLength = 0;
docs.forEach((doc, id) => {
  const words = tokens(`${doc.text} ${doc.ar || ''} ${doc.ref}`);
  totalLength += words.length;
  const counts = new Map();
  for (const term of words) counts.set(term, (counts.get(term) || 0) + 1);
  for (const [term, tf] of counts) (terms[bucket(term)][term] ||= []).push([id, tf, words.length]);
});
const termFiles = terms.map(t=>JSON.stringify(t)), docFiles=[];
for(let i=0;i<docs.length;i+=8) docFiles.push(JSON.stringify(docs.slice(i,i+8)));
const termBytes=termFiles.map(s=>Buffer.byteLength(s)), docBytes=docFiles.map(s=>Buffer.byteLength(s));
const manifest = { version: 1, revision: createHash('sha256').update(termFiles.join('')).update(docFiles.join('')).digest('hex').slice(0, 10), count: docs.length, avgLength: totalLength / docs.length, docsPerShard: 8, termBytes, docBytes, sources, packs: packFiles, built: new Date().toISOString(), unavailable: riyad ? [] : ['Riyad as-Salihin is not available in this Hadith API edition catalogue.'] };
pack(JSON.stringify(manifest),termFiles,docFiles);
unpack();
console.log(JSON.stringify({ passages: docs.length, packs: packFiles.length, sources: sources.length, largestTermShard: Math.max(...termBytes), largestDocShard: Math.max(...docBytes), manifestBytes: Buffer.byteLength(JSON.stringify(manifest)) }, null, 2));
