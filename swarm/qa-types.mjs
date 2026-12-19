import { createRequire } from 'module'; const { chromium } = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/')('playwright');
import fs from 'fs';
const BASE = 'http://localhost:4181/';
const OUT = 'C:/Users/Shahjalal/Documents/Islamic_learning/swarm/shots/types/';
fs.mkdirSync(OUT, { recursive: true });
const [,, hash = '/lesson/wudu', pack = 'wudu', rung = ''] = process.argv;
const browser = await chromium.launch({ executablePath: 'C:/Users/Shahjalal/AppData/Local/ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kuala_Lumpur', locale: 'en-US' });
await ctx.addInitScript(() => { localStorage.setItem('nuqta:onboarded', 'true'); });
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(BASE); await page.waitForTimeout(800);
const data = JSON.parse(fs.readFileSync(`C:/Users/Shahjalal/Documents/Islamic_learning/app/src/content/packs/${pack}.json`, 'utf8'));
const items = {}; for (const u of data.units) for (const it of u.items) if (!process.env.KIND || it.kind === process.env.KIND) items[it.id] = it;
if (rung !== '') await page.evaluate(([ids, rung]) => {
  const now = Date.now() / 86400000, records = {};
  for (const id of ids) records[id] = { card: { d: 5, s: 30, due: now - .5, last: now - 1, reps: 5, lapses: 0 }, correct: 5, misses: 0, rung: +rung, rungWins: 0 };
  const cur = JSON.parse(localStorage.getItem('nuqta:engine') || '{}'); cur.records = { ...(cur.records || {}), ...records };
  localStorage.setItem('nuqta:engine', JSON.stringify(cur));
}, [Object.keys(items), rung]);
await page.goto(BASE + '#' + hash); await page.reload(); await page.waitForSelector('.nq-exercise-heading', {timeout:8000}).catch(()=>{}); await page.waitForTimeout(500);
console.log('URL', page.url(), JSON.stringify(await page.evaluate(()=>document.body.innerText)).slice(0,300));
const forms = ['choose one', 'make pairs', 'put in order', 'complete the thought', 'recall', 'read & reflect'];
const names = ['mcq', 'match', 'order', 'cloze', 'type', 'story'];
const known = new Map(); const shot = new Set(); const log = [];
const snap = async n => { if (!shot.has(n)) { shot.add(n); await page.screenshot({ path: OUT + n + '.png' }); } };
const storyByTitle = {}; for (const it of Object.values(items)) if (it.kind === 'story') storyByTitle[it.en] = it;
for (let n = 0; n < 30; n++) {
  if (await page.$('.nq-finish')) break;
  const h = await page.$('.nq-exercise-heading h2'); if (!h) { await page.waitForTimeout(500); continue; }
  const eb = (await page.$eval('.nq-exercise-heading .nq-eyebrow', e => e.innerText)).toLowerCase();
  const form = names[forms.findIndex(f => eb.includes(f))];
  const prompt = (await h.innerText()).trim();
  const correct = known.has(prompt) || form === 'story' && shot.has('story-feedback-wrong');
  const st = correct ? 'correct' : 'wrong';
  await snap(`${form}-before`);
  if (form === 'mcq' || (form === 'cloze' && await page.$('.nq-choice'))) {
    const ch = await page.$$eval('.nq-choice', e => e.map(x => x.innerText.replace(/^\d\s*/, '').trim()));
    const els = await page.$$('.nq-choice');
    await els[correct ? Math.max(0, ch.indexOf(known.get(prompt))) : 0].click();
  } else if (form === 'match') {
    const L = page.locator('.nq-match > div:first-child button'), R = page.locator('.nq-match > div:last-child button');
    const cnt = await L.count();
    if (!correct) { await L.nth(0).click(); await R.nth(0).click(); await page.waitForTimeout(80); }
    for (let i = 0; i < cnt; i++) { if (await L.nth(i).isDisabled()) continue; await L.nth(i).click(); await R.nth((i - 1 + cnt) % cnt).click(); await page.waitForTimeout(60); }
  } else if (form === 'order') {
    const steps = known.get(prompt + '#s');
    if (correct && steps) { for (const s of steps) for (const b of await page.$$('.nq-order-bank button:not([disabled])')) if ((await b.innerText()).trim() === s) { await b.click(); break; } }
    else { const c = (await page.$$('.nq-order-bank button')).length; for (let i = 0; i < c; i++) await (await page.$$('.nq-order-bank button:not([disabled])'))[0].click(); }
    await snap(`order-midway-${st}`);
    await page.click('.nq-order .button:has-text("Check order")');
  } else if (form === 'type' || form === 'cloze') {
    await page.fill('#nq-recall-input', correct ? '  ' + known.get(prompt).toUpperCase() + ' ' : 'zzz'); await snap(`${form}-typed-${st}`);
    await page.keyboard.press('Enter');
  } else if (form === 'story') {
    await page.click('.nq-story .button'); await page.waitForTimeout(100); await snap('story-question');
    const it = storyByTitle[prompt]; const qs = it?.questions || [];
    for (let q = 0; q < 10; q++) { if (await page.$('.nq-feedback')) break; const els = await page.$$('.nq-story-question .nq-choice'); if (!els.length) break; const ans = qs[q]?.answer ?? 0; await els[correct ? ans : (ans + 1) % els.length].click(); await page.waitForTimeout(100); }
  }
  await page.waitForSelector('.nq-feedback', { timeout: 3000 }).catch(() => {});
  const fb = await page.$eval('.nq-feedback', e => e.innerText).catch(() => 'NO FEEDBACK');
  const verdict = /Well understood/.test(fb) ? 'correct' : /clearer/.test(fb) ? 'wrong' : '??';
  await snap(`${form}-feedback-${verdict}`);
  log.push(`${form} [${st}->${verdict}] "${prompt.slice(0, 50)}" src:${/Source:/.test(fb)} | ${fb.replace(/\n+/g, ' | ').slice(0, 220)}`);
  const m = fb.match(/Answer:\s*(.+)/); if (verdict === 'wrong' && m) { known.set(prompt, m[1].trim()); if (form === 'order') known.set(prompt + '#s', m[1].split(' → ').map(s => s.trim())); }
  if (form === 'story' && verdict === 'wrong') known.set(prompt, 'x');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
}
await page.waitForTimeout(1500);
if (await page.$('.nq-finish')) { await snap('finish'); log.push('FINISH: ' + (await page.$eval('.nq-finish', e => e.innerText)).replace(/\n+/g, ' | ')); }
console.log(log.join('\n')); console.log('SHOTS', [...shot].join(',')); console.log('ERRS', errs.slice(0, 5));
await browser.close();
