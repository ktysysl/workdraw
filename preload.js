const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cbs', {
  saveAs: (o) => ipcRenderer.invoke('save-as', o),
  saveProject: (o) => ipcRenderer.invoke('save-project', o),
  fileLoaded: (p) => ipcRenderer.send('file-loaded', p),
  openProject: () => ipcRenderer.invoke('open-project'),
  setState: (s) => ipcRenderer.send('set-state', s),
  ready: () => ipcRenderer.send('ready'),
  onOpenFile: (cb) => ipcRenderer.on('open-file', (_e, d) => cb(d)),
  onMenu: (cb) => ipcRenderer.on('menu', (_e, c) => cb(c)),
  listPrinters: () => ipcRenderer.invoke('list-printers'),
  printPages: (o) => ipcRenderer.invoke('print-pages', o),
  openPath: (p) => ipcRenderer.invoke('open-path', p),
  showInFolder: (p) => ipcRenderer.invoke('show-in-folder', p),
  copyImage: (d) => ipcRenderer.invoke('copy-image', d),
});
