// main.js - Electron Main Process
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Initialize Database connection for the Main Process
const dbPath = path.join(__dirname, 'src', 'database', 'meditrax.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database connection error in main process:', err.message);
    } else {
        console.log('Main process connected to SQLite successfully.');
        // Ensure purchases table exists
        db.run(`CREATE TABLE IF NOT EXISTS purchases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            drug_id INTEGER,
            vendor_name TEXT,
            quantity INTEGER,
            cost_per_unit REAL,
            timestamp TEXT DEFAULT (datetime('now'))
        )`);
    }
});

function createWindow() {
    // Create the native desktop window.
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 1000,
        minHeight: 600,
        title: 'Meditrax POS',
        icon: path.join(__dirname, 'src', 'assets', 'icon.icns'), // Future icon path
        webPreferences: {
            // Attach preload script
            preload: path.join(__dirname, 'src', 'preload.js'),
            nodeIntegration: false, 
            contextIsolation: true
        }
    });

    // Load the HTML shell (the Vanilla JS app we built)
    mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
}

// IPC Handlers: Modularized business logic
const registerInventoryHandlers = require('./src/main/handlers/inventory');
const registerSalesHandlers = require('./src/main/handlers/sales');
const registerCommonHandlers = require('./src/main/handlers/common');

// Initialize Handlers
registerInventoryHandlers(ipcMain, db);
registerSalesHandlers(ipcMain, db);
registerCommonHandlers(ipcMain, db);

// This method will be called when Electron has finished
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        db.close(); // Clean up DB connection
        app.quit();
    }
});
