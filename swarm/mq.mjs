import { createRequire } from 'module';
const require = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: 'C:/Users/Shahjalal/AppData/Local/ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe' });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type()==='error' && console.log('CONSOLE', m.text()));
for (const r of ['onboarding', '']) {
  await p.goto('http://localhost:4181/#/' + r); await p.waitForTimeout(1500);
  const m = p.locator('.nqm').first(); console.log(r, await m.count());
  await p.screenshot({ path: `swarm/shots/mq_${r || 'home'}.png` });
  if (await m.count()) { for (let i=0;i<4;i++){ await m.click(); await p.waitForTimeout(250); if(i==1) await p.screenshot({ path: `swarm/shots/mq_click_${r||'home'}.png` }); await p.waitForTimeout(700);}
    const d = await m.locator('.nqm-dot').boundingBox(); await p.mouse.move(d.x+d.width/2, d.y+d.height/2); await p.mouse.down(); await p.mouse.move(d.x+60, d.y+30, {steps:8}); await p.waitForTimeout(200); await p.screenshot({ path: `swarm/shots/mq_drag_${r||'home'}.png` }); await p.mouse.up(); await p.waitForTimeout(600); }
}
await b.close();
