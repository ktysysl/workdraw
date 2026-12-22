// WorkDraw — masaüstü kabuğu (eski adı: Çak Bi Sistım)
const { app, BrowserWindow, ipcMain, dialog, Menu, shell, clipboard, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_NAME = 'WorkDraw';
// Ad değişse de otomatik kayıt, son açılanlar ve görseller aynı klasörde kalsın
try { app.setPath('userData', path.join(app.getPath('appData'), 'Çak Bi Sistım')); } catch (_) {}
let win = null;
let pendingFile = null;
let rendererReady = false;
let state = { dirty: false, filePath: null, title: '' };
let forceClose = false;
let closeAfterSave = false;
// birden çok proje sekmesi: kapatırken herhangi biri kaydedilmemişse sor
const anyDirty = () => (state.any !== undefined ? !!state.any : !!state.dirty);

// ---------- dil (Türkçe / English) ----------
// Arayüz dili sayfadan bildirilir (host.setState({lang})); ilk açılışta sistem diline bakılır.
const LANG_FILE = () => path.join(app.getPath('userData'), 'lang.txt');
function readLang() {
  try { const l = fs.readFileSync(LANG_FILE(), 'utf8').trim(); if (l === 'tr' || l === 'en') return l; } catch (_) {}
  try { return String(app.getLocale() || '').toLowerCase().startsWith('tr') ? 'tr' : 'en'; } catch (_) { return 'en'; }
}
let lang = 'en';
const STR = {
  tr: {
    untitled: 'Adsız proje', save: 'Kaydet', dontSave: 'Kaydetme', cancel: 'Vazgeç',
    askSave: 'Değişiklikler kaydedilsin mi?',
    askSaveDetail: 'Kaydetmezsen son değişikliklerin bir sonraki açılışta yine de geri yüklenir, ama .wdf dosyana yazılmaz.',
    openFail: 'Dosya açılamadı:\n', saveFail: 'Kaydedilemedi:\n', saveProject: 'Projeyi kaydet', openProject: 'Proje aç', export: 'Dışa aktar',
    projFilter: 'WorkDraw projesi', notFound: 'Dosya bulunamadı',
    ext: { png: 'PNG görsel', jpg: 'JPG görsel', pdf: 'PDF belge', svg: 'SVG vektör', json: 'JSON', wdf: 'WorkDraw projesi', cbs: 'WorkDraw projesi (eski)', vsdx: 'Visio çizimi', vssx: 'Visio şablonu' },
  },
  en: {
    untitled: 'Untitled project', save: 'Save', dontSave: "Don't save", cancel: 'Cancel',
    askSave: 'Save your changes?',
    askSaveDetail: "If you don't save, your latest changes will still be restored the next time you open the app, but they won't be written to your .wdf file.",
    openFail: 'Could not open the file:\n', saveFail: 'Could not save:\n', saveProject: 'Save project', openProject: 'Open project', export: 'Export',
    projFilter: 'WorkDraw project', notFound: 'File not found',
    ext: { png: 'PNG image', jpg: 'JPG image', pdf: 'PDF document', svg: 'SVG vector', json: 'JSON', wdf: 'WorkDraw project', cbs: 'WorkDraw project (legacy)', vsdx: 'Visio drawing', vssx: 'Visio stencil' },
  },
};
const L = () => STR[lang] || STR.en;

const fileFromArgs = (argv) => argv.slice(1).find((a) => /\.(wdf|cbs|json)$/i.test(a) && fs.existsSync(a));

// Dosyaların bilinen son değişiklik zamanı: otomatik kayıt, başka yerde değişmiş dosyanın üzerine yazmaz
const MT_FILE = () => path.join(app.getPath('userData'), 'file-times.json');
let mtimes = null;
function mtGet() { if (!mtimes) { try { mtimes = JSON.parse(fs.readFileSync(MT_FILE(), 'utf8')) || {}; } catch (_) { mtimes = {}; } } return mtimes; }
function mtSet(p, t) {
  try {
    const m = mtGet(); delete m[p]; m[p] = t || fs.statSync(p).mtimeMs;
    const k = Object.keys(m); for (const x of k.slice(0, Math.max(0, k.length - 200))) delete m[x];
    fs.writeFileSync(MT_FILE(), JSON.stringify(m), 'utf8');
  } catch (_) {}
}

const readMt = {}; // okunan dosyanın zamanı; program projeyi gerçekten açınca geçerli olur ('file-loaded')
function readProjectFile(p) {
  try { readMt[p] = fs.statSync(p).mtimeMs; } catch (_) {}
  return { text: fs.readFileSync(p, 'utf8'), name: path.basename(p), path: p };
}

// Dosyalar yeni proje sekmesinde açılır; açık projeler kapanmadığı için eskisi gibi sormaya gerek yok.
function askDiscard() {
  return true;
}

function openPath(p) {
  if (!p) return;
  if (!rendererReady) { pendingFile = p; return; }
  if (!askDiscard()) return;
  try { win.webContents.send('open-file', readProjectFile(p)); }
  catch (e) { dialog.showErrorBox(APP_NAME, L().openFail + p + '\n\n' + e.message); }
}

function updateTitle() {
  if (!win) return;
  const name = state.filePath ? path.basename(state.filePath) : (state.title || L().untitled);
  win.setTitle((state.dirty ? '• ' : '') + name + ' — ' + APP_NAME + ' v' + app.getVersion());
  win.setDocumentEdited(!!state.dirty);
}

function buildMenu() {
  const send = (cmd) => () => win && win.webContents.send('menu', cmd);
  const tpl = [
    {
      label: 'Dosya',
      submenu: [
        { label: 'Yeni proje', click: send('new') },
        { label: 'Aç…', accelerator: 'CmdOrCtrl+O', registerAccelerator: false, click: send('open') },
        { type: 'separator' },
        { label: 'Kaydet', accelerator: 'CmdOrCtrl+S', registerAccelerator: false, click: send('save') },
        { label: 'Farklı kaydet…', accelerator: 'CmdOrCtrl+Shift+S', registerAccelerator: false, click: send('saveas') },
        { type: 'separator' },
        { label: 'Çıkış', role: 'quit' },
      ],
    },
    {
      label: 'Düzen',
      submenu: [
        { label: 'Geri al', accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: send('undo') },
        { label: 'Yinele', accelerator: 'CmdOrCtrl+Shift+Z', registerAccelerator: false, click: send('redo') },
        { type: 'separator' },
        { label: 'Kes', role: 'cut' },
        { label: 'Kopyala', role: 'copy' },
        { label: 'Yapıştır', role: 'paste' },
      ],
    },
    {
      label: 'Görünüm',
      submenu: [
        { label: 'Tam ekran', role: 'togglefullscreen' },
        { label: 'Yenile', role: 'reload' },
        { label: 'Geliştirici araçları', role: 'toggleDevTools' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: APP_NAME + ' v' + app.getVersion(),
    backgroundColor: '#eceff5',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'app', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false },
  });
  win.on('page-title-updated', (e) => e.preventDefault()); // başlık her zaman "… — WorkDraw vX.Y.Z"
  win.maximize();
  win.loadFile(path.join(__dirname, 'app', 'index.html'));

  // Web bağlantıları programın içinde değil, varsayılan tarayıcıda açılır
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); }
  });

  win.on('close', (e) => {
    if (forceClose || !anyDirty()) return;
    e.preventDefault();
    const r = dialog.showMessageBoxSync(win, {
      type: 'question',
      buttons: [L().save, L().dontSave, L().cancel],
      defaultId: 0,
      cancelId: 2,
      title: APP_NAME,
      message: L().askSave,
      detail: L().askSaveDetail,
    });
    if (r === 0) { closeAfterSave = true; win.webContents.send('menu', 'closesave'); }
    else if (r === 1) { forceClose = true; win.close(); }
  });
  win.on('closed', () => { win = null; });
}

/* ---------- IPC ---------- */
ipcMain.on('ready', () => {
  rendererReady = true;
  if (pendingFile) { const p = pendingFile; pendingFile = null; try { win.webContents.send('open-file', readProjectFile(p)); } catch (e) { dialog.showErrorBox(APP_NAME, L().openFail + p); } }
});

ipcMain.on('set-state', (_e, s) => {
  if (s && (s.lang === 'tr' || s.lang === 'en') && s.lang !== lang) {
    lang = s.lang;
    try { fs.writeFileSync(LANG_FILE(), lang, 'utf8'); } catch (_) {}
  }
  state = { ...state, ...s };
  updateTitle();
  if (closeAfterSave && !anyDirty()) { closeAfterSave = false; forceClose = true; win.close(); }
});

ipcMain.handle('save-project', async (_e, { text, path: p, defaultName, quiet }) => {
  if (quiet) { // otomatik kayıt: pencere açmaz, hata olursa nedenini döndürür
    if (!p || !/\.wdf$/i.test(p)) return { error: 'err' };
    const tmp = p + '.auto.tmp';
    try {
      if (!fs.existsSync(p)) return { error: 'missing' };
      const known = mtGet()[p];
      if (known != null && Math.abs(fs.statSync(p).mtimeMs - known) > 2) return { error: 'changed' };
      fs.writeFileSync(tmp, text, 'utf8');
      fs.renameSync(tmp, p);
      mtSet(p);
      return { path: p };
    } catch (e) { try { fs.unlinkSync(tmp); } catch (_) {} return { error: 'err' }; }
  }
  let target = p;
  if (!target) {
    const r = await dialog.showSaveDialog(win, {
      title: L().saveProject,
      defaultPath: path.join(app.getPath('documents'), defaultName || 'proje.wdf'),
      filters: [{ name: L().projFilter, extensions: ['wdf'] }],
    });
    if (r.canceled || !r.filePath) { closeAfterSave = false; return null; }
    target = r.filePath;
    if (!/\.wdf$/i.test(target)) target += '.wdf';
  }
  // eski .cbs / .json proje kaydedilirken aynı adla .wdf'ye dönüştürülür (eski dosyaya dokunulmaz)
  let converted = null;
  if (/\.(cbs|json)$/i.test(target)) { converted = target; target = target.replace(/\.(cbs|json)$/i, '.wdf'); }
  try {
    fs.writeFileSync(target + '.tmp', text, 'utf8');
    fs.renameSync(target + '.tmp', target);
    mtSet(target);
    app.addRecentDocument(target);
    return { path: target, converted };
  } catch (e) {
    closeAfterSave = false;
    dialog.showErrorBox(APP_NAME, L().saveFail + target + '\n\n' + e.message);
    return null;
  }
});

ipcMain.on('file-loaded', (_e, p) => { if (readMt[p]) { mtSet(p, readMt[p]); delete readMt[p]; } });

ipcMain.handle('open-project', async () => {
  if (!askDiscard()) return null;
  const r = await dialog.showOpenDialog(win, {
    title: L().openProject,
    defaultPath: app.getPath('documents'),
    properties: ['openFile'],
    filters: [{ name: L().projFilter, extensions: ['wdf', 'cbs', 'json'] }],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  app.addRecentDocument(r.filePaths[0]);
  return readProjectFile(r.filePaths[0]);
});

ipcMain.handle('save-as', async (_e, { defaultName, data }) => {
  const ext = (path.extname(defaultName || '').slice(1) || 'png').toLowerCase();
  const r = await dialog.showSaveDialog(win, {
    title: L().export,
    defaultPath: path.join(app.getPath('documents'), defaultName),
    filters: [{ name: L().ext[ext] || ext.toUpperCase(), extensions: [ext] }],
  });
  if (r.canceled || !r.filePath) return null;
  let target = r.filePath;
  if (!target.toLowerCase().endsWith('.' + ext)) target += '.' + ext;
  try { fs.writeFileSync(target, Buffer.from(data)); return { path: target }; }
  catch (e) { dialog.showErrorBox(APP_NAME, L().saveFail + e.message); return null; }
});

ipcMain.handle('open-path', async (_e, p) => {
  try {
    if (typeof p !== 'string' || !/\.(wdf|cbs|json)$/i.test(p) || !fs.existsSync(p)) return { error: L().notFound };
    app.addRecentDocument(p);
    return readProjectFile(p);
  } catch (e) { return { error: e.message }; }
});

ipcMain.handle('show-in-folder', async (_e, p) => {
  try { if (typeof p === 'string' && fs.existsSync(p)) { shell.showItemInFolder(p); return true; } } catch (_) {}
  return false;
});

ipcMain.handle('copy-image', async (_e, dataUrl) => {
  try { clipboard.writeImage(nativeImage.createFromDataURL(String(dataUrl))); return true; } catch (_) { return false; }
});

/* ---------- yazdırma ---------- */
ipcMain.handle('list-printers', async () => {
  try {
    const ps = await win.webContents.getPrintersAsync();
    return ps.map((p) => ({ name: p.name, displayName: p.displayName || p.name, isDefault: !!p.isDefault }));
  } catch (e) { return []; }
});

ipcMain.handle('print-pages', async (_e, { pages, wMM, hMM, deviceName, copies, color, silent }) => {
  const os = require('os');
  const tmp = path.join(os.tmpdir(), 'workdraw-print-' + Date.now() + '.html');
  const html = '<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:0}html,body{margin:0;padding:0}'
    + 'img{display:block;width:' + wMM + 'mm;height:' + hMM + 'mm;break-after:page;page-break-after:always}'
    + 'img:last-child{break-after:auto;page-break-after:auto}</style></head><body>'
    + pages.map((u) => '<img src="' + u + '">').join('') + '</body></html>';
  fs.writeFileSync(tmp, html, 'utf8');
  const pw = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true } });
  try {
    await pw.loadFile(tmp);
    await pw.webContents.executeJavaScript('Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)');
    const opts = {
      silent: !!silent,
      printBackground: true,
      color: color !== false,
      copies: Math.max(1, Math.min(99, (copies | 0) || 1)),
      margins: { marginType: 'none' },
      scaleFactor: 100,
      landscape: wMM > hMM,
      pageSize: { width: Math.round(Math.min(wMM, hMM) * 1000), height: Math.round(Math.max(wMM, hMM) * 1000) },
    };
    if (deviceName) opts.deviceName = deviceName;
    return await new Promise((res) => pw.webContents.print(opts, (ok, reason) => res({ ok: !!ok, reason: reason || '' })));
  } catch (e) {
    return { ok: false, reason: e.message };
  } finally {
    setTimeout(() => { try { pw.destroy(); } catch (_) {} fs.unlink(tmp, () => {}); }, 3000);
  }
});

/* ---------- açılış ---------- */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_e, argv) => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
    openPath(fileFromArgs(argv));
  });
  app.whenReady().then(() => {
    app.setAppUserModelId('com.kutay.cakbisistim');
    lang = readLang();
    Menu.setApplicationMenu(null); // menü sayfanın içinde (File, Edit, Insert, View, Help)
    pendingFile = fileFromArgs(process.argv) || null;
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
