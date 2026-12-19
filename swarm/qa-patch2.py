p='qa-lesson.mjs'
s=open(p,encoding='utf8').read()
s=s.replace("await page.goto(BASE + '#' + hash); await page.waitForTimeout(700);","if (hash) { await page.goto(BASE + '#' + hash); await page.waitForTimeout(700); }")
open(p,'w',encoding='utf8').write(s)
p='q4.mjs'
s=open(p,encoding='utf8').read()
s=s.replace("const r = await runLesson(page, h,","""let hh = h;
      if (h === '/review') { await page.goto(BASE + '#/review'); await page.waitForTimeout(500); const b = await page.$('button:has-text("Begin review")'); const t = (await txt(page)); L.push('d' + day + ' review: ' + (t.match(/(\\d+)\\s*\\n?\\s*items ready/)?.[1] || (/All caught up/.test(t) ? 'caught-up' : '?'))); if (!b) continue; await b.click(); await page.waitForTimeout(400); hh = null; }
      const r = await runLesson(page, hh,""")
s=s.replace("L.push(...r.log.filter(x => /no source/.test(x)).slice(0, 1));","")
s=s.replace("'nosrc', JSON.stringify(L.slice(0, 2))","'review', JSON.stringify(L)")
open(p,'w',encoding='utf8').write(s)
