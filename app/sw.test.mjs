// Offline/deploy-upgrade tests for public/sw.js. Builds into a temp dir (never app/dist) and runs the
// stamped worker in a vm with fake Cache Storage + network. Run: node sw.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'nuqta-sw-'));
const vite = join(here, 'node_modules', 'vite', 'bin', 'vite.js');
const build = n => { const out = join(tmp, n); execFileSync(process.execPath, [vite, 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: here, stdio: 'inherit' }); return out; };

const ORIGIN = 'https://nuqta.test';
const mime = f => f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream';
const walk = (d, p = '') => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name), p + e.name + '/') : [p + e.name]);

// Fake host serving a build dir; missing paths return index.html with 200 like an SPA rewrite when spa=true.
const server = (dir, { spa = false } = {}) => {
  const files = new Set(walk(dir));
  return { offline: false, async fetch(req) {
    if (this.offline) throw new TypeError('offline');
    const u = new URL(typeof req === 'string' ? req : req.url);
    let p = u.pathname.slice(1) || 'index.html';
    if (!files.has(p)) {
      if (!spa) return new Response('nope', { status: 404 });
      p = 'index.html';
    }
    return new Response(readFileSync(join(dir, p)), { status: 200, headers: { 'content-type': mime(p) } });
  } };
};

const key = r => { const u = new URL(typeof r === 'string' ? r : r.url, ORIGIN); return u.pathname; };
function makeWorker(dir, srv, storage) {
  const listeners = {};
  const caches = {
    async open(n) { const s = storage.get(n) || storage.set(n, new Map()).get(n); return {
      async put(r, res) { s.set(key(r), res); },
      async match(r) { const h = s.get(key(r)); return h && h.clone(); },
      async keys() { return [...s.keys()].map(p => new Request(ORIGIN + p)); },
    }; },
    async keys() { return [...storage.keys()]; },
    async delete(n) { return storage.delete(n); },
    async match(r) { for (const s of storage.values()) { const h = s.get(key(r)); if (h) return h.clone(); } },
  };
  const self = { location: new URL(ORIGIN + '/sw.js'), registration: {}, clients: { claim: async () => {}, matchAll: async () => self.windows ?? [] }, skipWaiting() { self.skipped = true; },
    addEventListener: (t, f) => (listeners[t] = f) };
  const ctx = vm.createContext({ self, location: self.location, caches, URL, Response, Request, Promise, setTimeout, clearTimeout, console,
    fetch: (r, o) => srv.fetch(r, o) });
  vm.runInContext(readFileSync(join(dir, 'sw.js'), 'utf8'), ctx);
  const fire = async (type, ev) => { let p; listeners[type]({ ...ev, waitUntil: x => (p = x), respondWith: x => (p = x) }); return p; };
  return {
    self, install: () => fire('install', {}), activate: () => fire('activate', {}), message: d => listeners.message({ data: d }),
    get: async (path, mode = 'same-origin') => fire('fetch', { request: { method: 'GET', url: ORIGIN + path, mode } }),
  };
}

const test = async (name, fn) => { try { await fn(); console.log('ok  ' + name); } catch (e) { console.error('FAIL ' + name + '\n', e); process.exitCode = 1; } };

try {
  const a = build('a');
  // Build B: same app, one hashed asset changes and gets a new name.
  const b = build('b');
  const aSw = readFileSync(join(a, 'sw.js'), 'utf8');
  assert.ok(!aSw.includes('__NUQTA_'), 'placeholders stamped');
  const assetA = readFileSync(join(a, 'app.html'), 'utf8').match(/assets\/[^"]+\.js/)[0];
  assert.ok(assetA);
  // Simulate a deploy: tweak the main app asset so build B gets a new hash and a renamed file.
  const renamed = assetA.replace(/-([\w-]{8})\.js$/, '-ZZZZZZZZ.js');
  writeFileSync(join(b, renamed), readFileSync(join(b, assetA)) + '\n//v2');
  writeFileSync(join(b, 'app.html'), readFileSync(join(b, 'app.html'), 'utf8').replace(assetA, renamed));
  rmSync(join(b, assetA));
  // Restamp B (hash depends on contents).
  const stamp = readFileSync(join(a, 'sw.js'), 'utf8');
  const bSw = stamp.replace(/const BUILD = '[^']+'/, "const BUILD = 'b2'").replace(/const PRECACHE = \[.*\];/, `const PRECACHE = ${JSON.stringify(walk(b).filter(f => f !== 'sw.js' && f !== 'core.wasm' && !f.startsWith('data/') && !f.startsWith('landing/') && !f.startsWith('assets/pack-') && !f.endsWith('.woff')))};`);
  writeFileSync(join(b, 'sw.js'), bSw);

  await test('precache installs and works fully offline', async () => {
    const st = new Map(), srv = server(a), sw = makeWorker(a, srv, st);
    await sw.install(); await sw.activate();
    srv.offline = true;
    for (const p of ['/', '/app.html', '/index.html', '/' + assetA, '/manifest.webmanifest']) {
      const res = await sw.get(p, p === '/' || p.endsWith('.html') ? 'navigate' : 'same-origin');
      assert.ok(res.ok, 'offline ' + p);
    }
  });

  await test('hashed asset never answered with SPA index.html', async () => {
    const st = new Map(), srv = server(a, { spa: true }), sw = makeWorker(a, srv, st);
    await sw.install(); await sw.activate();
    const res = await sw.get('/assets/gone-12345678.js');
    assert.equal(res.type, 'error');
    assert.ok([...st.values()].every(s => !s.has('/assets/gone-12345678.js')));
  });

  await test('html error page is not cached/served as navigation', async () => {
    const st = new Map(), srv = server(a), sw = makeWorker(a, srv, st);
    await sw.install(); await sw.activate();
    const orig = srv.fetch.bind(srv);
    srv.fetch = async r => new Response('<h1>502</h1>', { status: 502, headers: { 'content-type': 'text/html' } });
    const res = await sw.get('/app.html', 'navigate');
    assert.ok(res.ok, 'falls back to cached shell');
    assert.ok((await sw.get('/', 'navigate')).ok, 'the landing page falls back too');
    srv.fetch = orig;
  });

  await test('the app opens from the device without asking the network', async () => {
    const st = new Map(), srv = server(a), sw = makeWorker(a, srv, st);
    await sw.install(); await sw.activate();
    srv.fetch = async () => { throw new Error('the network was asked'); };
    assert.ok((await (await sw.get('/app.html', 'navigate')).text()).includes(assetA));
  });

  await test('an update downloads only what changed and takes over when the app is next opened', async () => {
    const st = new Map(), swA = makeWorker(a, server(a), st); await swA.install(); await swA.activate();
    const srvB = server(b), asked = [], fetchB = srvB.fetch.bind(srvB);
    srvB.fetch = r => { asked.push(new URL(r.url).pathname); return fetchB(r); };
    const swB = makeWorker(b, srvB, st); await swB.install();
    assert.deepEqual(asked.filter(p => p.startsWith('/assets/')), ['/' + renamed]);
    const messages = []; swA.self.registration.waiting = { postMessage: m => messages.push(m) };
    swA.self.windows = [{}];
    assert.ok((await (await swA.get('/app.html', 'navigate')).text()).includes(assetA), 'an open tab keeps its build');
    assert.deepEqual(messages, []);
    swA.self.windows = [];
    assert.ok((await (await swA.get('/app.html', 'navigate')).text()).includes('controllerchange'));
    assert.deepEqual(messages, ['SKIP_WAITING']);
  });

  await test('deploy: new build waits, then replaces old caches; shell and assets stay consistent', async () => {
    const st = new Map();
    const swA = makeWorker(a, server(a), st); await swA.install(); await swA.activate();
    const srvB = server(b);
    const swB = makeWorker(b, srvB, st); await swB.install();
    assert.equal(swB.self.skipped, undefined, 'no auto skipWaiting');
    // Old page still gets its own chunk until B activates.
    assert.ok((await swA.get('/' + assetA)).ok);
    await swB.activate();
    assert.ok([...st.keys()].every(k => !k.endsWith(readFileSync(join(a, 'sw.js'), 'utf8').match(/const BUILD = '([^']+)'/)[1])), 'old build cache removed');
    srvB.offline = true;
    const html = await (await swB.get('/app.html', 'navigate')).text();
    assert.ok(html.includes(renamed) && !html.includes(assetA));
    assert.ok((await swB.get('/' + renamed)).ok, 'new asset offline');
    // A tab still on build A asks for its removed chunk offline: gets a clean error, not HTML.
    const old = await swB.get('/' + assetA);
    assert.equal(old.type, 'error');
  });

  await test('deploy: opened courses follow the learner into the new build, unopened ones stay out', async () => {
    const [opened, unopened] = walk(a).filter(f => /^assets\/pack-.+\.js$/.test(f)); assert.ok(opened && unopened);
    // Course text changed in build B, so its file has a new name.
    const moved = opened.replace(/\.[\w-]+\.js$/, '.YYYYYYYY.js');
    writeFileSync(join(b, moved), readFileSync(join(b, opened)) + '\n//v2'); rmSync(join(b, opened));
    writeFileSync(join(b, 'sw.js'), readFileSync(join(b, 'sw.js'), 'utf8').replaceAll(opened, moved));
    const st = new Map(), swA = makeWorker(a, server(a), st); await swA.install(); await swA.activate();
    assert.ok((await swA.get('/' + opened)).ok); await new Promise(r => setTimeout(r, 10));
    const srvB = server(b), swB = makeWorker(b, srvB, st); await swB.install(); await swB.activate();
    srvB.offline = true;
    const res = await swB.get('/' + moved); assert.ok(res.ok, 'opened course offline after update'); assert.ok((await res.text()).endsWith('//v2'));
    assert.ok([...st.values()].every(c => !c.has('/' + unopened)), 'unopened course not downloaded');
  });

  await test('lazy data is cached on first use and served offline', async () => {
    const st = new Map(), srv = server(a), sw = makeWorker(a, srv, st);
    await sw.install(); await sw.activate();
    const data = walk(a).find(f => f.startsWith('data/') && f.endsWith('.json'));
    assert.ok((await sw.get('/' + data)).ok);
    await new Promise(r => setTimeout(r, 10));
    srv.offline = true;
    assert.ok((await sw.get('/' + data)).ok);
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

