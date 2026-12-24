// Usage (from the project root): node content/wisdom/build.mjs [packId ...]
// Writes app/src/content/packs/<id>.json from content/wisdom/<id>.mjs and checks the structure.
import { readdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', '..', 'app', 'src', 'content', 'packs');
const ids = process.argv.slice(2);
const files = readdirSync(here).filter(f => f.endsWith('.mjs') && !['lib.mjs', 'build.mjs'].includes(f));
const seen = new Map();
for (const f of readdirSync(out)) {
  if (!f.endsWith('.json')) continue;
  const p = JSON.parse(readFileSync(join(out, f), 'utf8'));
  if (files.includes(`${p.id}.mjs`)) continue;
  for (const u of p.units) for (const i of u.items) seen.set(i.id, p.id);
}
let bad = 0;
for (const f of files) {
  const id = f.replace('.mjs', '');
  if (ids.length && !ids.includes(id)) continue;
  const def = (await import(pathToFileURL(join(here, f)).href)).default;
  const pack = build(def);
  const items = pack.units.flatMap(u => u.items);
  const problems = [];
  if (items.length < 50) problems.push(`only ${items.length} items`);
  pack.units.forEach(u => { if (u.items.length < 6 || u.items.length > 10) problems.push(`${u.id} has ${u.items.length} items`); });
  const srcIds = new Set(pack.sources.map(s => s.id));
  items.forEach(i => { if (!srcIds.has(i.src)) problems.push(`${i.id}: unknown src ${i.src}`); if (seen.has(i.id)) problems.push(`${i.id}: duplicate id`); });
  const idx = items.filter(i => i.questions).flatMap(i => i.questions.map(q => q.answer));
  const spread = [0, 1, 2].map(n => idx.filter(a => a === n).length);
  writeFileSync(join(out, `${id}.json`), JSON.stringify(pack, null, 2) + '\n');
  console.log(`${id}: ${items.length} items, ${pack.units.length} units, answer index spread ${spread.join('/')}${problems.length ? ' PROBLEMS: ' + problems.join('; ') : ''}`);
  if (problems.length) bad += 1;
}
process.exit(bad ? 1 : 0);
