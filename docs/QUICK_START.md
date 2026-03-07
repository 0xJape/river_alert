# RiverAlert Quick Start Guide

## 🎯 Super Easy Method (Recommended for Beginners!)

**If you just want to run the system quickly:**

1. **Make sure Node.js is installed** - Download from https://nodejs.org (choose LTS version)
2. **Get the project files** (see Step 1 below if you don't have them yet)
3. **Double-click:** `START_RIVERALERT.bat` in the riveralert folder
4. **Wait** - First time takes ~2 minutes to install everything
5. **Browser opens automatically** - Dashboard is ready!

📝 **Read `HOW_TO_USE.txt`** in the project folder for more details.

💡 **Two launcher options:**
- `START_RIVERALERT.bat` - Shows console windows (easier to see what's happening)
- `START_RIVERALERT_HIDDEN.vbs` - Runs silently in background (cleaner look)

**To stop:** Double-click `STOP_RIVERALERT.bat` or close the console windows.

---

## 📦 Starting from Scratch (First Time Setup)

### Step 0: What You Have
You need the `riveralert` project folder containing:
- `server/` - Backend code
- `client/` - Dashboard website code
- `esp32/` - Arduino code for ESP32 devices
- `docs/` - Documentation (this file!)

### Step 1: Get the Files on Your Computer

**Option A - Download from GitHub (Recommended):**
1. Open browser: **https://github.com/0xJape/river_alert**
2. Click the green **"Code"** button
3. Click **"Download ZIP"**
4. Once downloaded, find the ZIP file (usually in `Downloads` folder)
5. Right-click the ZIP file → **Extract All**
6. Choose `C:\Users\User\` as destination
7. Folder will be named `river_alert-main` (you can keep this or rename to `riveralert`)
8. Final path: `C:\Users\User\river_alert-main\` or `C:\Users\User\riveralert\`

**💡 Note:** The folder name doesn't matter as long as you adjust paths in commands below!

**Option B - From USB Drive:**
1. Copy the entire `riveralert` folder from USB
2. Paste it to `C:\Users\User\` (or any location you prefer)
3. Final path should be: `C:\Users\User\riveralert`

**Option C - From ZIP file (shared via email/drive):**
1. Right-click the ZIP file → Extract All
2. Choose `C:\Users\User\` as destination
3. You should now have: `C:\Users\User\riveralert`

**Option D - Using Git (Advanced users only):**
```bash
# If you have Git installed
cd C:\Users\User
git clone https://github.com/0xJape/river_alert.git
cd river_alert
```

**💡 Tip:** If you put the files somewhere else (like `D:\Projects\riveralert`), remember to adjust the paths in the commands below!

**⚠️ Important:** The folder name can be `river_alert`, `river_alert-main`, or `riveralert` - just make sure to use the correct path in your commands!

### Step 2: Open PowerShell (Command Line)

**Windows 10/11:**
1. Press `Windows Key + X`
2. Click "Windows PowerShell" or "Terminal"
3. A blue/black window will open - this is your command line

**Alternative:**
1. Press `Windows Key + R`
2. Type `powershell` and press Enter

### Step 3: Navigate to the Project Folder

In PowerShell, type these commands (press Enter after each):

```powershell
# Go to the riveralert folder (adjust path if you put it elsewhere)
cd C:\Users\User\riveralert

# Check you're in the right place (should show server, client, esp32, docs)
dir
```

You should see output like:
```
Directory: C:\Users\User\riveralert

Mode    Name
----    ----
d----   client
d----   docs
d----   esp32
d----   server
-a--    README.md
```

### Step 4: Install Required Software

#### Install Node.js (Required for server and frontend)

1. **Check if already installed:**
   ```powershell
   node --version
   ```
   
2. **If you see a version number like `v22.x.x` → SKIP to Step 5**

3. **If you see an error → Install Node.js:**
   - Open browser: https://nodejs.org/
   - Download "LTS" version (22.x or higher)
   - Run the installer (keep all default options)
   - Click "Next" through everything
   - Restart PowerShell after installation
   - Verify: `node --version` (should show v22.x.x)

#### Install Arduino IDE (Required for ESP32 programming)

1. Download: https://www.arduino.cc/en/software
2. Install (keep all defaults)
3. Open Arduino IDE
4. Go to: File → Preferences
5. In "Additional Board Manager URLs", paste:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
6. Click OK
7. Go to: Tools → Board → Boards Manager
8. Search for "esp32"
9. Click "Install" on "esp32 by Espressif Systems"
10. Wait for installation (may take 5-10 minutes)

### ✅ Prerequisites Complete!

Now proceed to the setup steps below.

---

## ⚡ 5-Minute Setup

*If you just completed "Starting from Scratch" above, your PowerShell should already be in `C:\Users\User\riveralert`*

### 1️⃣ Server Setup (Backend)

**What this does:** Installs required packages and starts the server that receives data from ESP32 nodes.

```powershell
# Navigate to server folder
cd server

# Install required packages (only needed first time, may take 1-2 minutes)
npm install

# Start the server (keep this window open!)
node --experimental-sqlite index.js
```

**✅ Success when you see:**
```
Server listening on port 3001
Database initialized successfully
```

**Keep this PowerShell window open!** The server must keep running.

---

### 2️⃣ Frontend Setup (Dashboard Website)

**What this does:** Starts the web dashboard where you view water levels.

**Open a NEW PowerShell window** (don't close the server one!):
- Press `Windows Key + X` → Windows PowerShell (again)

```powershell
# Go back to riveralert folder
cd C:\Users\User\riveralert\client

# Install required packages (only needed first time, may take 2-3 minutes)
npm install

# Start the frontend (keep this window open too!)
npm run dev
```

**✅ Success when you see:**
```
  VITE ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

**Open your browser:** Go to `http://localhost:5173`

**Keep both PowerShell windows open!** (one for server, one for frontend)

---

### 3️⃣ ESP32 Configuration

**What this does:** Programs your ESP32 devices to read water levels and send data to the server.

⚠️ **BEFORE YOU START:**

1. **Find your computer's IP address:**
   ```powershell
   # In a PowerShell window, run:
   ipconfig
   ```
   Look for "IPv4 Address" (example: `192.168.1.105`)
   
   **OR use Bonjour/mDNS hostname:** `jaypee.local` (more reliable!)

2. **Have your WiFi info ready:**
   - Network name (SSID)
   - Password

---

#### Programming Node 1 (Upstream Station with SMS)

**Step 1: Open the Arduino file**
1. Open Arduino IDE
2. File → Open
3. Browse to: `C:\Users\User\riveralert\esp32\RiverAlert.ino`
4. Click Open

**Step 2: Configure WiFi and Server** (IMPORTANT!)

Find these lines in the code and change them:

```cpp
// Line 6-7: WiFi Credentials
const char* WIFI_SSID = "YOUR_WIFI_NAME";        // ← Change this
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";    // ← Change this

// Line 12: Server IP or Bonjour/mDNS hostname
const char* SERVER_IP = "jaypee.local";          // ← Or use "192.168.1.XXX"

// Line 22: Sensor height above riverbed (cm)
const float SENSOR_HEIGHT = 150.0;               // ← Measure and adjust

// Line 36: SMS alert phone number
const String PHONE_NUMBER = "+639XXXXXXXXX";     // ← Change to real number
```

**Step 3: Select Board and Port**
1. Tools → Board → ESP32 Arduino → **ESP32 Dev Module**
2. Tools → Port → Select your ESP32's COM port (e.g., COM3, COM5)
   - If no port shows up, install CP2102 or CH340 USB driver

**Step 4: Upload to ESP32**
1. Connect ESP32 to computer via USB
2. Click the **Upload** button (→ arrow icon)
3. Wait for "Done uploading" message

**Step 5: Verify it's working**
1. Tools → Serial Monitor
2. Set baud rate dropdown to **115200** (bottom right)
3. Press ESP32 reset button
4. You should see:
   ```
   [WiFi] Connected! IP: 192.168.1.XXX
   [HTTP] 201 Created — reading saved
   ```

**Pin Wiring - Node 1:**
- HC-SR04 Trig → GPIO 14
- HC-SR04 Echo → GPIO 27  
- LED → GPIO 5
- SIM800L RX → GPIO 16
- SIM800L TX → GPIO 17

---

#### Programming Node 2 (Downstream Station, No SMS)

**Repeat the same steps above, but:**
- Open `RiverAlert_Node2.ino` instead
- Use these pin connections:
  * HC-SR04 Trig → GPIO 18
  * HC-SR04 Echo → GPIO 19
  * LED → GPIO 5

**Configuration for Node 2:**
```cpp
// Line 6-7: Same WiFi credentials as Node 1
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// Line 10: Same server IP as Node 1
const char* SERVER_IP = "jaypee.local";  // or "192.168.1.XXX"

// Line 21: Sensor height
const float SENSOR_HEIGHT = 200.0;  // Measure and adjust

// Line 24: Calibration offset (already set to 45 cm)
const float CALIBRATION_OFFSET = 45.0;  // Keep this value
```

---

### 4️⃣ Verify Everything is Working

1. **Check Dashboard:** Open `http://localhost:5173` in browser
2. **See both stations:** You should see Station 1 and Station 2 cards
3. **Live data:** Water levels should update every 5 seconds
4. **Check map:** Click "Map" in sidebar, both stations should appear

**Congratulations! Your RiverAlert system is running!** 🎉

---

## 🔄 Starting the System Next Time

**Already did the setup once? Here's the quick process:**

### Every Time You Want to Use the System:

**1. Start Server (PowerShell #1):**
```powershell
cd C:\Users\User\riveralert\server
node --experimental-sqlite index.js
```
*Keep this window open*

**2. Start Frontend (PowerShell #2):**
```powershell
cd C:\Users\User\riveralert\client
npm run dev
```
*Keep this window open*

**3. Power on ESP32 devices**
- They will automatically connect and start sending data

**4. Open browser:** `http://localhost:5173`

**That's it!** No need to reinstall anything (unless you deleted `node_modules` folders).

---

## 🛑 Stopping the System

When you're done:
1. In each PowerShell window, press `Ctrl + C`
2. Type `Y` if asked to terminate
3. Close PowerShell windows
4. Unplug ESP32 devices

---

## 🎯 Common Issues & Solutions

### ❌ "npm: command not found" or "node: command not found"
**Problem:** Node.js not installed or not in PATH  
**Solution:**
1. Install Node.js from https://nodejs.org/
2. **Restart PowerShell** after installation
3. Verify: `node --version`

### ❌ Server shows error about port 3001 already in use
**Problem:** Server is already running from before  
**Solution:**
```powershell
# Kill existing node processes
Stop-Process -Name node -ErrorAction SilentlyContinue

# Then start server again
cd C:\Users\User\riveralert\server
node --experimental-sqlite index.js
```

### ❌ ESP32 Serial Monitor shows gibberish/symbols
**Problem:** Wrong baud rate setting  
**Solution:** In Serial Monitor, set dropdown (bottom right) to **115200**

### ❌ ESP32 won't connect to WiFi (stuck on dots "...")
**Problem:** Wrong WiFi settings or 5GHz network  
**Solution:**
1. ESP32 only supports **2.4GHz** WiFi (not 5GHz)
2. Double-check WiFi name and password in code (case-sensitive!)
3. Make sure you saved the file before uploading
4. Try moving ESP32 closer to router

### ❌ No COM port appears in Arduino IDE
**Problem:** Missing USB driver  
**Solution:**
1. Check if ESP32 is powered on (LED should light up)
2. Try different USB cable (some are power-only)
3. Install driver:
   - For CP2102: Search "CP2102 driver download"
   - For CH340: Search "CH340 driver download"
4. Restart Arduino IDE after driver installation

### ❌ Dashboard shows "No stations found"
**Problem:** Server database not initialized or server not running  
**Solution:**
1. Check server PowerShell window for errors
2. Verify you see "Server listening on port 3001"
3. Test API: Open browser to `http://localhost:3001/api/stations`
   - Should show JSON with station data

### ❌ ESP32 connected but no data appears on dashboard
**Problem:** Wrong server IP or server not reachable  
**Solution:**
1. Verify server is running (`http://localhost:3001/api/stations` works)
2. Check ESP32 Serial Monitor:
   - Should show "201 Created — reading saved"
   - If shows "Connection refused" → wrong IP
   - If shows "Connection timeout" → firewall blocking
3. Make sure ESP32 and computer are on **same WiFi network**
4. Try using Bonjour/mDNS hostname: `"jaypee.local"` instead of IP

### ❌ Alert sounds not playing
**Problem:** Browser autoplay policy  
**Solution:** Click anywhere on the dashboard page first, then sounds will work

### ❌ Frontend won't start (port 5173 in use)
**Problem:** Vite dev server already running  
**Solution:**
1. Press `Ctrl + C` in any existing frontend PowerShell window
2. Or kill process: `Stop-Process -Name node -ErrorAction SilentlyContinue`
3. Start again: `npm run dev`

📖 **For more detailed troubleshooting:** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 📍 Water Level Thresholds

- **Normal:** < 80 cm
- **Warning:** 80-119 cm (yellow, 3 beeps)
- **Danger:** ≥ 120 cm (red, siren)

---

## 🔧 How to Find Your Computer's IP

```powershell
ipconfig
```
Look for "IPv4 Address" under your WiFi adapter (e.g., `192.168.1.105`)

---

## 📊 Station Locations

| Station | Location | Coordinates |
|---------|----------|-------------|
| Node 1 - Upstream | Barangay Ilian, Buhi | 13.4317, 123.5205 |
| Node 2 - Downstream | San Jose, Buhi | 13.4298, 123.5178 |

---

## 🚀 One-Command Server Start

```powershell
# From riveralert directory
Stop-Process -Name node -ErrorAction SilentlyContinue ; Start-Sleep -Seconds 1 ; Start-Process -NoNewWindow -FilePath "node" -ArgumentList "--experimental-sqlite", "index.js" -WorkingDirectory "c:\Users\User\riveralert\server"
```

---

## 📱 Dashboard Features

- **Dashboard:** Real-time water levels, charts, active alerts
- **Map:** Geographic view with pulsing markers
- **Alerts:** History, filtering, resolve function
- **Readings:** Historical data table

**URL:** `http://localhost:5173`

---

For detailed documentation, see [SETUP.md](SETUP.md)
