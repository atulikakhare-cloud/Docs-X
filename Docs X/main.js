const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    title: 'Docs X',
    icon: path.join(__dirname, 'logo.png'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('save-file', async (event, { content, defaultName, filters }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Save File',
    defaultPath: defaultName,
    filters
  });

  if (canceled || !filePath) {
    return { success: false };
  }

  try {
    if (typeof content === 'string' && content.startsWith('data:')) {
      const base64 = content.split(',')[1] || '';
      fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
    } else if (ArrayBuffer.isView(content)) {
      fs.writeFileSync(filePath, Buffer.from(content.buffer, content.byteOffset, content.byteLength));
    } else {
      fs.writeFileSync(filePath, content);
    }
    return { success: true, filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
