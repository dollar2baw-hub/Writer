/**
 * Writree desktop shell (Electron).
 *
 * The app itself is the same serverless web build the Android version uses: everything lives
 * in `dist/`, stories are kept in the window's own storage, and AI calls go straight from the
 * page to Gemini. This file only opens the window and serves `dist/` under a fixed origin
 * (app://inkbound) so saved stories stay attached to the app across updates.
 */
const { app, BrowserWindow, ipcMain, net, protocol, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DIST = path.join(__dirname, '..', 'dist');
const APP_ORIGIN = 'app://inkbound';
/** Set to a Vite dev-server URL (e.g. http://localhost:5173) for live reload while developing. */
const DEV_URL = process.env.INKBOUND_DEV_URL || '';
const TITLEBAR_HEIGHT = 44;

// The app used to be called InkBound. Its data folder (and the app://inkbound origin above) keep
// the old name on purpose: both decide where saved stories live, so renaming them would hide them.
app.setPath('userData', path.join(app.getPath('appData'), 'InkBound'));

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);

let mainWindow = null;

function isAppUrl(url) {
  return url.startsWith(APP_ORIGIN + '/') || (DEV_URL !== '' && url.startsWith(DEV_URL));
}

function openExternal(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 980,
    minHeight: 620,
    show: false,
    title: 'Writree',
    backgroundColor: '#12161d',
    icon: path.join(__dirname, '..', 'assets', 'icon-only.png'),
    // The page draws its own toolbar; Windows keeps its native minimise/maximise/close on top of it.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#12161d', symbolColor: '#e8e2d4', height: TITLEBAR_HEIGHT },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Links to the outside world (e.g. "get an API key") open in the user's browser, never in the app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) {
      event.preventDefault();
      openExternal(url);
    }
  });

  mainWindow.loadURL(DEV_URL || APP_ORIGIN + '/');
}

function serveDist(request) {
  const { pathname } = new URL(request.url);
  let file = path.normalize(path.join(DIST, decodeURIComponent(pathname)));
  if (file !== DIST && !file.startsWith(DIST + path.sep)) {
    return new Response('Forbidden', { status: 403 });
  }
  // Anything that is not a real asset is the single-page app itself.
  if (!path.extname(file)) file = path.join(DIST, 'index.html');
  return net.fetch(pathToFileURL(file).toString());
}

// Keep the native window buttons readable on whatever theme / interface size the page is using.
ipcMain.on('titlebar:update', (event, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || typeof win.setTitleBarOverlay !== 'function' || !options) return;
  const overlay = {};
  if (typeof options.color === 'string') overlay.color = options.color;
  if (typeof options.symbolColor === 'string') overlay.symbolColor = options.symbolColor;
  if (Number.isFinite(options.height)) {
    overlay.height = Math.max(28, Math.min(80, Math.round(options.height)));
  }
  try {
    win.setTitleBarOverlay(overlay);
  } catch {
    /* not supported on this platform */
  }
});

ipcMain.on('window:set-fullscreen', (event, on) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.setFullScreen(Boolean(on));
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    protocol.handle('app', serveDist);
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
