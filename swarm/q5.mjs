import { readFileSync } from 'node:fs';
import { mk, BASE, txt } from './qa-lib.mjs';
const { browser, page, errs } = await mk();
await page.goto(BASE + '#/seerah'); await page.waitForTimeout(1200);
const ui = async () => (await page.$$eval('main button', b => b.map(x => x.innerText.trim().replace(/\n/g, ' ').slice(0, 45)).filter(Boolean)));
await (await page.$$('main button'))[0].click(); await page.waitForTimeout(400);
await page.click('button:has-text("Begin the chapter challenge")'); await page.waitForTimeout(400);
const sp = JSON.parse(readFileSync('../app/src/content/packs/seerah.json','utf8')); const ans = new Map();
for (const u of sp.units) for (const it of u.items) for (const q of it.questions||[]) ans.set(q.q.trim(), q.choices[q.answer]);
let step = 0;
const NAV = 'main button:not([disabled]):has-text("Continue"), main button:not([disabled]):has-text("Next"), main button:not([disabled]):has-text("Finish"), main button:not([disabled]):has-text("See")';
while (step < 60) {
  const b = await ui(); const T0 = await txt(page); if (!/QUESTION \d+ OF/.test(T0) && step > 0) { console.log("LEFT CHALLENGE at", step, T0.split("\n").filter(Boolean).slice(5,22).join(" | ").slice(0,500), b); break; }
  const choiceBtns = await page.$$('main button:not([disabled])');
  const cands = [];
  for (const x of choiceBtns) { const tx = (await x.innerText()).trim(); if (!/^(Continue|Next|Finish|Journey map|Check|See)/i.test(tx)) cands.push(x); }
  if (!cands.length) { const c = await page.$(NAV); if (!c) { console.log('end/stuck', b); break; } await c.click(); step++; continue; }
  const qt = (await page.$$eval('main h3, main h2', h => h.map(x => x.innerText.trim()))); let pick = cands[0]; for (const x of cands) { const tx = (await x.innerText()).trim().replace(/^\d\s*/, ''); if (qt.some(q => ans.get(q) === tx)) pick = x; } await pick.click(); await page.waitForTimeout(150);
  const c = await page.$(NAV);
  if (c) { await c.click(); await page.waitForTimeout(150); }
  step++;
}
console.log('steps', step);
console.log((await txt(page)).split('\n').filter(Boolean).slice(5, 25).join(' | ').slice(0, 600));
console.log(await ui());
await page.click('button:has-text("Back to the journey map")'); await page.waitForTimeout(800);
console.log((await txt(page)).match(/\d+\/12/)?.[0], await page.$$eval('main button', b => b.slice(0, 4).map(x => x.innerText.replace(/\n/g, ' ').slice(0, 60) + ' disabled=' + x.disabled + ' ' + x.className)));
await browser.close(); console.log(errs);
