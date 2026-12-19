// Validates the pillars, duas and adhkar packs: valid JSON, unique ids, src resolves,
// no empty strings, reviewed:false, confusable ids exist, Qur'an text matches the fetched cache.
// Run: node content/extra/validate.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../../app/src/content/packs/', import.meta.url));
const cache = fileURLToPath(new URL('./cache/', import.meta.url));
let failed = false;
const fail = m => { failed = true; console.error('FAIL', m); };
const noEmpty = (v, p) => {
  if (typeof v === 'string' && !v.trim()) fail(`empty string at ${p}`);
  else if (Array.isArray(v)) v.forEach((x, i) => noEmpty(x, `${p}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) noEmpty(x, `${p}.${k}`);
};
for (const name of ['pillars', 'duas', 'adhkar']) {
  const pack = JSON.parse(fs.readFileSync(`${dir}${name}.json`, 'utf8'));
  noEmpty(pack, name);
  const srcs = new Set(pack.sources.map(s => s.id));
  const ids = new Set();
  const unitIds = new Set(pack.units.map(u => u.id));
  let count = 0;
  for (const u of pack.units) {
    for (const r of u.requires) if (!unitIds.has(r)) fail(`${name}: unit ${u.id} requires unknown ${r}`);
    for (const it of u.items) {
      count++;
      if (ids.has(it.id)) fail(`${name}: duplicate id ${it.id}`);
      ids.add(it.id);
      if (!srcs.has(it.src)) fail(`${name}: ${it.id} src ${it.src} not in sources`);
      if (it.reviewed !== false) fail(`${name}: ${it.id} must have reviewed:false`);
      if (!it.en) fail(`${name}: ${it.id} missing en`);
      if (/\p{Extended_Pictographic}/u.test(JSON.stringify(it).replace(/\u{FDFA}/gu, ''))) fail(`${name}: ${it.id} contains emoji`);
      if (it.kind === 'sequence' && !(it.steps?.length > 1)) fail(`${name}: ${it.id} sequence needs steps`);
      if (it.kind === 'story' && !(it.body?.length && it.questions?.length)) fail(`${name}: ${it.id} story incomplete`);
      if (name === 'duas') {
        const j = JSON.parse(fs.readFileSync(`${cache}ayah-${it.surah}-${it.ayah}.json`, 'utf8'));
        const ar = j.data.find(d => d.edition.identifier === 'quran-uthmani').text;
        const en = j.data.find(d => d.edition.identifier === 'en.pickthall').text;
        if (it.ar !== ar || it.en !== en) fail(`${name}: ${it.id} differs from fetched source`);
        if (it.note !== `Qur'an ${it.surah}:${it.ayah}`) fail(`${name}: ${it.id} note must be the reference only`);
      }
    }
  }
  for (const u of pack.units) for (const it of u.items) for (const c of it.confusable ?? []) if (!ids.has(c)) fail(`${name}: ${it.id} confusable ${c} unknown`);
  console.log(`${name}: ${count} items, ${pack.units.length} units, ${pack.sources.length} sources`);
}
if (failed) process.exit(1);
console.log('validation passed');
