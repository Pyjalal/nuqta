const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nuqtaShell', {
  publish: (state) => ipcRenderer.send('nuqta-publish', state),
  celebrate: () => ipcRenderer.send('nuqta-celebrate'),
});
