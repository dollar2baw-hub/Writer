/** The only bridge between the page and the desktop shell: its presence also tells the page it is running as a desktop app. */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('inkboundDesktop', {
  platform: process.platform,
  setTitleBar: (options) => ipcRenderer.send('titlebar:update', options),
  setFullscreen: (on) => ipcRenderer.send('window:set-fullscreen', Boolean(on)),
  // AI chat: pick a folder of reference material and read the files in it.
  chatPickFolder: () => ipcRenderer.invoke('chat:pick-folder'),
  chatReadFolder: (folder) => ipcRenderer.invoke('chat:read-folder', folder),
});
