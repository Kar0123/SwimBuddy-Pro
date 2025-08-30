const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const path = require('path');

// Keep a global reference of the window object
let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 1000,
    minWidth: 1200,
    minHeight: 800,
    frame: true,              // Keep frame for now
    titleBarStyle: 'default',
    transparent: false,        
    backgroundColor: '#1a202c',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: false,
      webSecurity: false
    },
    show: false, // Don't show until ready
    autoHideMenuBar: true,
    resizable: true,
    maximizable: true,
    fullscreenable: true
  });

  // Load the built app using loadFile instead of loadURL
  const htmlPath = path.join(__dirname, 'dist', 'index.html');
  
  mainWindow.loadFile(htmlPath).then(() => {
    console.log('Successfully loaded index.html');
  }).catch(err => {
    console.error('Failed to load index.html:', err);
    // If loading the built file fails, show an error
    dialog.showErrorBox('Loading Error', `Failed to load the application: ${err.message}`);
  });

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Focus on the window
    mainWindow.focus();
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// Create a simple menu
function createMenu() {
  const template = [
    {
      label: 'SwimBuddy Pro',
      submenu: [
        {
          label: 'About SwimBuddy Pro',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About SwimBuddy Pro',
              message: 'SwimBuddy Pro v1.0',
              detail: 'Professional Swimming Performance Analytics Platform\n\nBuilt with React, TypeScript, and Electron\n\n© 2025 SwimBuddy Pro'
            });
          }
        },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.reload();
          }
        },
        {
          label: 'Toggle Developer Tools',
          accelerator: 'F12',
          click: () => {
            mainWindow.webContents.toggleDevTools();
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App event listeners
app.whenReady().then(() => {
  createWindow();
  createMenu();

  app.on('activate', () => {
    // On macOS, re-create a window when the dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // On macOS, keep the app running even when all windows are closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
