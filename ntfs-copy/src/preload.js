'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');

const api = { platform: process.platform };
for (const n of ['drives', 'openDrive', 'unlock', 'list', 'copy', 'thumb', 'openFile', 'previewFile', 'endPreview', 'format', 'mkdir', 'remove', 'find', 'stopSearch', 'cancel', 'eject', 'view', 'answer',
  'parent', 'places', 'chooseFolder']) {
  api[n] = (...a) => ipcRenderer.invoke(n, ...a);
}
api.onProgress = (f) => ipcRenderer.on('progress', (_e, p) => f(p));
api.onConflict = (f) => ipcRenderer.on('conflict', (_e, p) => f(p));
api.onFound = (f) => ipcRenderer.on('found', (_e, p) => f(p));
api.pathOf = (file) => webUtils.getPathForFile(file);
contextBridge.exposeInMainWorld('api', api);
