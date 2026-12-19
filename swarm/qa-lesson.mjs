import { mk, BASE, txt } from './qa-lib.mjs';

export const known = new Map();
export async function runLesson(page, hash, { max = 40, tag = hash, wrongEvery = 3 } = {}) {
  const issues = []; const types = {}; const log = [];
  if (hash) { await page.goto(BASE + '#' + hash); await page.waitForTimeout(700); }
  let curKey = null; let n = 0, wrongCount = 0, rightCount = 0;
  while (n < max) {
    const finished = await page.$('.nq-finish');
    if (finished) break;
    const h = await page.$('.nq-exercise-heading h2');
    if (!h) { await page.waitForTimeout(400); if (!(await page.$('.nq-exercise-heading h2')) && !(await page.$('.nq-finish'))) { issues.push(`${tag}: no exercise/finish on screen: ${(await txt(page)).slice(0, 150).replace(/\n/g, '|')}`); break; } continue; }
    const eyebrow = (await page.$eval('.nq-exercise-heading .nq-eyebrow', e => e.innerText)).trim();
    const type = ['Choose one', 'Make pairs', 'Put in order', 'Complete the thought', 'Recall', 'Read & reflect'].find(t => eyebrow.toLowerCase().includes(t.toLowerCase()));
    const tk = { 'Choose one': 'mcq', 'Make pairs': 'match', 'Put in order': 'order', 'Complete the thought': 'cloze', 'Recall': 'type', 'Read & reflect': 'story' }[type] || '?' + eyebrow;
    types[tk] = (types[tk] || 0) + 1;
    const prompt = (await h.innerText()).trim();
    const promptAr = await page.$eval('.nq-prompt-ar', e => e.innerText).catch(() => '');
    if (!prompt && !promptAr) issues.push(`${tag}: empty prompt (${tk})`);
    let body = await page.evaluate(() => document.querySelector('.nq-player')?.innerText || '');
    if (/undefined|NaN|\[object/.test(body)) issues.push(`${tag}: bad text in ${tk}: ${body.match(/.{0,30}(undefined|NaN|\[object).{0,30}/)?.[0]}`);
    const wantWrong = false; curKey = null;
    if (tk === 'mcq' || (tk === 'cloze' && await page.$('.nq-choice'))) {
      const ch = await page.$$eval('.nq-choice', els => els.map(e => e.innerText.replace(/^\d\s*/, '').trim()));
      if (ch.length < 2) issues.push(`${tag}: mcq with ${ch.length} choices: "${prompt}"`);
      if (new Set(ch).size !== ch.length) issues.push(`${tag}: duplicate choices: "${prompt}" ${JSON.stringify(ch)}`);
      if (ch.some(c => !c)) issues.push(`${tag}: empty choice: "${prompt}"`);
      const els = await page.$$('.nq-choice'); const kk = prompt + '|' + ch.join('/'); const ka = known.get(kk); curKey = kk;
      let idx = ka ? ch.indexOf(ka) : 0; if (idx < 0) idx = 0; if (!ka && n % 4 === 3) idx = (n % els.length); await els[idx].click();
    } else if (tk === 'match') {
      const left = await page.$$('.nq-match > div:first-child button'); const right = await page.$$('.nq-match > div:last-child button');
      const lt = await Promise.all(left.map(l => l.innerText())); const rt = await Promise.all(right.map(l => l.innerText()));
      if (new Set(lt).size !== lt.length || new Set(rt).size !== rt.length) issues.push(`${tag}: match duplicates ${JSON.stringify(lt)} ${JSON.stringify(rt)}`);
      if (lt.some(x => !x.trim()) || rt.some(x => !x.trim())) issues.push(`${tag}: match empty tile`);
      for (let i = 0; i < left.length; i++) {
        const lb = (await page.$$('.nq-match > div:first-child button'))[i]; await lb.click();
        const rb = (await page.$$('.nq-match > div:last-child button'))[(i - 1 + left.length) % left.length]; await rb.click(); await page.waitForTimeout(60);
        if (wantWrong && i === 0) { /* deliberately mis-click once on next */ }
      }
    } else if (tk === 'order') {
      const bank = await page.$$eval('.nq-order-bank button', els => els.map(e => e.innerText.trim()));
      if (new Set(bank).size !== bank.length) issues.push(`${tag}: order duplicate steps ${JSON.stringify(bank)}`);
      if (bank.length < 2) issues.push(`${tag}: order with ${bank.length} steps`);
      for (let i = 0; i < bank.length; i++) { await (await page.$$('.nq-order-bank button:not([disabled])'))[0].click(); }
      await page.click('.nq-order button:has-text("Check order")');
    } else if (tk === 'type' || tk === 'cloze') {
      await page.fill('#nq-recall-input', wantWrong ? 'zzz' : 'a'); await page.click('.nq-recall button:has-text("Check answer")');
    } else if (tk === 'story') {
      await page.click('.nq-story button');
      await page.waitForTimeout(80);
      for (let k = 0; k < 10; k++) {
        if (await page.$('.nq-feedback')) break;
        const q = await page.$('.nq-story-question .nq-choice'); if (!q) { if (await page.$('.nq-choice')) { await (await page.$('.nq-choice')).click(); } else break; }
        else { const t = await page.$eval('.nq-story-question h3', e => e.innerText); if (!t.trim()) issues.push(`${tag}: empty story question`); await q.click(); }
        await page.waitForTimeout(80);
      }
    } else { issues.push(`${tag}: unknown type ${eyebrow}`); break; }
    try { await page.waitForSelector('.nq-feedback', { timeout: 2500 }); } catch { issues.push(`${tag}: no feedback after ${tk} "${prompt.slice(0, 40)}"`); break; }
    const fb = await page.$eval('.nq-feedback', e => e.innerText);
    const correct = /Well understood/.test(fb);
    correct ? rightCount++ : wrongCount++;
    if (/undefined|NaN|\[object/.test(fb)) issues.push(`${tag}: bad feedback text: ${fb.slice(0, 120)}`);
    const expl = fb.split('\n').filter(l => l.trim() && !/Well understood|clearer|XP|Source|Press Enter|Continue|Finish/.test(l));
    if (expl.length === 0) issues.push(`${tag}: feedback has no explanation (${tk})`);
    if (!correct) log.push(`${tag}: fb=${fb.replace(/\n/g,'|').slice(0,200)}`);
    if (!/Source:/.test(fb)) log.push(`${tag}: no source line (${tk}) "${prompt.slice(0, 30)}"`);
    if (!correct && tk !== 'story') { const a = fb.match(/Answer:\s*(.*)/)?.[1]?.trim(); if (a && curKey) known.set(curKey, a);
 if (!a) issues.push(`${tag}: wrong answer but no Answer line (${tk}) "${prompt.slice(0, 40)}"`); else if (/undefined|NaN/.test(a)) issues.push(`${tag}: answer text ${a}`); }
    await page.click('.nq-feedback button'); await page.waitForTimeout(120);
    n++;
  }
  const finish = await page.$('.nq-finish');
  const fin = finish ? await page.$eval('.nq-finish', e => e.innerText) : null;
  return { n, types, issues, right: rightCount, wrong: wrongCount, finish: fin?.replace(/\n/g, ' | '), log };
}
