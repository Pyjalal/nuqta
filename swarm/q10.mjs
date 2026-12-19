import { readFileSync, readdirSync } from 'node:fs';
import { mk, BASE, txt } from './qa-lib.mjs';
const { browser, ctx, page, errs } = await mk();
const go = async h => { await page.goto(BASE + '#' + h); await page.waitForTimeout(800); };
for (const q of ['patience', 'wudu']) {
  await go('/ask');
  const inp = await page.$('main input'); await inp.fill(q); await page.click('main button:has-text("Search")'); await page.waitForTimeout(2500);
  const t = (await txt(page)).split('\n').filter(Boolean);
  const i = t.findIndex(l => /result|passage/i.test(l) && /\d/.test(l));
  console.log('ASK', q, 'lines', t.length, '|', t.slice(14, 24).join(' | ').slice(0, 600));
}
await go('/sources'); const s = await txt(page);
const missing = [];
let total = 0;
for (const f of readdirSync('../app/src/content/packs')) { const p = JSON.parse(readFileSync('../app/src/content/packs/' + f, 'utf8')); for (const src of p.sources) { total++; if (!s.includes(src.title.slice(0, 40))) missing.push(p.id + ':' + src.title.slice(0, 50)); } }
console.log('SOURCES total pack sources', total, 'missing', missing.length, missing.slice(0, 5));
console.log(errs);
await browser.close();
