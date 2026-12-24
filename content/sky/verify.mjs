// Independent check of the star positions, run by hand after generate.mjs:
//   node content/sky/verify.mjs path/to/hygdata_v41.csv
// 1. IAU Catalog of Star Names (Working Group on Star Names), J2000 positions.
// 2. SIMBAD (CDS, Strasbourg), when its TAP service answers.
import { readFile } from 'node:fs/promises';
import { readHyg, moved, EPOCH } from './generate.mjs';
import { stars, names } from '../../app/src/features/observatory/catalogue.ts';
const hyg = readHyg(await readFile(process.argv[2], 'utf8'));
const list = JSON.parse(await readFile(new URL('./names.json', import.meta.url), 'utf8')).stars, r = Math.PI / 180;
const sep = (a, b) => 2 * Math.asin(Math.sqrt(Math.sin((a.dec - b.dec) * r / 2) ** 2 + Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.sin((a.ra - b.ra) * r / 2) ** 2)) / r * 3600;
function report(title, found) {
  let raw = 0, packed = 0;
  for (const [hip, position, label] of found) {
    const entry = list.find(s => s.hip === hip), star = hyg.get(hip), a = sep(star, position);
    const b = sep(stars[names.find(n => n[1] === entry.en)[0]], moved({ ...star, ...position }, EPOCH - 2000));
    raw = Math.max(raw, a); packed = Math.max(packed, b);
    console.log(`  ${entry.en.padEnd(26)}${label.padEnd(18)}HYG ${a.toFixed(1).padStart(5)}"  app catalogue ${b.toFixed(1).padStart(5)}"`);
  }
  console.log(`${title}: ${found.length} of ${list.length} stars, largest difference ${raw.toFixed(1)}" (HYG), ${packed.toFixed(1)}" (app catalogue, epoch ${EPOCH})`);
  if (found.length < 10 || raw > 20 || packed > 50) process.exitCode = 1;
}
const iau = await (await fetch('https://www.pas.rochester.edu/~emamajek/WGSN/IAU-CSN.txt')).text();
report('IAU-CSN', iau.split('\n').filter(l => l && !/^[#$]/.test(l)).flatMap(line => {
  const m = line.match(/\s(\d{1,6}|_)\s+(\d{1,6}|_)\s+(\d+\.\d+)\s+(-?\d+\.\d+)\s+\d{4}-/); if (!m) return [];
  return list.some(s => s.hip === +m[1]) ? [[+m[1], { ra: +m[3], dec: +m[4] }, line.slice(0, 17).trim()]] : [];
}));
try {
  const query = `SELECT ident.id, basic.ra, basic.dec, basic.main_id FROM basic JOIN ident ON ident.oidref = basic.oid WHERE ident.id IN (${list.map(s => `'HIP ${s.hip}'`).join(',')})`;
  const reply = await (await fetch('https://simbad.cds.unistra.fr/simbad/sim-tap/sync', { method: 'POST', body: new URLSearchParams({ request: 'doQuery', lang: 'adql', format: 'json', query }) })).json();
  report('SIMBAD', reply.data.map(([id, ra, dec, main]) => [Number(id.replace(/\D+/g, '')), { ra, dec }, String(main)]));
} catch (error) { console.log(`SIMBAD did not answer: ${error.message.slice(0, 80)}`); }
