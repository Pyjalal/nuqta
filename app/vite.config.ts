import {unpack} from './search-index.mjs';
unpack();
import { defineConfig, runnerImport, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { nuqtaPacks } from './src/engine/packs-plugin.mjs';

const packChunk = /[\\/]src[\\/]content[\\/]packs[\\/][^\\/]+\.json$/;

// Stamps sw.js in the build output with a content-hash cache name and the list of files to precache.
// Each deploy gets its own cache, so HTML and its hashed assets always come from the same build.
// Pack chunks are left out of the precache: they are cached the first time a pack is opened.
export function nuqtaServiceWorker(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  const packFiles = new Set<string>();
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  return {
    name: 'nuqta-sw',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; root = c.root; },
    buildStart() { packFiles.clear(); },
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) if (chunk.type === 'chunk' && chunk.facadeModuleId && packChunk.test(chunk.facadeModuleId)) packFiles.add(chunk.fileName);
    },
    closeBundle: {
      order: 'post',
      handler() {
        const dir = resolve(root, outDir);
        const swPath = join(dir, 'sw.js');
        if (!existsSync(swPath)) return;
        const files = walk(dir).map(f => relative(dir, f).split('\\').join('/')).sort();
        const precache = files.filter(f => f !== 'sw.js' && !f.startsWith('data/') && !f.startsWith('landing/') && f !== 'core.wasm' && !packFiles.has(f) && !f.endsWith('.woff') && !f.endsWith('.map'));
        const hash = createHash('sha256');
        for (const f of precache) hash.update(f).update(readFileSync(join(dir, f)));
        const build = hash.digest('hex').slice(0, 12);
        const src = readFileSync(swPath, 'utf8')
          .replace('__NUQTA_BUILD__', build)
          .replace("'__NUQTA_PRECACHE__'", JSON.stringify(precache))
          .replace("'__NUQTA_PACKS__'", JSON.stringify([...packFiles].sort()));
        writeFileSync(swPath, src);
      },
    },
  };
}

// The app's own styles travel inside app.html: the first paint then needs one request, not two.
const inlineAppStyles: Plugin = {
  name: 'nuqta-inline-styles',
  transformIndexHtml: { order: 'post', handler(html, { bundle, path }) {
    if (!bundle || !path.endsWith('app.html')) return html;
    const files: string[] = [];
    html = html.replace(/\s*<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+)">/g, (_tag, file: string) => { files.push(file); return ''; });
    // The app's file goes last: its own faces for the space must win over the ones the shared font file brings.
    const own = files.find(file => file.startsWith('assets/app-'))!;
    const styles = [...files.filter(file => file !== own), own].map(file => {
      const asset = bundle[file];
      if (asset?.type !== 'asset') throw new Error(`Missing stylesheet ${file}.`);
      return String(asset.source).replaceAll('url(./', 'url(./assets/');
    });
    delete bundle[own]; // the landing page still uses the shared one
    // A link made disabled is never fetched (one written in the HTML is). It tells Vite's chunk loader that the styles are here already.
    return html.replace('</head>', () => `<style>${styles.join('')}</style>
<script>for(const file of ${JSON.stringify(files)})document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'./'+file,disabled:true}))</script>
</head>`);
  } },
};

// Draws the frame of the app into app.html, from the same components the app uses.
const noStyles: Plugin = { name: 'no-styles', enforce: 'pre', resolveId: id => id.endsWith('.css') ? '\0no-styles' : undefined, load: id => id === '\0no-styles' ? '' : undefined };
const appShell: Plugin = {
  name: 'nuqta-shell',
  apply: 'build',
  transformIndexHtml: async (html, { path }) => {
    if (!path.endsWith('app.html')) return html;
    // The router and the store look at the browser when they load.
    Object.assign(globalThis, { window: new EventTarget(), location: { hash: '' }, localStorage: { getItem: () => null }, matchMedia: () => new EventTarget() });
    const { module } = await runnerImport<{ default: string }>('./src/shell.tsx', { configFile: false, root: import.meta.dirname, plugins: [preact(), nuqtaPacks(), noStyles] });
    return html.replace('<div id="app"></div>', `<div id="app">${module.default}</div>`);
  },
};

export default defineConfig({
  base: './',
  plugins: [preact(), nuqtaPacks(), appShell, inlineAppStyles, {
    // All supported browsers and the Electron shell can decode WOFF2.
    // Strip only the duplicate fallback URL, retaining Fontsource's unicode ranges.
    name: 'nuqta-woff2',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/@fontsource/') || !id.endsWith('.css')) return;
      return code.replace(/(format\('woff2'\)),\s*url\([^)]+\.woff\) format\('woff'\)/g, '$1');
    },
  }, nuqtaServiceWorker()],
  build: { modulePreload: { polyfill: false }, rollupOptions: { input: ['index.html', 'app.html'], treeshake: {
    // These folders only define things, so a drawing that Today does not use stays in the chunk of the screen that does.
    moduleSideEffects: [{ test: /[\\/]src[\\/](art|ui|content)[\\/][^?]+\.tsx?$/, sideEffects: false }],
  }, output: {
    // Pack chunks carry a stable prefix so the service worker can carry opened packs across deploys.
    chunkFileNames: chunk => chunk.facadeModuleId && packChunk.test(chunk.facadeModuleId) ? 'assets/pack-[name].[hash].js' : 'assets/[name]-[hash].js',
  } }, target: 'es2022', cssMinify: true, assetsInlineLimit: 0 },
  server: { port: 5173 },
});

