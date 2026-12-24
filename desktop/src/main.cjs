// Nuqta desktop shell. Derived from the author's MIT project Open Pointer (see ../LICENSE-NOTE.md).
const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, shell, globalShortcut, clipboard } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const prayer = require('./prayer.cjs');

if (!app.requestSingleInstanceLock()) app.exit(0);

let win, companion, tray, published = null, quitting = false;

function webIndex() {
  const packed = path.join(process.resourcesPath || '', 'web', 'app.html');
  const dev = path.join(__dirname, '..', '..', 'app', 'dist', 'app.html');
  const local = path.join(__dirname, '..', 'web', 'app.html');
  const order = app.isPackaged ? [packed, local, dev] : [dev, local, packed];
  return order.find((p) => fs.existsSync(p)) || dev;
}

// The web app fetches its data files, so it is served from a loopback-only static server
// (file:// pages cannot fetch). A fixed port keeps the same origin, so saved progress persists.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
function serveWeb() {
  const rootDir = path.dirname(webIndex());
  const server = require('node:http').createServer((req, res) => {
    let rel; try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { rel = '/'; }
    let file = path.normalize(path.join(rootDir, rel));
    if (!file.startsWith(rootDir)) { res.writeHead(403); return res.end(); }
    if (rel.endsWith('/')) file = path.join(file, 'index.html');
    const gz = file.endsWith('.json') && fs.existsSync(file+'.gz');
    fs.readFile(gz ? file+'.gz' : file, (err, buf) => {
      if (err) { res.writeHead(404); return res.end(); }
      if (gz) res.setHeader('Content-Encoding', 'gzip');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(buf);
    });
  });
  return new Promise((resolve, reject) => {
    const listen = (port) => server.listen(port, '127.0.0.1', () => resolve('http://127.0.0.1:' + server.address().port + '/'));
    server.once('error', (e) => { if (e.code === 'EADDRINUSE') { server.once('error', reject); listen(0); } else reject(e); });
    listen(47821);
  });
}

function createMain() {
  win = new BrowserWindow({
    width: 1100, height: 760, minWidth: 360, backgroundColor: '#0E1A24', show: false, title: 'Nuqta',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.setMenuBarVisibility(false);
  serveWeb().then((url) => win.loadURL(url + 'app.html')).catch(() => win.loadFile(webIndex()));
  win.once('ready-to-show', () => { win.show(); console.log('[nuqta] main window ready'); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });
}

function createCompanion() {
  companion = new BrowserWindow({
    width: 340, height: 104, frame: false, alwaysOnTop: true, resizable: false, skipTaskbar: true,
    transparent: false, show: false, backgroundColor: '#0E1A24', title: 'Nuqta companion',
    webPreferences: { preload: path.join(__dirname, 'companion-preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  companion.setAlwaysOnTop(true, 'floating');
  companion.loadFile(path.join(__dirname, 'companion.html'));
  companion.once('ready-to-show', () => { companion.showInactive(); console.log('[nuqta] companion ready'); });
}

async function readStorage() {
  if (!win || win.isDestroyed()) return null;
  try {
    return await win.webContents.executeJavaScript(
      `(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('nuqta:'))o[k]=localStorage.getItem(k)}return o})()`);
  } catch { return null; }
}
const jparse = (s) => { try { return JSON.parse(s); } catch { return s; } };

function streakFrom(o) {
  for (const k of ['nuqta:streak', 'nuqta:streak:count']) {
    if (o[k] == null) continue;
    const v = jparse(o[k]);
    if (typeof v === 'number') return v;
    if (v && typeof v === 'object') return v.count ?? v.current ?? v.days ?? 0;
    if (!Number.isNaN(Number(v))) return Number(v);
  }
  return 0;
}

async function refresh() {
  let state = { prayer: null, streak: 0, needLocation: true };
  const o = await readStorage();
  if (o) {
    state.streak = streakFrom(o);
    const loc = o['nuqta:location'] != null ? jparse(o['nuqta:location']) : null;
    const lat = loc && (loc.lat ?? loc.latitude), lon = loc && (loc.lon ?? loc.lng ?? loc.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      state.needLocation = false;
      state.prayer = prayer.next(lat, lon);
    }
  }
  if (published) state = { ...state, ...published, needLocation: state.needLocation && !(published.prayer) };
  if (companion && !companion.isDestroyed()) companion.webContents.send('nuqta-state', state);
}

function showMain() { if (win) { win.show(); win.focus(); } }
function go(route) {
  if (!win || win.isDestroyed()) return;
  showMain();
  const js = '(()=>{location.hash=' + JSON.stringify('#' + route) + '})()';
  const run = () => win.webContents.executeJavaScript(js).catch(() => {});
  win.webContents.isLoading() ? win.webContents.once('did-finish-load', run) : run();
}
// Teach me this: the text the user selected/copied (or typed in the companion) becomes a deck draft.
function teach(typed) {
  let text = typeof typed === 'string' ? typed : '';
  if (!text.trim()) text = clipboard.readText() || '';
  text = text.trim().slice(0, 8000);
  if (!win || win.isDestroyed()) return;
  showMain();
  const js = '(()=>{try{localStorage.setItem(\'nuqta:create:draft\',' + JSON.stringify(text) + ')}catch(e){}location.hash=\'#/create\';window.dispatchEvent(new HashChangeEvent(\'hashchange\'))})()';
  const run = () => win.webContents.executeJavaScript(js).catch(() => {});
  win.webContents.isLoading() ? win.webContents.once('did-finish-load', run) : run();
}
function toggleCompanion() { if (!companion) return; companion.isVisible() ? companion.hide() : companion.showInactive(); }

function createTray() {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMklEQVR4nGP4z8DwnxLMMGoAQ0NDA8P///8pwYyjBlBuwKgBo2HAgBgGDMdwoMQAyjEAAH4yL8Gm5mKWAAAAAElFTkSuQmCC', 'base64');
  tray = new Tray(nativeImage.createFromBuffer(png));
  tray.setToolTip('Nuqta');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Nuqta', click: showMain },
    { label: 'Today', click: () => go('/') },
    { label: 'House of Wisdom', click: () => go('/wisdom') },
    { label: 'Circuit Workshop', click: () => go('/circuit') },
    { label: 'Teach me this (Ctrl+Alt+N)', click: () => teach() },
    { label: 'Show/Hide companion', click: toggleCompanion },
    { type: 'separator' },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } },
  ]));
  tray.on('click', showMain);
}

ipcMain.on('nuqta-publish', (e, s) => {
  if (!win || e.sender !== win.webContents || !s || typeof s !== 'object') return;
  const p = s.prayer && typeof s.prayer.name === 'string' && Number.isFinite(s.prayer.at) ? { name: s.prayer.name.slice(0, 20), at: s.prayer.at } : null;
  published = { prayer: p, streak: Number.isFinite(s.streak) ? s.streak : 0 };
  refresh();
});
ipcMain.on('nuqta-celebrate', (e) => {
  if (!win || e.sender !== win.webContents || !companion || companion.isDestroyed()) return;
  companion.webContents.send('nuqta-celebrate'); setTimeout(refresh, 800); // the app saves the new streak just after this
});
ipcMain.on('nuqta-open', showMain);
ipcMain.on('nuqta-teach', (e, t) => { if (companion && e.sender === companion.webContents) teach(t); });
ipcMain.on('nuqta-go', (e, r) => { if (companion && e.sender === companion.webContents && ['/', '/wisdom', '/circuit', '/create'].includes(r)) go(r); });
ipcMain.on('nuqta-companion-ready', refresh);
app.on('second-instance', showMain);
app.on('before-quit', () => { quitting = true; });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => {});

app.whenReady().then(() => {
  createMain(); createCompanion(); createTray();
  globalShortcut.register('CommandOrControl+Alt+N', () => teach());
  globalShortcut.register('CommandOrControl+Alt+H', toggleCompanion);
  setInterval(refresh, 30000);
  win.webContents.on('did-finish-load', refresh);
});
