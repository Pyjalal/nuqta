p='qa-lesson.mjs'
s=open(p,encoding='utf8').read()
s=s.replace("export async function runLesson(","export const known = new Map();\nexport async function runLesson(",1)
s=s.replace("const els = await page.$$('.nq-choice'); await els[wantWrong ? 0 : (n * 7) % els.length].click();","""const els = await page.$$('.nq-choice'); const kk = prompt + '|' + ch.join('/'); const ka = known.get(kk); curKey = kk;
      let idx = ka ? ch.indexOf(ka) : 0; if (idx < 0) idx = 0; if (!ka && n % 4 === 3) idx = (n % els.length); await els[idx].click();""")
s=s.replace("let n = 0, wrongCount","let curKey = null; let n = 0, wrongCount")
s=s.replace("const wantWrong = n % wrongEvery === 1;","const wantWrong = false; curKey = null;")
s=s.replace("if (!a) issues.push","if (a && curKey) known.set(curKey, a);\n if (!a) issues.push")
s=s.replace("if (!/Source:/.test(fb)) log.push","if (!correct) log.push(`${tag}: fb=${fb.replace(/\\n/g,'|').slice(0,200)}`);\n    if (!/Source:/.test(fb)) log.push")
open(p,'w',encoding='utf8').write(s)
