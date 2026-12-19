import { mk, BASE, txt } from './qa-lib.mjs';
const { browser, page, errs } = await mk();
await page.goto(BASE + '#/seerah'); await page.waitForTimeout(1200);
await (await page.$$('main button'))[0].click(); await page.waitForTimeout(400);
await page.click('button:has-text("Begin the chapter challenge")'); await page.waitForTimeout(400);
await page.click('main button.nq-choice'); await page.waitForTimeout(300);
console.log(await page.$$eval('main button', b => b.map(x => x.innerText.replace(/\n/g, ' ').slice(0, 40) + ' dis=' + x.disabled + ' cls=' + x.className)));
console.log((await txt(page)).split('\n').filter(Boolean).slice(8, 30).join(' | '));
await browser.close(); console.log(errs);
