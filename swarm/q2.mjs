import { mk, BASE, txt } from './qa-lib.mjs';
import { runLesson } from './qa-lesson.mjs';
const { browser, page, errs } = await mk();
await page.goto(BASE); await page.waitForTimeout(800);
const r = await runLesson(page, '/lesson/names99', { max: 60 });
console.log(JSON.stringify(r, null, 1));
await page.goto(BASE + '#/'); await page.waitForTimeout(600);
console.log((await txt(page)).split('\n').filter(Boolean).slice(5,22).join(' | '));
console.log(errs); await browser.close();
