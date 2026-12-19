import { mk, BASE, txt } from './qa-lib.mjs';
import { runLesson } from './qa-lesson.mjs';
const packs = process.argv.slice(2);
for (const p of packs) {
  const { browser, page, errs } = await mk();
  await page.goto(BASE); await page.waitForTimeout(500);
  const T = {}; const I = [];
  for (let pass = 0; pass < 4; pass++) {
    try {
      const r = await runLesson(page, '/lesson/' + p, { max: 60, tag: p });
      for (const k in r.types) T[k] = (T[k] || 0) + r.types[k];
      I.push(...r.issues);
      if (pass == 0) console.log(p, 'pass0 n', r.n, 'R/W', r.right, r.wrong, 'fin', !!r.finish, r.log.slice(0, 2));
      if (!r.finish && r.n === 0) break;
    } catch (e) { console.log(p, 'THROW', e.message.slice(0, 300)); break; }
  }
  console.log(p, JSON.stringify(T), 'issues', JSON.stringify([...new Set(I)].slice(0, 5)), 'errs', JSON.stringify(errs));
  await browser.close();
}
