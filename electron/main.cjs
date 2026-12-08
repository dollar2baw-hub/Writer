/**
 * Writree desktop shell (Electron).
 *
 * The app itself is the same serverless web build the Android version uses: everything lives
 * in `dist/`, stories are kept in the window's own storage, and AI calls go straight from the
 * page to Gemini. This file only opens the window and serves `dist/` under a fixed origin
 * (app://inkbound) so saved stories stay attached to the app across updates.
 */
const { app, BrowserWindow, dialog, ipcMain, net, protocol, shell } = require('electron');
const fs = require('node:fs');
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

// ---- AI chat: reading a folder the author picked, as reference material for a story ----
// The page can only read folders the author chose in the system folder picker; the list is kept in
// the app's data folder so a picked folder can be read again after a restart.
const CHAT_TEXT_EXT = new Set(['.txt', '.md', '.markdown', '.json', '.csv', '.tsv', '.html', '.htm', '.xml', '.yaml', '.yml', '.rtf', '.log', '.ini']);
const CHAT_DOC_EXT = new Set(['.docx', '.pdf']);
const CHAT_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const CHAT_SKIP_DIRS = new Set(['node_modules', '.git', '.svn', '__pycache__', '$RECYCLE.BIN', 'System Volume Information']);
const CHAT_MAX_FILES = 400;
const CHAT_MAX_FILE_BYTES = 15 * 1024 * 1024;
const CHAT_MAX_TOTAL_BYTES = 120 * 1024 * 1024;

function chatFoldersFile() {
  return path.join(app.getPath('userData'), 'chat-folders.json');
}
function loadChatFolders() {
  try {
    const list = JSON.parse(fs.readFileSync(chatFoldersFile(), 'utf8'));
    return Array.isArray(list) ? list.filter((p) => typeof p === 'string') : [];
  } catch {
    return [];
  }
}
function allowChatFolder(folder) {
  const list = loadChatFolders();
  if (!list.includes(folder)) {
    list.push(folder);
    try {
      fs.writeFileSync(chatFoldersFile(), JSON.stringify(list.slice(-200)));
    } catch {
      /* not fatal: the folder just has to be picked again after a restart */
    }
  }
}
function isAllowedChatFolder(folder) {
  const target = path.resolve(folder);
  return loadChatFolders().some((root) => {
    const r = path.resolve(root);
    return target === r || target.startsWith(r + path.sep);
  });
}

ipcMain.handle('chat:pick-folder', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
  if (result.canceled || !result.filePaths[0]) return null;
  const folder = path.resolve(result.filePaths[0]);
  allowChatFolder(folder);
  return folder;
});

ipcMain.handle('chat:read-folder', async (_event, folder) => {
  if (typeof folder !== 'string' || !isAllowedChatFolder(folder)) throw new Error('FOLDER_NOT_ALLOWED');
  const root = path.resolve(folder);
  if (!fs.existsSync(root)) throw new Error('FOLDER_MISSING');
  const files = [];
  const skipped = { tooBig: 0, tooMany: 0, unsupported: 0 };
  let total = 0;
  const walk = (dir, depth) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name.startsWith('~$')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (depth < 8 && !CHAT_SKIP_DIRS.has(entry.name)) walk(full, depth + 1);
        continue;
      }
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const kind = CHAT_TEXT_EXT.has(ext) ? 'text' : CHAT_DOC_EXT.has(ext) ? 'doc' : CHAT_IMAGE_EXT.has(ext) ? 'image' : null;
      if (!kind) {
        skipped.unsupported++;
        continue;
      }
      if (files.length >= CHAT_MAX_FILES) {
        skipped.tooMany++;
        continue;
      }
      let size = 0;
      try {
        size = fs.statSync(full).size;
      } catch {
        continue;
      }
      if (size > CHAT_MAX_FILE_BYTES || total + size > CHAT_MAX_TOTAL_BYTES) {
        skipped.tooBig++;
        continue;
      }
      try {
        const buf = fs.readFileSync(full);
        total += size;
        files.push({
          path: path.relative(root, full).split(path.sep).join('/'),
          ext,
          kind,
          size,
          text: kind === 'text' ? buf.toString('utf8') : undefined,
          base64: kind === 'text' ? undefined : buf.toString('base64'),
        });
      } catch {
        /* unreadable file: skip it */
      }
    }
  };
  walk(root, 0);
  return { folder: root, name: path.basename(root) || root, files, skipped };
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
