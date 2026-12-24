// Downloads any missing source text of Ask the Sources into app/corpus, then rebuilds the search index.
// The app's own build does the second part too, so run this after a pack change only to see the numbers below.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { corpusFile, corpusUrls, unpack } from '../../app/search-index.mjs';
import { compress } from '../raw.mjs';
import { fetchText } from '../fetch.mjs';

for (const [name, url] of Object.entries(corpusUrls))
  if (!existsSync(corpusFile(name))) writeFileSync(corpusFile(name), compress(await fetchText(url)));
const { revision, passages, sources } = unpack();
const dir = new URL('../../app/public/data/rag/', import.meta.url);
const sizes = readdirSync(dir).map(name => [statSync(new URL(name, dir)).size, name]).sort((a, b) => b[0] - a[0]);
console.log(JSON.stringify({ revision, passages, sources: sources.length, files: sizes.length, bytes: sizes.reduce((sum, [n]) => sum + n, 0), largest: sizes[0] }, null, 2));
