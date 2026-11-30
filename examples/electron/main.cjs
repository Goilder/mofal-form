const { app, BrowserWindow } = require('electron');
const { existsSync } = require('node:fs');
const { join } = require('node:path');

const index = join(__dirname, '..', '..', 'dist', 'demo', 'browser', 'index.html');
let window;

function openDemo() {
  if (!existsSync(index)) {
    console.error('Build the renderer with npm run build:electron before opening this example.');
    app.exit(1);
    return;
  }

  window = new BrowserWindow({
    width: 1200,
    height: 850,
    backgroundColor: '#f8f9fd',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  window.on('closed', () => {
    window = undefined;
  });
  window.loadFile(index).catch((error) => {
    console.error(error.message);
    app.exit(1);
  });
}

app.whenReady().then(openDemo);
app.on('activate', () => {
  if (!window) openDemo();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
