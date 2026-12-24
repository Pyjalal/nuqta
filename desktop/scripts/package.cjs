const { gzipSync } = require('node:zlib');
const fs = require('node:fs');
const path = require('node:path');
// node scripts/package.cjs [output folder, default dist]
const root = path.join(__dirname, '..');
const outDir = path.resolve(process.argv[2] || path.join(root, 'dist'));
const dist = path.join(root, '..', 'app', 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('app/dist missing: run `npm run build` in app/ first'); process.exit(1); }
const web = path.join(root, 'web');
fs.rmSync(web, { recursive: true, force: true });
// Electron serves JSON over loopback. Store only its compressed representation.
// landing/ holds pictures of the public front page, which the desktop app never opens.
fs.cpSync(dist, web, { recursive: true, filter(file, target) {
  if (path.relative(dist, file) === 'landing') return false;
  if (!file.endsWith('.json')) return true;
  fs.writeFileSync(target+'.gz', gzipSync(fs.readFileSync(file)));
  return false;
} });
(async () => {
  const m = await import('@electron/packager');
  const packager = m.packager || m.default;
  const icon = path.join(root, 'assets', 'icon.ico');
  const out = await packager({ dir: root, name: 'Nuqta', platform: process.platform, arch: 'x64', out: outDir, overwrite: true,
    ignore: [/^\/(assets|dist|node_modules|package-lock\.json|README\.md|scripts|web)(\/|$)/], extraResource: [web], ...(fs.existsSync(icon) ? { icon } : {}) });
  // The Direct3D shader compiler (26 MB) serves only WebGPU, which Nuqta does not use. Every locale stays:
  // Chromium formats dates and money in the learner's language only when that language's file is present.
  for (const folder of out) fs.rmSync(path.join(folder, 'dxcompiler.dll'), { force: true });
  console.log('packaged', out);
})().catch(e => { console.error(e); process.exit(1); });
