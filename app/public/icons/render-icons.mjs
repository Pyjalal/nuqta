// Run from project root: node app/public/icons/render-icons.mjs
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const icons = path.join(root, 'app/public/icons');
const res = path.join(root, 'android/android/app/src/main/res');
const require = createRequire('C:/Users/Shahjalal/AppData/Roaming/npm/node_modules/');
const { chromium } = require('playwright');
const source = await readFile(path.join(icons, 'icon.svg'), 'utf8');
const artwork = source.slice(source.indexOf('  <g'), source.lastIndexOf('</svg>'));
const svg = (width, height, size, background = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>Nuqta</title>${background ? `<rect width="${width}" height="${height}" fill="#12365B"/>` : ''}<g transform="translate(${(width-size)/2} ${(height-size)/2}) scale(${size/512})">${artwork}</g></svg>`;

// Essential artwork fits inside radius 192, within the 204.8px PWA safe circle.
const maskable = svg(512, 512, 436);
await writeFile(path.join(icons, 'icon-maskable.svg'), maskable + '\n');
await writeFile(path.join(icons, 'maskable.svg'), maskable + '\n');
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
  for (const [density, size, foreground] of [['mdpi',48,108],['hdpi',72,162],['xhdpi',96,216],['xxhdpi',144,324],['xxxhdpi',192,432]]) {
    const dir = path.join(res, `mipmap-${density}`);
    await render(path.join(dir, 'ic_launcher.png'), size, size, source);
    await render(path.join(dir, 'ic_launcher_round.png'), size, size, source.replace('role="img"', 'style="border-radius:50%" role="img"'));
    // Adaptive art at 60% scale fits Android's 66dp safe circle.
    await render(path.join(dir, 'ic_launcher_foreground.png'), foreground, foreground, svg(512, 512, 307.2, false));
  }
  for (const entry of await readdir(res, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('drawable')) continue;
    const file = path.join(res, entry.name, 'splash.png');
    let png;
    try { png = await readFile(file); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
    const density = entry.name.match(/(?:^|-)(mdpi|hdpi|xhdpi|xxhdpi|xxxhdpi)(?:-|$)/)?.[1] || 'mdpi';
    const factor = { mdpi:1, hdpi:1.5, xhdpi:2, xxhdpi:3, xxxhdpi:4 }[density];
    await render(file, width, height, svg(width, height, Math.min(128 * factor, Math.min(width, height) * .5)));
  }
  await writeFile(path.join(res, 'values/ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#12365B</color></resources>\n');
  await writeFile(path.join(res, 'drawable/ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><solid android:color="#12365B"/></shape>\n');
  await writeFile(path.join(res, 'drawable-v24/ic_launcher_foreground.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<bitmap xmlns:android="http://schemas.android.com/apk/res/android" android:src="@mipmap/ic_launcher_foreground" android:gravity="center"/>\n');
  console.log(`Rendered and dimension-checked ${count} PNGs; web manifest and Android adaptive layers ready.`);
} finally {
  await browser.close();
}
