import { mk, BASE, txt } from './qa-lib.mjs';
import { runLesson } from './qa-lesson.mjs';
const p = process.argv[2];
const { browser, ctx, page, errs } = await mk();
await ctx.addInitScript(() => {
  const RD = Date; const off = () => Number(localStorage.getItem('qa:off') || 0) * 86400000;
  class D extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off()); } static now() { return RD.now() + off(); } }
  window.Date = D;
});
await page.goto(BASE); await page.waitForTimeout(500);
const T = {}; const I = []; const L = [];
for (let day = 0; day < 9; day++) {
  await page.evaluate(d => localStorage.setItem('qa:off', String(d)), day);
  for (const h of ['/lesson/' + p, '/review']) {
    try {
      let hh = h;
      if (h === '/review') { await page.goto(BASE + '#/review'); await page.waitForTimeout(500); const b = await page.$('button:has-text("Begin review")'); const t = (await txt(page)); L.push('d' + day + ' review: ' + (t.match(/(\d+)\s*\n?\s*items ready/)?.[1] || (/All caught up/.test(t) ? 'caught-up' : '?'))); if (!b) continue; await b.click(); await page.waitForTimeout(400); hh = null; }
      const r = await runLesson(page, hh, { max: 40, tag: p + '@d' + day + h });
      for (const k in r.types) T[k] = (T[k] || 0) + r.types[k];
      I.push(...r.issues.filter(x => !/no explanation/.test(x)));
      
    } catch (e) { I.push(p + ' THROW ' + e.message.slice(0, 200)); }
  }
}
console.log(p, JSON.stringify(T), 'issues', JSON.stringify([...new Set(I)].slice(0, 6)), 'review', JSON.stringify(L), 'errs', JSON.stringify([...new Set(errs)].slice(0, 3)));
await browser.close();
