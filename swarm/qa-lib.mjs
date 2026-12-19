import { createRequire } from 'module';
const require = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/');
export const { chromium } = require('playwright');
export const BASE = 'http://localhost:4191/';
export async function mk({ onboarded = true, geo = true } = {}) {
  const browser = await chromium.launch({executablePath:'C:/Users/Shahjalal/AppData/Local/ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe'});
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 3.139, longitude: 101.6869 }, permissions: geo ? ['geolocation'] : [], timezoneId: 'Asia/Kuala_Lumpur', locale: 'en-US' });
  if (onboarded) await ctx.addInitScript(() => { if (!localStorage.getItem('nuqta:onboarded')) { localStorage.setItem('nuqta:onboarded', 'true'); localStorage.setItem('nuqta:location', JSON.stringify({ lat: 3.139, lon: 101.6869, name: 'Kuala Lumpur' })); } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  return { browser, ctx, page, errs };
}
export const txt = p => p.evaluate(() => document.body.innerText);
