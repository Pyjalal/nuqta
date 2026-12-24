// Usage (from the project root): node content/deen/build.mjs [packId ...]
// Builds app/src/content/packs/<id>.json from content/deen/<id>.mjs and validates with the engine's validatePack.
import { build } from '../../app/node_modules/vite/dist/node/index.js';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assemble } from './lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const all = ['surahs', 'prophets', 'khulafa', 'tajweedrules', 'adab', 'ramadan', 'hajj', 'aqidah', 'islamichistory'];
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : all;
const tmp = resolve(root, 'swarm/tmp/w-deen/engine');
const values = new Map();
globalThis.localStorage = { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
globalThis.window = new EventTarget();
await build({ configFile: false, root: resolve(root, 'app'), logLevel: 'error', plugins: [{ name: 'stub-packs', resolveId: id => (id === 'virtual:nuqta-packs' ? '\0stub' : null), load: id => (id === '\0stub' ? 'export default []' : null) }], build: { outDir: tmp, emptyOutDir: true, minify: false, lib: { entry: resolve(root, 'app/src/engine/index.ts'), formats: ['es'], fileName: () => 'engine.mjs' } } });
const { validatePack } = await import(pathToFileURL(resolve(tmp, 'engine.mjs')).href);
let bad = 0;
for (const id of wanted) {
  const mod = await import(pathToFileURL(resolve(root, 'content/deen', id + '.mjs')).href);
  const pack = assemble(mod);
  const problems = [];
  try { validatePack(pack); } catch (e) { problems.push('validatePack: ' + e.message); }
  const items = pack.units.flatMap(u => u.items);
  if (items.length < 60) problems.push(`only ${items.length} items`);
  const idx = [0, 0, 0, 0]; let qn = 0;
  for (const u of pack.units) {
    if (u.items.length < 6 || u.items.length > 10) problems.push(`${u.id} has ${u.items.length} items`);
    const ens = new Set();
    for (const it of u.items) {
      if (it.kind === 'fact') { if (!it.tr) problems.push(it.id + ' fact without tr'); if (ens.has(it.en) && !mod.meta.allowDupAnswers) problems.push(it.id + ' repeats an answer in its unit'); ens.add(it.en); }
      if (it.kind === 'story') for (const q of it.questions) { idx[q.answer]++; qn++; if (new Set(q.choices).size !== q.choices.length) problems.push(it.id + ' duplicate choices'); }
      if (/[\u0600-\u06FF]{2,}/.test(JSON.stringify(it))) problems.push(it.id + ' contains a run of Arabic script (letters alone are allowed, no words or Qur\u2019an text)');
    }
  }
  const ids = new Set(items.map(i => i.id));
  for (const it of items) for (const c of it.confusable ?? []) if (!ids.has(c)) problems.push(it.id + ' confusable ' + c + ' does not exist');
  const worst = Math.max(...idx) / Math.max(1, qn);
  if (qn > 6 && worst > 0.45) problems.push('answer indexes are lopsided: ' + idx);
  const kinds = items.reduce((m, i) => (m[i.kind] = (m[i.kind] || 0) + 1, m), {});
  console.log(`${id}: ${pack.units.length} units, ${items.length} items`, JSON.stringify(kinds), 'answer idx', idx.join('/'), problems.length ? 'PROBLEMS' : 'ok');
  problems.forEach(p => console.log('  - ' + p));
  bad += problems.length;
  if (!problems.length) writeFileSync(resolve(root, 'app/src/content/packs', id + '.json'), JSON.stringify(pack, null, 2) + '\n');
}
rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
