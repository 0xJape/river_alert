# RiverAlert System Setup Guide

## Overview
RiverAlert is a real-time river water level monitoring system with two ESP32 sensor nodes that send data to a Node.js server and display it on a React web dashboard.

---

## � Getting the Project Files

### Option 1: Download from GitHub (Recommended)
1. Visit: **https://github.com/0xJape/river_alert**
2. Click the green **"Code"** button
3. Select **"Download ZIP"**
4. Extract to `C:\Users\User\`
5. Rename from `river_alert-main` to `riveralert`

### Option 2: Clone with Git (Advanced)
```bash
cd C:\Users\User
git clone https://github.com/0xJape/river_alert.git
cd river_alert
```

### Option 3: Transfer from USB/Shared Drive
- Copy the entire `riveralert` folder to your computer
- Recommended location: `C:\Users\User\riveralert`

**Verify you have these folders:**
```
riveralert/
├── server/     (Backend code)
├── client/     (Frontend dashboard)
├── esp32/      (Arduino firmware)
└── docs/       (Documentation)
```

---

## �🔧 Hardware Requirements

### Server/Computer
- Windows PC with Node.js v22.18.0 or later
- WiFi network (same network as ESP32 nodes)

### Node 1 (Upstream Station)
- ESP32 development board
- HC-SR04 ultrasonic sensor
- SIM800L GSM module (for SMS alerts)
- LED on GPIO 5 (status indicator)
- Power supply (USB or external)
- **Pin Configuration:**
  - Trig Pin: GPIO 14
  - Echo Pin: GPIO 27
  - LED Pin: GPIO 5
  - SIM800L RX: GPIO 16
  - SIM800L TX: GPIO 17

### Node 2 (Downstream Station)
- ESP32 development board
- HC-SR04 ultrasonic sensor
- LED on GPIO 5 (status indicator)
- Power supply (USB or external)
- **Pin Configuration:**
  - Trig Pin: GPIO 18
  - Echo Pin: GPIO 19
  - LED Pin: GPIO 5

---

## 💻 Software Requirements

1. **Node.js** v22.18.0+ (with experimental SQLite support)
   - Download: https://nodejs.org/

2. **Arduino IDE** (for ESP32 programming)
   - Download: https://www.arduino.cc/en/software
   - Install ESP32 board support in Arduino IDE

3. **Code Editor** (optional but recommended)
   - VS Code: https://code.visualstudio.com/

---

## 📦 Installation Steps

### Step 1: Server Setup

1. **Navigate to server directory:**
   ```powershell
   cd c:\Users\User\riveralert\server
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Initialize the database:**
   The database will be created automatically on first run. The server uses SQLite with separate tables for each node:
   - `node1_readings` - Node 1 sensor data
   - `node2_readings` - Node 2 sensor data
   - `node1_alerts` - Node 1 alerts
   - `node2_alerts` - Node 2 alerts
   - `stations` - Station metadata

4. **Start the server:**
   ```powershell
   node --experimental-sqlite index.js
   ```
   
   Server will run on `http://localhost:3001`

### Step 2: Client/Frontend Setup

1. **Navigate to client directory:**
   ```powershell
   cd c:\Users\User\riveralert\client
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Start the development server:**
   ```powershell
   npm run dev
   ```
   
   Frontend will run on `http://localhost:5173`

### Step 3: ESP32 Node Configuration

#### For Node 1 (Upstream):

1. Open `esp32/RiverAlert.ino` in Arduino IDE

2. **Configure WiFi credentials** (lines 6-7):
   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_NAME";
   const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
   ```

3. **Configure server connection** (line 11):
   ```cpp
   const char* SERVER_IP = "YOUR_COMPUTER_IP";  // or "jaypee.local" if using Bonjour/mDNS
   ```
   - **Option 1 - Use IP Address:** Run `ipconfig` in PowerShell and look for IPv4 Address (e.g., 192.168.1.105)
   - **Option 2 - Use Bonjour/mDNS hostname:** Use "jaypee.local" or your computer's hostname + ".local"
   - Bonjour/mDNS is more reliable if your router assigns dynamic IPs

4. **Set sensor height** (line 22):
   ```cpp
   const float SENSOR_HEIGHT = 150.0;  // Distance from sensor to riverbed in cm
   ```
   - Measure the height of your sensor mount above the dry riverbed

5. **Configure SMS phone number** (line 36):
   ```cpp
   const String PHONE_NUMBER = "+639XXXXXXXXX";  // Replace with target phone number
   ```

6. **Upload to ESP32:**
   - Select board: Tools → Board → ESP32 Dev Module
   - Select port: Tools → Port → (your ESP32 port)
   - Click Upload

#### For Node 2 (Downstream):

1. Open `esp32/RiverAlert_Node2.ino` in Arduino IDE

2. **Configure WiFi credentials** (lines 6-7):
   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_NAME";
   const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
   ```

3. **Configure server connection** (line 10):
   ```cpp
   const char* SERVER_IP = "YOUR_COMPUTER_IP";  // or "jaypee.local" if using Bonjour/mDNS
   ```
   - Same as Node 1: Use IP address or Bonjour/mDNS hostname

4. **Set sensor height** (line 21):
   ```cpp
   const float SENSOR_HEIGHT = 200.0;  // Distance from sensor to riverbed in cm
   ```

5. Upload to ESP32 (same process as Node 1)

---

## ⚙️ Configuration Parameters

### Water Level Thresholds

Both nodes use the same thresholds (configured in ESP32 firmware and database):

```cpp
const float WARNING_CM = 80.0;   // Warning level in cm
const float DANGER_CM  = 120.0;  // Danger level in cm
```

### Station Metadata

Station information is stored in the database `stations` table:

| ID | Name | Location | Lat | Lon |
|----|------|----------|-----|-----|
| 1 | Station 1 - Upstream | Barangay Ilian, Buhi, Camarines Sur | 13.4317 | 123.5205 |
| 2 | Station 2 - Downstream | San Jose, Buhi, Camarines Sur | 13.4298 | 123.5178 |

---

## 🚀 Running the System

### Option 1: Manual Start (Development)

1. **Terminal 1 - Start Server:**
   ```powershell
   cd c:\Users\User\riveralert\server
   node --experimental-sqlite index.js
   ```

2. **Terminal 2 - Start Frontend:**
   ```powershell
   cd c:\Users\User\riveralert\client
   npm run dev
   ```

3. **Power on ESP32 nodes** - They will automatically connect and start sending data

4. **Open browser** to `http://localhost:5173`

### Option 2: Quick Start (PowerShell Script)

From the `riveralert` directory:

```powershell
# Kill existing processes
Stop-Process -Name node -ErrorAction SilentlyContinue

# Start server in background
Start-Process -NoNewWindow -FilePath "node" -ArgumentList "--experimental-sqlite", "index.js" -WorkingDirectory "c:\Users\User\riveralert\server"

# Wait for server to start
Start-Sleep -Seconds 2

# Start frontend (will open in default browser)
cd client
npm run dev
```

---

## 📊 Using the Dashboard

### Main Features:

1. **Dashboard** (`/`)
   - Real-time water level cards for both stations
   - 24-hour trend charts
   - Active alerts panel
   - Alert sounds (warning beeps and danger siren)

2. **Map View** (`/map`)
   - Geographic visualization of stations
   - Color-coded status markers
   - Pulsing animation for Warning/Danger status

3. **Alerts** (`/alerts`)
   - Alert history for both stations
   - Filtering by station, status, date range
   - Resolve alerts functionality

4. **Readings** (`/readings`)
   - Historical data table
   - View all sensor readings
   - Filter by station and date

### Alert Sounds:
- **Warning:** 3 short beeps (880 Hz)
- **Danger:** Continuous rising siren (600-1400 Hz sweep)
- Sounds play automatically when new alerts are detected
- Click "🔇 Mute Alerts" button to temporarily disable sounds

---

## 🔍 Troubleshooting

### Server won't start:
- Check if port 3001 is already in use: `netstat -ano | findstr :3001`
- Ensure Node.js v22+ is installed: `node --version`
- Verify SQLite experimental flag is included: `node --experimental-sqlite`

### Frontend won't load:
- Check if port 5173 is available
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -r node_modules; npm install`

### ESP32 not connecting to WiFi:
- Open Serial Monitor at **115200 baud** (not 9600)
- Check WiFi credentials are correct
- Ensure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)
- Check if WiFi network has internet (not required, but helps)

### ESP32 not sending data to server:
- Verify server IP address is correct
- Check that server is running: `http://YOUR_IP:3001/api/stations`
- Ensure ESP32 and server are on same network
- Check firewall isn't blocking port 3001

### No sensor readings or reading exactly 0 cm:
- Check HC-SR04 wiring (VCC, GND, Trig, Echo)
- On timeout, sensor returns SENSOR_HEIGHT which results in water_level = 0
- Verify SENSOR_HEIGHT is set correctly (should match physical installation)
- Test sensor separately with simple sketch

### ESP32 Serial Monitor showing wrong baud rate:
- ESP32 code uses 115200 baud
- Set Serial Monitor dropdown to **115200** (not 9600)

### Database corruption or migration needed:
```powershell
cd server
# Backup existing database
cp riveralert.db riveralert.db.backup

# Delete and restart
rm riveralert.db
node --experimental-sqlite index.js
```

---

## 📡 API Endpoints

### ESP32 Data Submission:
```
POST /api/esp32/data
Content-Type: application/json

{
  "station_id": 1,
  "water_level_cm": 45.5,
  "distance_cm": 104.5
}
```

### Get All Stations:
```
GET /api/stations
```

### Get Latest Readings:
```
GET /api/readings/latest
GET /api/readings/latest?station_id=1
```

### Get Alerts:
```
GET /api/alerts
GET /api/alerts?station_id=1&status=Warning
```

### Resolve Alert:
```
PUT /api/alerts/:station_id/:alert_id/resolve
```

---

## 🛠️ Maintenance

### Regular Tasks:
- Monitor database size (SQLite file grows over time)
- Archive old readings periodically
- Check ESP32 sensors for debris/blockage
- Verify LED status indicators are working
- Test SMS alerts (Node 1 only)

### Backup Database:
```powershell
cd server
cp riveralert.db "riveralert.db.$(Get-Date -Format 'yyyyMMdd-HHmmss').backup"
```

---

## 📝 Important Notes

1. **LED Status Indicator:** LED on GPIO 5 is **always ON** when powered (not status-based)

2. **Sensor Height Calibration:** 
   - Node 1 (Upstream): 150 cm
   - Node 2 (Downstream): 200 cm
   - Adjust these values to match your actual installation height

3. **Node Differences:**
   - Node 1 has SMS alert capability (SIM800L module)
   - Node 2 does not have SMS (hardware not installed)

4. **Database Architecture:**
   - Each node has separate `readings` and `alerts` tables
   - Station metadata shared in `stations` table
   - No foreign key constraints (simplified architecture)

5. **Real-time Updates:**
   - Uses Socket.io for instant updates
   - ESP32 posts data every 5 seconds
   - Dashboard polls every 5 seconds as fallback
   - Map updates instantly via WebSocket

---

## 📞 Support

For technical issues or questions:
- Check the troubleshooting section above
- Review ESP32 Serial Monitor output (115200 baud)
- Check browser console for frontend errors (F12)
- Check server terminal for backend errors

---

## 🎓 Project Information

**Project:** RiverAlert - Real-time River Water Level Monitoring System  
**Components:** 2x ESP32 nodes, Node.js backend, React frontend  
**Last Updated:** March 7, 2026  
**Student Version:** This setup guide is designed for student handover and deployment
