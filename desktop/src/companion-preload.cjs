const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nuqtaCompanion', {
  onState: (cb) => ipcRenderer.on('nuqta-state', (_e, s) => cb(s)),
  onCelebrate: (cb) => ipcRenderer.on('nuqta-celebrate', () => cb()),
  open: () => ipcRenderer.send('nuqta-open'),
  ready: () => ipcRenderer.send('nuqta-companion-ready'),
  teach: (t) => ipcRenderer.send('nuqta-teach', String(t || '').slice(0, 8000)),
  go: (r) => ipcRenderer.send('nuqta-go', r),
});
