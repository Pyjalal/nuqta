import {unpack} from './search-index.mjs';
unpack();
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Stamps sw.js in the build output with a content-hash cache name and the list of files to precache.
// Each deploy gets its own cache, so HTML and its hashed assets always come from the same build.
export function nuqtaServiceWorker(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  return {
    name: 'nuqta-sw',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; root = c.root; },
    closeBundle: {
      order: 'post',
      handler() {
        const dir = resolve(root, outDir);
        const swPath = join(dir, 'sw.js');
        if (!existsSync(swPath)) return;
        const files = walk(dir).map(f => relative(dir, f).split('\\').join('/')).sort();
        const precache = files.filter(f => f !== 'sw.js' && !f.startsWith('data/') && !f.endsWith('.woff') && !f.endsWith('.map'));
        const hash = createHash('sha256');
        for (const f of precache) hash.update(f).update(readFileSync(join(dir, f)));
        const build = hash.digest('hex').slice(0, 12);
        const src = readFileSync(swPath, 'utf8')
          .replace('__NUQTA_BUILD__', build)
          .replace("'__NUQTA_PRECACHE__'", JSON.stringify(precache));
        writeFileSync(swPath, src);
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), {
    // All supported browsers and the Electron shell can decode WOFF2.
    // Strip only the duplicate fallback URL, retaining Fontsource's unicode ranges.
    name: 'nuqta-woff2',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/@fontsource/') || !id.endsWith('.css')) return;
      return code.replace(/(format\('woff2'\)),\s*url\([^)]+\.woff\) format\('woff'\)/g, '$1');
    },
  }, nuqtaServiceWorker()],
  build: { rollupOptions: { input: ['index.html', 'app.html'] }, target: 'es2022', cssMinify: true, assetsInlineLimit: 0 },
  server: { port: 5173 },
});

