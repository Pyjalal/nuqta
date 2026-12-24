// Renders the web, desktop and Android launcher icons from app/public/icons/icon.svg.
// Run from project root: node android/render-icons.mjs
// The Android splash and adaptive icon draw res/drawable/mark.xml: keep its paths the same as icon.svg.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const icons = path.join(root, 'app/public/icons');
const res = path.join(root, 'android/android/app/src/main/res');
const require = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/');
const { chromium } = require('playwright');
const source = await readFile(path.join(icons, 'icon.svg'), 'utf8');
const artwork = source.slice(source.indexOf('  <g'), source.lastIndexOf('</svg>'));

// Essential artwork fits inside radius 192, within the 204.8px PWA safe circle.
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><title>Nuqta</title><rect width="512" height="512" fill="#12365B"/><g transform="translate(38 38) scale(${436 / 512})">${artwork}</g></svg>`;
await writeFile(path.join(icons, 'icon-maskable.svg'), maskable + '\n');
const manifestPath = path.join(root, 'app/public/manifest.webmanifest');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
Object.assign(manifest, { name: 'Nuqta', short_name: 'Nuqta', theme_color: '#12365B', background_color: '#F6EFE0', display: 'standalone', icons: [
  { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
  ...[192,512].map(size => ({src:`/icons/icon-${size}.png`,sizes:`${size}x${size}`,type:'image/png',purpose:'any'})),
  { src: '/icons/icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
  ...[192,512].map(size => ({src:`/icons/icon-maskable-${size}.png`,sizes:`${size}x${size}`,type:'image/png',purpose:'maskable'})),
] });
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
const browser = await chromium.launch({ executablePath: 'C:/Users/Shahjalal/AppData/Local/ms-playwright/chromium_headless_shell-1187/chrome-win/headless_shell.exe', headless: true });
let count = 0;
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  async function render(file, width, height, markup) {
    await mkdir(path.dirname(file), { recursive: true });
    await page.setViewportSize({ width, height });
    await page.setContent(`<html><head><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}svg{display:block;width:100%;height:100%}</style></head><body>${markup}</body></html>`);
    await page.screenshot({ path: file, omitBackground: true });
    const png = await readFile(file);
    if (png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) throw new Error(`Invalid PNG dimensions: ${file}`);
    count++;
  }
  for (const size of [192, 512]) {
    await render(path.join(icons, `icon-${size}.png`), size, size, source);
    await render(path.join(icons, `icon-maskable-${size}.png`), size, size, maskable);
  }
  await render(path.join(root, 'desktop/assets/icon.png'), 512, 512, source);
  for (const [density, size] of [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]]) {
    const dir = path.join(res, `mipmap-${density}`);
    await render(path.join(dir, 'ic_launcher.png'), size, size, source);
    await render(path.join(dir, 'ic_launcher_round.png'), size, size, source.replace('role="img"', 'style="border-radius:50%" role="img"'));
  }
  await writeFile(path.join(res, 'values/ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#12365B</color></resources>\n');
  console.log(`Rendered and dimension-checked ${count} PNGs; web manifest ready.`);
} finally {
  await browser.close();
}
