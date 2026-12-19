const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const dist = path.join(root, '..', 'app', 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('app/dist missing: run `npm run build` in app/ first'); process.exit(1); }
const web = path.join(root, 'web');
fs.rmSync(web, { recursive: true, force: true });
fs.cpSync(dist, web, { recursive: true });
(async () => {
  const m = await import('@electron/packager');
  const packager = m.packager || m.default;
  const icon = path.join(root, 'assets', 'icon.ico');
  const out = await packager({ dir: root, name: 'Nuqta', platform: process.platform, arch: 'x64', out: path.join(root, 'dist'), overwrite: true,
    ignore: [/^\/(dist|scripts|web)(\/|$)/], extraResource: [web], ...(fs.existsSync(icon) ? { icon } : {}) });
  console.log('packaged', out);
})().catch(e => { console.error(e); process.exit(1); });
