// Nuqta service worker. The build id and precache list below are stamped at build time (vite.config.ts).
// Every deploy owns one cache, so HTML and the hashed assets it references are never mixed across builds.
const BUILD = '__NUQTA_BUILD__';
const PRECACHE = '__NUQTA_PRECACHE__';
// Learning-pack chunks of this build. They are not precached: each is cached when it is first opened,
// and opened packs are carried into the next build's cache on activate.
const PACKS = '__NUQTA_PACKS__';
const PREFIX = 'nuqta-';
const CACHE = PREFIX + BUILD;
const RUNTIME = PREFIX + 'runtime'; // unhashed data (lessons, rag, quran) shared across builds
const BASE = new URL('./', self.location.href).pathname;
const SHELL = ['index.html', 'app.html'];

const files = Array.isArray(PRECACHE) ? PRECACHE : ['./', 'index.html', 'app.html', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(files.map(async f => {
      const path = new URL(f, self.location.href).pathname;
      // A hashed file that the last build already saved is the same file: only what changed is downloaded.
      const saved = isHashed(path) && await caches.match(path);
      // cache:'reload' bypasses the HTTP cache so a half-stale CDN copy cannot poison the new build.
      const res = saved || await fetch(new Request(new URL(f, self.location.href), { cache: 'reload' }));
      if (!res.ok) throw new Error('precache failed: ' + f);
      await cache.put(path, res);
    }));
    // Done here, in the background, so that activating the build has little left to fetch.
    await carryOpenedPacks((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE && k !== RUNTIME));
  })());
  // No automatic skipWaiting: open tabs keep the build they loaded. Pages ask for it via postMessage.
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

// Pack chunks are named assets/pack-<file>.<hash>.js, so the same pack is recognisable across builds.
const packStem = path => (/\/assets\/pack-(.+)\.[\w-]+\.js$/.exec(path) || [])[1];

async function carryOpenedPacks(oldKeys) {
  if (!Array.isArray(PACKS) || !PACKS.length) return;
  const current = new Map(PACKS.map(f => { const path = new URL(f, self.location.href).pathname; return [packStem(path), path]; }));
  const cache = await caches.open(CACHE);
  const done = new Set();
  for (const key of oldKeys) {
    const old = await caches.open(key);
    for (const req of await old.keys()) {
      const path = new URL(req.url).pathname, stem = packStem(path), target = stem && current.get(stem);
      if (!target || done.has(target) || (await cache.match(target))) continue;
      done.add(target);
      try {
        if (target === path) { const hit = await old.match(req); if (hit) await cache.put(target, hit); continue; }
        // The pack changed in this build: fetch its new chunk now, while the device is online.
        const res = await fetch(new Request(new URL(target, self.location.href), { cache: 'reload' }));
        if (res.ok && !(res.headers.get('content-type') || '').includes('text/html')) await cache.put(target, res);
      } catch { /* offline: the pack is fetched again when it is next opened */ }
    }
  }
}

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [CACHE, RUNTIME];
    const old = (await caches.keys()).filter(k => k.startsWith(PREFIX) && !keep.includes(k));
    await carryOpenedPacks(old);
    // Old build caches go once the new worker controls pages; chunks still missing fall back to network.
    for (const k of old) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isHashed = path => path.startsWith(BASE + 'assets/');
const fromBuild = async path => (await caches.open(CACHE)).match(path);
const shellFor = url => (url.pathname.endsWith('/app.html') ? 'app.html' : 'index.html');

// Shown for the moment it takes a downloaded update to replace the build that was open last time.
const SWITCHING = `<!doctype html><title>Nuqta</title><meta name="viewport" content="width=device-width"><style>html{background:#F6EFE0}</style>
<script>try{if(localStorage.getItem('nuqta:theme')==='"dark"')document.documentElement.style.background='#07182b'}catch{}
navigator.serviceWorker.oncontrollerchange=()=>location.reload();setTimeout(()=>location.reload(),4000)</script>`;

async function navigate(req) {
  const url = new URL(req.url);
  // The app opens from this device at once, on any connection. The browser looks for a new build by itself,
  // which is then installed in the background and takes over the next time the app is opened afresh.
  const app = url.pathname === BASE + 'app.html' && await fromBuild(url.pathname);
  if (app) {
    const { waiting } = self.registration;
    if (!waiting || (await self.clients.matchAll({ type: 'window' })).length) return app;
    waiting.postMessage('SKIP_WAITING');
    return new Response(SWITCHING, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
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


