const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    loginGoogle: () => ipcRenderer.invoke('google-auth-login'),
    getStoredTokens: () => ipcRenderer.invoke('get-stored-tokens'),
    logoutGoogle: () => ipcRenderer.invoke('logout-google'),
    getConfig: () => ipcRenderer.invoke('get-config'),
    saveConfig: (config) => ipcRenderer.invoke('save-config', config),
    onConfigUpdated: (callback) => ipcRenderer.on('config-updated', (event, config) => callback(config)),
    onUpdateAvailable: (callback) => ipcRenderer.on('update_available', callback),
    onUpdateDownloaded: (callback) => ipcRenderer.on('update_downloaded', callback),
    // AI
    aiImproveText: (text, context) => ipcRenderer.invoke('ai-improve-text', { text, context }),
    aiGenerateReport: (data) => ipcRenderer.invoke('ai-generate-report', data),
    aiSuggestItems: (goal, planName) => ipcRenderer.invoke('ai-suggest-items', { goal, planName }),
    exportPDF: (fileName) => ipcRenderer.invoke('export-pdf', fileName)
});
