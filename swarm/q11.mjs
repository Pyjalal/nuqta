import { mk, BASE, txt } from './qa-lib.mjs';
import { readFileSync } from 'node:fs';
const { browser, ctx, page, errs } = await mk();
const go = async h => { await page.goto(BASE + '#' + h); await page.waitForTimeout(900); };
await go('/learn');
const learning = JSON.parse(readFileSync('../app/src/content/packs/learning.json', 'utf8'));
const pack = { id: 'qa-test', title: 'QA Test Pack', desc: 'A tiny test pack', order: 99, icon: 'hex', domain: 'general', sources: [{ id: 'qa', title: 'QA source', url: 'https://example.org', license: 'CC0' }],
  units: [{ id: 'u1', title: 'Unit one', requires: [], items: ['a', 'b', 'c', 'd'].map((x, i) => ({ id: 'qa-' + x, kind: 'fact', en: 'Answer ' + x, tr: 'Term ' + x, note: 'Note ' + x, src: 'qa', reviewed: false })) }] };
await page.setInputFiles('input[type=file]', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(pack)) });
await page.waitForTimeout(1200);
const t = await txt(page);
console.log('IMPORT shows pack:', /QA Test Pack/.test(t), (t.match(/.{0,60}(import|Imported|invalid|could not).{0,80}/i) || [''])[0]);
await page.reload(); await page.waitForTimeout(900);
console.log('persist after reload:', /QA Test Pack/.test(await txt(page)));
// settings
await go('/settings');
console.log('theme before', await page.evaluate(() => document.documentElement.dataset.theme + '|' + document.documentElement.className + '|' + localStorage.getItem('nuqta:theme')));
await page.click('button:has-text("Night ink")'); await page.waitForTimeout(400);
console.log('theme after', await page.evaluate(() => document.documentElement.dataset.theme + '|' + document.documentElement.className + '|' + localStorage.getItem('nuqta:theme')));
await page.reload(); await page.waitForTimeout(800);
console.log('theme after reload', await page.evaluate(() => document.documentElement.dataset.theme + '|' + localStorage.getItem('nuqta:theme')), 'bg', await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.click('button:has-text("Export backup")')]);
if (dl) { const p = await dl.path(); const txtj = readFileSync(p, 'utf8'); try { const o = JSON.parse(txtj); console.log('EXPORT json ok keys', Object.keys(o).slice(0, 8), 'bytes', txtj.length); } catch (e) { console.log('EXPORT not json', txtj.slice(0, 100)); } } else console.log('EXPORT no download event', (await txt(page)).slice(-200));
console.log(errs);
await browser.close();
