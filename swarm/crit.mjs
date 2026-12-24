// usage: node swarm/crit.mjs <width> <height> <theme> route[@scrollY] ...
import { createRequire } from 'module';
const require = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/');
const { chromium } = require('playwright');
const [w, h, theme, ...routes] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: 'C:/Users/Shahjalal/AppData/Local/ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe' });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, geolocation: { latitude: 3.139, longitude: 101.6869 }, permissions: ['geolocation'], timezoneId: 'Asia/Kuala_Lumpur' });
await ctx.addInitScript((t) => { localStorage.setItem('nuqta:onboarded', 'true'); localStorage.setItem('nuqta:theme', JSON.stringify(t)); if (!localStorage.getItem('nuqta:location')) localStorage.setItem('nuqta:location', JSON.stringify({ lat: 3.139, lon: 101.6869, name: 'Kuala Lumpur' })); }, theme);
const page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
for (const r of routes) {
  const [route, y] = r.split('@');
  await page.goto('http://localhost:4181/app.html#/' + (route === 'home' ? '' : route)); await page.waitForTimeout(1200);
  if (y) { await page.evaluate(v => window.scrollTo(0, +v), y); await page.waitForTimeout(400); }
  const name = route.replace(/\//g, '_') + (y ? '_' + y : '') + '_' + w + (theme === 'dark' ? 'd' : '');
  await page.screenshot({ path: `swarm/shots/crit/${name}.png` });
  console.log(name, await page.evaluate(() => document.documentElement.scrollWidth + 'x' + document.documentElement.scrollHeight));
}
await browser.close();
