import { restorePickthall } from '../../app/src/content/pickthall.mjs';
import {unpack} from '../../app/search-index.mjs';
unpack();
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from '../../app/node_modules/vite/dist/node/index.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = path.join(root, 'app/public/data/rag');
const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'));
const quranEnglish = JSON.parse(await readFile(path.join(root, 'content/rag/cache/pickthall.json'), 'utf8'));
const quranArabic = JSON.parse(await readFile(path.join(root, 'content/rag/cache/uthmani.json'), 'utf8'));
const originals = quranEnglish.data.surahs.flatMap(s => s.ayahs);
const arabic = quranArabic.data.surahs.flatMap(s => s.ayahs);
let checked = 0;
for (let shard = 0; shard < Math.ceil(6236 / 8); shard++) {
  const docs = JSON.parse(await readFile(path.join(dir, `docs-${shard}.json`), 'utf8'));
  for (let offset = 0; offset < docs.length && checked < 6236; offset++, checked++) {
    assert.equal(docs[offset].text, restorePickthall(originals[checked].text));
    assert.equal(docs[offset].ar, arabic[checked].text);
    assert.match(docs[offset].ref, /^Qur’an \d+:\d+/);
  }
}
assert.equal(checked, 6236);
const originalFetch = globalThis.fetch;
let transferred = 0;
let requests = 0;
globalThis.fetch = async url => {
  const file = String(url).split('/').pop().split('?')[0];
  assert.match(file, /^(manifest|terms-\d+|docs-\d+)\.json$/);
  const data = await readFile(path.join(dir, file));
  transferred += data.length; requests++;
  return new Response(data, { headers: { 'Content-Type': 'application/json' } });
};
const server = await createServer({ root: path.join(root, 'app'), server: { middlewareMode: true }, appType: 'custom' });
const queries = ['What do the sources say about patience?', 'Prayer and remembrance', 'The intention behind our actions', 'Kindness to parents', 'Fasting and charity', 'Seeking knowledge', 'wudu', 'الله', 'forgiveness mercy repent fasting charity prayer pilgrimage knowledge intention parents worship truth'];
const report = [];
try {
  for (const query of queries) {
    server.moduleGraph.invalidateAll();
    const { search } = await server.ssrLoadModule('/src/content/rag.ts');
    transferred = 0; requests = 0;
    const result = await search(query);
    assert(result.length > 0, `No results for ${query}`);
    assert(result.every(r => r.text && r.ref && r.source && Number.isFinite(r.score)));
    assert(transferred < 400000, `${query}: ${transferred} bytes exceeds budget`);
    const coldBytes = transferred;
    const coldRequests = requests;
    const start = performance.now();
    for (let repeat = 0; repeat < 30; repeat++) await search(query);
    const ms = (performance.now() - start) / 30;
    assert(ms < 30, `${query}: ${ms} ms exceeds 30 ms`);
    assert.equal(transferred, coldBytes, 'Warm search downloaded again');
    assert.deepEqual(await search('namaz'), await search('salah'));
    assert.deepEqual(await search('wudu'), await search('ablution'));
    assert.deepEqual(await search('sawm'), await search('fasting'));
    assert.deepEqual(await search('zakat'), await search('alms'));
    assert.deepEqual(await search('the and what'), []);
    assert.deepEqual(await search('prayer', 0), []);
    assert.deepEqual(await search('zzzznonexistentwordzzzz'), []);
    assert.equal((await search('prayer', 1)).length, 1);
    report.push({ query, results: result.length, coldBytes, coldRequests, warmMs: +ms.toFixed(3), first: result[0].ref });
  }
  const { ragSources } = await server.ssrLoadModule('/src/content/rag.ts');
  assert((await ragSources()).length >= 2);
  console.log(JSON.stringify({ exactQuranPassagesChecked: checked, corpusPassages: manifest.count, packs: manifest.packs, queries: report }, null, 2));
} finally { globalThis.fetch = originalFetch; await server.close(); }
