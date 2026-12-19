import { mk, BASE, txt } from './qa-lib.mjs';
const { browser, ctx, page, errs } = await mk();
const go = async h => { await page.goto(BASE + '#' + h); await page.waitForTimeout(800); };
const lines = async (a = 5, b = 30, len = 700) => (await txt(page)).split('\n').filter(Boolean).slice(a, b).join(' | ').slice(0, len);
// dhikr
await go('/dhikr');
for (let i = 0; i < 5; i++) await page.click('main button:has-text("TAP TO COUNT")');
await page.waitForTimeout(300);
console.log('DHIKR count', (await lines(8, 12, 100)));
await page.reload(); await page.waitForTimeout(800);
console.log('DHIKR after reload', await lines(8, 12, 100), '| today', (await txt(page)).match(/(\d+)\s*\n\s*Remembered today/)?.[1]);
// zakat
await go('/zakat');
const inputs = await page.$$('main input[inputmode], main input[type=number], main input:not([type=checkbox])');
console.log('zakat inputs', inputs.length, await page.$$eval('main input', i => i.map(x => (x.labels?.[0]?.innerText || x.id || x.name || x.placeholder || '').slice(0, 25) + ':' + x.type)));
const setv = async (label, v) => { const el = await page.getByLabel(label, { exact: false }).first(); await el.fill(String(v)); };
await setv('Cash', 100000); await setv('Gold price', 400); await setv('Silver price', 5); await page.waitForTimeout(300);
const z1 = await lines(8, 60, 2000); console.log('ZAKAT high', z1.match(/.{0,80}(2\.5|due|payable|zakat).{0,100}/gi)?.slice(0, 4));
await setv('Cash', 100); await page.waitForTimeout(300);
const z2 = await lines(8, 60, 2000); console.log('ZAKAT low', z2.match(/.{0,80}(below|not due|no zakat|0\.00|payable).{0,100}/gi)?.slice(0, 4));
console.log(errs);
await browser.close();
