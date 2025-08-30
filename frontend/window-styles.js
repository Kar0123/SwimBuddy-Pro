// ALTERNATIVE WINDOW STYLES - Replace in main.js createWindow function

// OPTION 1: Modern Frameless (Current)
/*
frame: false,
titleBarStyle: 'hidden',
backgroundColor: '#1a202c',
autoHideMenuBar: true
*/

// OPTION 2: Standard Window with Custom Colors
/*
frame: true,
titleBarStyle: 'default',
backgroundColor: '#2d3748',
autoHideMenuBar: false,
titleBarOverlay: {
  color: '#2d3748',
  symbolColor: '#ffffff'
}
*/

// OPTION 3: macOS-style Window
/*
frame: true,
titleBarStyle: 'hiddenInset',
backgroundColor: '#1a202c',
autoHideMenuBar: true,
vibrancy: 'dark' // macOS only
*/

// OPTION 4: Transparent Glass Effect
/*
frame: false,
transparent: true,
backgroundColor: 'rgba(0,0,0,0)',
autoHideMenuBar: true,
vibrancy: 'ultra-dark' // macOS only
*/
