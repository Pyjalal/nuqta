import { readFileSync } from 'node:fs';
import { mk, BASE, txt } from './qa-lib.mjs';
const { browser, ctx, page, errs } = await mk();
const j = n => JSON.parse(readFileSync(`../app/public/data/quran/${n}.json`, 'utf8'));
await page.goto(BASE + '#/quran'); await page.waitForTimeout(1000);
for (const n of [1, 112]) {
  if (await page.$('.nq-back')) { await page.click('.nq-back'); await page.waitForTimeout(400); }
  await (await page.$$('.nq-surah-row'))[n - 1].click();
  await page.waitForTimeout(800);
  const ar = await page.$$eval('.nq-ayat .nq-arabic', els => els.map(e => e.childNodes[0].textContent.trim()));
  const bas = await page.$eval('.nq-basmala', e => e.innerText).catch(() => null);
  const src = j(n).ayahs;
  const bad = [];
  ar.forEach((a, i) => { const want = (i === 0 && bas ? src[0].ar.replace(bas, '').trim() : src[i].ar); if (a !== want) bad.push(i + 1); });
  console.log('surah', n, 'ayahs', ar.length, 'src', src.length, 'basmala', bas, 'mismatch', bad, 'a1', ar[0]?.slice(0, 40), '| src1', src[0].ar.slice(0, 50), 'exact-equal-after-basmala', bad.length === 0);
  const tr0 = await page.$$('.nq-translation'); console.log(' translation shown', tr0.length);
  await page.click('label:has-text("Pickthall translation") input'); await page.waitForTimeout(200);
  console.log(' after toggle translation', (await page.$$('.nq-translation')).length);
  await page.click('label:has-text("Pickthall translation") input'); await page.waitForTimeout(200);
  const bm = await page.$$('button[aria-label^="Bookmark ayah"]'); await bm[Math.min(1, bm.length - 1)].click(); await page.waitForTimeout(200);
  console.log(' saved markers', await page.$$eval('[aria-pressed=true]', e => e.length));
  const mark = await page.$$('.nq-mark-read'); await mark[0].click(); await page.waitForTimeout(200);
}
console.log('LS', await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => /quran|worship/.test(k) && !/quran:v1/.test(k)).map(([k, v]) => [k, v.slice(0, 300)]))));
await page.reload(); await page.waitForTimeout(1000);
console.log('after reload text:', (await txt(page)).split('\n').filter(Boolean).slice(4, 14).join(' | ').slice(0, 400));
await page.evaluate(() => location.hash = '#/quran'); await page.waitForTimeout(800);
console.log((await txt(page)).split('\n').filter(Boolean).slice(4, 18).join(' | ').slice(0, 600));
await (await page.$$('.nq-surah-row'))[111].click(); await page.waitForTimeout(800);
console.log('112 bookmarked after reload:', await page.$$eval('[aria-pressed=true]', e => e.length));
console.log(errs);
await browser.close();
