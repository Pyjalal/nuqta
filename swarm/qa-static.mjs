import { build } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = 'C:/Users/Shahjalal/Documents/Islamic_learning/app';
const out = 'C:/Users/Shahjalal/Documents/Islamic_learning/swarm/tmp/qa-static-build';
await build({ configFile: false, root, logLevel: 'error', build: { outDir: out, emptyOutDir: true, minify: false, lib: { entry: root + '/src/engine/pure.ts', formats: ['es'], fileName: 'pure' } } });
const { exerciseFor } = await import(pathToFileURL(out + '/pure.js').href);
const dir = root + '/src/content/packs/';
const counts = {}; const issues = new Set();
const arabic = /[\u0600-\u06ff]/;
for (const f of readdirSync(dir)) {
  const pack = JSON.parse(readFileSync(dir + f, 'utf8'));
  for (const unit of pack.units) for (const item of unit.items) {
    for (const rung of [0, 1, 2, 3, 4]) for (const diff of [0, 1]) for (const isNew of [true, false]) for (let serial = 0; serial < 3; serial++) {
      let ex;
      try { ex = exerciseFor({ pack, unit, item, isNew, pretest: false }, { [item.id]: { card: { s: 5 }, rung, rungWins: 0, correct: 0, misses: 0 } }, 0.95, diff, serial); }
      catch (e) { issues.add(`${pack.id}/${item.id}: THROW ${e.message}`); continue; }
      const k = `${pack.id}:${ex.type}`; counts[k] = (counts[k] || 0) + 1;
      const tag = `${pack.id}/${item.id} ${ex.type}`;
      const all = JSON.stringify(ex);
      if (/undefined|NaN|\[object/.test(all)) issues.add(`${tag}: bad value ${all.slice(0, 120)}`);
      if (!ex.prompt?.trim() && !(ex.promptAr || '').trim() && ex.type !== 'story') issues.add(`${tag}: empty prompt`);
      if (ex.type === 'story' && !(ex.prompt || '').trim()) issues.add(`${tag}: empty story q`);
      if (ex.choices) {
        if (new Set(ex.choices).size !== ex.choices.length) issues.add(`${tag}: dup choices "${ex.prompt}" ${JSON.stringify(ex.choices)}`);
        if (ex.choices.some(c => !String(c).trim())) issues.add(`${tag}: empty choice`);
      }
      if (ex.type === 'mcq' || ex.type === 'story') { if (typeof ex.answer !== 'number' || !ex.choices?.[ex.answer]) issues.add(`${tag}: no correct answer "${ex.prompt}" ans=${ex.answer} n=${ex.choices?.length}`); if ((ex.choices?.length || 0) < 2) issues.add(`${tag}: <2 choices "${ex.prompt.slice(0, 40)}"`); }
      if (ex.type === 'order') { if (!Array.isArray(ex.answer) || ex.answer.length !== ex.choices?.length) issues.add(`${tag}: order answer mismatch`); else if (new Set(ex.answer).size !== ex.answer.length) issues.add(`${tag}: order answer dup`); if ((ex.choices?.length || 0) < 2) issues.add(`${tag}: order <2 steps "${ex.prompt.slice(0, 40)}"`); }
      if (ex.type === 'match') { if (!ex.pairs?.length) issues.add(`${tag}: match no pairs`); else if (ex.pairs.some(p => !String(p[0]).trim() || !String(p[1]).trim())) issues.add(`${tag}: match empty side`); else { if (new Set(ex.pairs.map(p => p[0])).size !== ex.pairs.length || new Set(ex.pairs.map(p => p[1])).size !== ex.pairs.length) issues.add(`${tag}: match dup tiles ${JSON.stringify(ex.pairs).slice(0, 100)}`); if (ex.pairs.length === 1) issues.add(`${tag}: match single pair (trivial)`); } }
      if (ex.type === 'type' || ex.type === 'cloze') { if (typeof ex.answer !== 'string' || !ex.answer.trim()) issues.add(`${tag}: no typed answer`); else if (arabic.test(ex.answer)) issues.add(`${tag}: typed answer arabic`); }
    }
  }
}
console.log(JSON.stringify(counts));
console.log('ISSUES', issues.size); for (const i of [...issues].slice(0, 40)) console.log(' -', i.slice(0, 220));
