const { app, BrowserWindow, ipcMain, shell, Menu, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const { autoUpdater } = require('electron-updater');
const Store = require('electron-store');
const { google } = require('googleapis');
const http = require('http');
const url = require('url');
require('dotenv').config();

const store = new Store();

// Initialize default data if empty
if (!store.get('config')) {
    store.set('config', {
        plans: [
            {
                id: 'runamatic',
                name: 'Plan Runamatic',
                mainDesc: 'Automatizamos las respuestas a las consultas que realicen por toda la cartera propiedades, en venta y alquiler de la inmobiliaria. Responderemos a consultas que se realicen a través de facebook, Instagram, TikTok + número de consultas.\nConfiguración de nuestro CRM (agenda de consultas y reservas) integrado a las medidas y requerimientos del negocio.',
                details: [
                    { text: 'Configuración 100% personalizada por nuestro equipo', checked: true },
                    { text: 'Trabajamos con la información que nos de sobre su negocio, productos o servicios', checked: true },
                    { text: 'Video llamadas de seguimiento y control del desarrollo', checked: true },
                    { text: 'Demos y refinamientos', checked: true },
                    { text: 'Integración con tus canales reales', checked: true },
                    { text: 'Grupo de WhatsApp dedicado', checked: true },
                    { text: 'Actualizaciones a pedido del cliente', checked: true },
                    { text: 'Posibilidad de migrar a Pro + AI', checked: true },
                    { text: 'Posibilidad de upgrades para integrar sistemas externos', checked: true }
                ],
                features: [
                    { text: 'Respuestas de preguntas frecuentes', checked: true },
                    { text: 'Filtro de tráfico de clientes y derivación hacia canales de ventas, etc', checked: true },
                    { text: 'Envío de archivos', checked: true },
                    { text: 'Carga de catálogos de productos para que la Inteligencia Artificial pueda responder consultas', checked: true },
                    { text: 'Tipo de respuestas Texto (leer y escribir), Audio (escuchar y generar), Imágenes (entender y enviar)', checked: true },
                    { text: 'Envío de cualquier tipo de archivo', checked: true }
                ]
            }
        ],
        advisors: [
            'Martín González - Consultor de Automatización'
        ],
        contacts: [
            'te. 1165126826 - martin@runamatic.io'
        ]
    });
}

// Google OAuth Config (loaded from .env file)
const GOOGLE_CONFIG = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:42813/oauth2callback'
};

let mainWindow;
let configWindow;

function createMenu() {
    const template = [
        {
            label: 'Archivo',
            submenu: [
                { role: 'quit', label: 'Salir' }
            ]
        },
        {
            label: 'Editar',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { type: 'separator' },
                {
                    label: 'Configurar datos del generador',
                    click: () => openConfigWindow()
                }
            ]
        },
        {
            label: 'Configuración',
            submenu: [
                {
                    label: 'Abrir Ajustes Avanzados',
                    accelerator: 'CmdOrCtrl+,',
                    click: () => openConfigWindow()
                }
            ]
        },
        {
            label: 'Vista',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Ayuda',
            submenu: [
                {
                    label: 'Soporte Runamatic',
                    click: async () => {
                        await shell.openExternal('https://runamatic.io');
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        icon: path.join(__dirname, 'logo_brain.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    mainWindow.loadFile('index.html');
    createMenu();

    // Auto-update check
    autoUpdater.checkForUpdatesAndNotify();
}

function openConfigWindow() {
    if (configWindow) {
        configWindow.focus();
        return;
    }

    configWindow = new BrowserWindow({
        width: 900,
        height: 700,
        parent: mainWindow,
        modal: false,
        title: 'Configuración Avanzada',
        icon: path.join(__dirname, 'logo_brain.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    configWindow.loadFile('config.html');

    configWindow.on('closed', () => {
        configWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Auto-update events
autoUpdater.on('update-available', () => {
    if (mainWindow) mainWindow.webContents.send('update_available');
});

autoUpdater.on('update-downloaded', () => {
    if (mainWindow) mainWindow.webContents.send('update_downloaded');
});

const SheetsService = require('./sheets-service');
const GeminiService = require('./gemini-service');

// Configuration Handlers
ipcMain.handle('get-config', () => {
    return store.get('config');
});

ipcMain.handle('save-config', (event, newConfig) => {
    store.set('config', newConfig);
    // Notify mainWindow to refresh its dropdowns
    if (mainWindow) mainWindow.webContents.send('config-updated', newConfig);
    return true;
});

// Google OAuth Handlers
ipcMain.handle('google-auth-login', async () => {
    const oauth2Client = new google.auth.OAuth2(
        GOOGLE_CONFIG.clientId,
        GOOGLE_CONFIG.clientSecret,
        GOOGLE_CONFIG.redirectUri
    );

    const scopes = [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive.file'
    ];

    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: scopes,
        prompt: 'consent'
    });

    shell.openExternal(authUrl);

    // Start local server to listen for the callback
    return new Promise((resolve, reject) => {
        const server = http.createServer(async (req, res) => {
            try {
                if (req.url.indexOf('/oauth2callback') > -1) {
                    const qs = new url.URL(req.url, 'http://localhost:42813').searchParams;
                    const code = qs.get('code');
                    res.end('<h1>Autenticación completada</h1><p>Ya puedes cerrar esta ventana.</p>');
                    server.close();

                    const { tokens } = await oauth2Client.getToken(code);
                    store.set('google_tokens', tokens);
                    resolve(tokens);
                }
            } catch (e) {
                reject(e);
            }
        }).listen(42813);
    });
});

ipcMain.handle('get-stored-tokens', () => {
    return store.get('google_tokens');
});

ipcMain.handle('sync-to-sheet', async (event, data) => {
    const tokens = store.get('google_tokens');
    if (!tokens) throw new Error('No authenticated');
    
    const service = new SheetsService(tokens);
    return await service.appendProposal(data);
});

ipcMain.handle('logout-google', () => {
    store.delete('google_tokens');
    return true;
});

// AI (Gemini) Handlers
ipcMain.handle('ai-improve-text', async (event, { text, context }) => {
    const apiKey = store.get('config.gemini_api_key');
    if (!apiKey) throw new Error('Debes configurar tu API Key de Gemini en Ajustes Avanzados.');
    
    const service = new GeminiService(apiKey);
    return await service.improveText(text, context);
});

ipcMain.handle('ai-generate-report', async (event, data) => {
    const apiKey = store.get('config.gemini_api_key');
    if (!apiKey) throw new Error('Debes configurar tu API Key de Gemini en Ajustes Avanzados.');
    
    const service = new GeminiService(apiKey);
    return await service.generateAnalysis(data);
});

ipcMain.handle('ai-suggest-items', async (event, { goal, planName }) => {
    const apiKey = store.get('config.gemini_api_key');
    if (!apiKey) throw new Error('Debes configurar tu API Key de Gemini en Ajustes Avanzados.');
    
    const service = new GeminiService(apiKey);
    return await service.suggestItems(goal, planName);
});

// PDF Export Handler
ipcMain.handle('export-pdf', async (event, fileName) => {
    const win = BrowserWindow.getFocusedWindow();
    const pdfOptions = {
        marginsType: 0,
        pageSize: 'A4',
        printBackground: true,
        landscape: false
    };

    try {
        const data = await win.webContents.printToPDF(pdfOptions);
        const { filePath } = await dialog.showSaveDialog(win, {
            title: 'Guardar Propuesta PDF',
            defaultPath: fileName || 'Propuesta_Runamatic.pdf',
            filters: [{ name: 'Documentos PDF', extensions: ['pdf'] }]
        });

        if (filePath) {
            fs.writeFileSync(filePath, data);
            const { shell } = require('electron');
            shell.openPath(filePath); // Auto-open after save
            return { success: true, filePath };
        }
        return { success: false, canceled: true };
    } catch (error) {
        console.error('Error exportando PDF:', error);
        throw error;
    }
});

