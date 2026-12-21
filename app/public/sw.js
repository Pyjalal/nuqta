// Nuqta service worker. The build id and precache list below are stamped at build time (vite.config.ts).
// Every deploy owns one cache, so HTML and the hashed assets it references are never mixed across builds.
const BUILD = '__NUQTA_BUILD__';
const PRECACHE = '__NUQTA_PRECACHE__';
const PREFIX = 'nuqta-';
const CACHE = PREFIX + BUILD;
const RUNTIME = PREFIX + 'runtime'; // unhashed data (lessons, rag, quran) shared across builds
const BASE = new URL('./', self.location.href).pathname;
const SHELL = ['index.html', 'app.html'];

const files = Array.isArray(PRECACHE) ? PRECACHE : ['./', 'index.html', 'app.html', 'manifest.webmanifest', 'core.wasm'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache:'reload' bypasses the HTTP cache so a half-stale CDN copy cannot poison the new build.
    await Promise.all(files.map(async f => {
      const res = await fetch(new Request(new URL(f, self.location.href), { cache: 'reload' }));
      if (!res.ok) throw new Error('precache failed: ' + f);
      await cache.put(f === './' ? BASE : new URL(f, self.location.href).pathname, res);
    }));
  })());
  // No automatic skipWaiting: open tabs keep the build they loaded. Pages ask for it via postMessage.
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [CACHE, RUNTIME];
    // Old build caches go once the new worker controls pages; chunks still missing fall back to network.
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isHashed = path => path.startsWith(BASE + 'assets/');
const fromBuild = async path => (await caches.open(CACHE)).match(path);
const shellFor = url => (url.pathname.endsWith('/app.html') ? 'app.html' : 'index.html');

async function navigate(req) {
  const url = new URL(req.url);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 4000)),
    ]);
    // Only trust real HTML; a CDN error page or redirect must not replace the cached shell.
    if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) return res;
  } catch { /* offline or slow: use the build we have */ }
  return (await fromBuild(url.pathname)) || (await fromBuild(BASE + shellFor(url))) || (await fromBuild(BASE)) || Response.error();
}

async function asset(req, url) {
  // Hashed filenames are immutable: the cache for this build is authoritative.
  const hit = await fromBuild(url.pathname);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    const type = res.headers.get('content-type') || '';
    // Some hosts answer a missing chunk with index.html (200). Never cache or hand that to a script.
    if (res.ok && !type.includes('text/html')) {
      (await caches.open(CACHE)).put(url.pathname, res.clone());
      return res;
    }
  } catch { /* fall through */ }
  // A page from an older build may still request its own chunk: look in any remaining cache.
  return (await caches.match(url.pathname)) || Response.error();
}

async function runtime(req, url) {
  const cache = await caches.open(RUNTIME);
  const hit = (await cache.match(req)) || (await fromBuild(url.pathname));
  const refresh = fetch(req).then(res => {
    if (res.status === 200 && !(res.headers.get('content-type') || '').includes('text/html')) cache.put(req, res.clone());
    return res;
  });
  if (hit) { refresh.catch(() => {}); return hit; }
  try {
    const res = await refresh;
    if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) return Response.error();
    return res;
  } catch { return Response.error(); }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname === BASE + 'sw.js') return;
  if (req.mode === 'navigate') e.respondWith(navigate(req));
  else if (isHashed(url.pathname)) e.respondWith(asset(req, url));
  else e.respondWith(runtime(req, url));
});


