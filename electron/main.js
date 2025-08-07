const { app, BrowserWindow } = require("electron");
const path = require("path");

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      devTools: true,
    },
  });

  mainWindow.setMenu(null);

  // ✅ Load file HTML tĩnh sau khi build Vite
  mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));

  mainWindow.webContents.openDevTools({ mode: "detach" });

  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.key === "F12") {
      mainWindow.webContents.openDevTools({ mode: "detach" });
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
