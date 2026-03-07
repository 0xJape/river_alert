# 🌊 RiverAlert - Real-time Water Level Monitoring System

A complete IoT solution for monitoring river water levels with dual ESP32 sensor nodes, real-time web dashboard, and SMS alert capabilities.

![System Status](https://img.shields.io/badge/status-production-green)
![Node.js](https://img.shields.io/badge/node.js-v22.18.0-brightgreen)
![ESP32](https://img.shields.io/badge/ESP32-Arduino-blue)
![React](https://img.shields.io/badge/React-18-61dafb)

---
## 🚀 Quick Start for Beginners

**Easiest Way to Run (For Kids/Non-Technical Users):**

1. Make sure [Node.js](https://nodejs.org) is installed
2. Download this project (see below)
3. **Double-click:** `START_RIVERALERT.bat`
4. Wait for browser to open automatically!

📝 See `HOW_TO_USE.txt` in the project folder for detailed instructions.

---
## � Getting Started

### Download this Project

**For Students/Beginners:**
1. Click the green **"Code"** button at the top of this page
2. Click **"Download ZIP"**
3. Extract the ZIP file to `C:\Users\User\`
4. Folder will be named `river_alert-main` - you can rename to `riveralert` if preferred
5. Follow the [QUICK_START.md](docs/QUICK_START.md) guide

**For Developers (using Git):**
```bash
git clone https://github.com/0xJape/river_alert.git
cd river_alert
```

**💡 Note:** Folder can be named `river_alert` or `riveralert` - just adjust paths in commands accordingly.

**Alternative:** Get the files from your instructor via USB drive or shared folder.

---

## �📚 Documentation for Students

**👉 START HERE:** Choose your documentation based on experience level:

| Document | For | Description |
|----------|-----|-------------|
| **[QUICK_START.md](docs/QUICK_START.md)** | 🚀 First-time users | Complete beginner guide from receiving files to running system |
| **[SETUP.md](docs/SETUP.md)** | 📖 Detailed reference | Full installation, configuration, and API documentation |
| **[CONFIGURATION.md](docs/CONFIGURATION.md)** | 📋 Pre-installation | Printable worksheet for planning your installation |
| **[TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** | 🔧 Problem solving | Comprehensive troubleshooting guide and solutions |

**New to this project?** Start with [QUICK_START.md](docs/QUICK_START.md) - it covers everything from scratch!

---

## 🎯 System Overview

### Hardware Components

**Node 1 - Upstream Station** (Barangay Ilian, Buhi)
- ESP32 microcontroller
- HC-SR04 ultrasonic sensor (GPIO 14/27)
- SIM800L GSM module for SMS alerts (GPIO 16/17)
- LED status indicator (GPIO 5)

**Node 2 - Downstream Station** (San Jose, Buhi)
- ESP32 microcontroller
- HC-SR04 ultrasonic sensor (GPIO 18/19)
- LED status indicator (GPIO 5)
- No SMS capability

### Software Stack

**Backend:**
- Node.js v22+ with experimental SQLite driver
- Express.js REST API
- Socket.io for real-time updates
- SQLite database with per-node tables

**Frontend:**
- React 18 with Vite
- Tailwind CSS styling
- Leaflet maps for geographic visualization
- Web Audio API for synthesized alert sounds

**Firmware:**
- Arduino framework for ESP32
- WiFi connectivity
- HTTP POST to server every 5 seconds
- Single-ping sensor reading with timeout handling

---

## ⚡ Quick Start

### 1. Install Node.js v22+
Download from: https://nodejs.org/

### 2. Start Server
```powershell
cd server
npm install
node --experimental-sqlite index.js
```

### 3. Start Frontend
```powershell
cd client
npm install
npm run dev
```

### 4. Configure & Upload ESP32 Firmware
Edit WiFi credentials and server IP in `.ino` files, then upload via Arduino IDE.

📖 **Full instructions:** [QUICK_START.md](docs/QUICK_START.md)

---

## 🏗️ Project Structure

```
riveralert/
├── 📄 README.md                    # This file
├── � docs/                        # Documentation folder
│   ├── QUICK_START.md              # 5-minute setup guide
│   ├── SETUP.md                    # Detailed setup documentation
│   ├── CONFIGURATION.md            # Pre-installation worksheet
│   └── TROUBLESHOOTING.md          # Common issues & solutions
│
├── 📁 server/                      # Node.js backend
│   ├── index.js                    # Express server
│   ├── database.js                 # SQLite schema
│   └── routes/                     # API endpoints
│
├── 📁 client/                      # React frontend
│   └── src/
│       ├── pages/                  # Dashboard, Map, Alerts, Readings
│       └── hooks/                  # useAlertSound, etc.
│
└── 📁 esp32/                       # ESP32 firmware
    ├── RiverAlert.ino              # Node 1 (with SMS)
    └── RiverAlert_Node2.ino        # Node 2 (no SMS)
```

---

## 🎚️ Water Level Thresholds

| Status | Range | Color | Alert |
|--------|-------|-------|-------|
| **Normal** | 0-79 cm | 🟢 Green | None |
| **Warning** | 80-119 cm | 🟡 Yellow | 3 beeps (880 Hz) |
| **Danger** | 120+ cm | 🔴 Red | Rising siren (600-1400 Hz) |

---

## 🔌 Hardware Wiring

### Node 1 Pinout
```
ESP32          HC-SR04
GPIO 14   →    Trig
GPIO 27   →    Echo

ESP32          SIM800L
GPIO 16   →    RX
GPIO 17   →    TX

ESP32          LED
GPIO 5    →    LED+ (with resistor)
```

### Node 2 Pinout
```
ESP32          HC-SR04
GPIO 18   →    Trig
GPIO 19   →    Echo

ESP32          LED
GPIO 5    →    LED+ (with resistor)
```

---

## ⚠️ Important Notes

1. **WiFi:** ESP32 only supports 2.4GHz networks (not 5GHz)
2. **Serial Monitor:** Use **115200 baud** (not 9600)
3. **Server Flag:** Must use `node --experimental-sqlite` for SQLite support
4. **LED Behavior:** LED on GPIO 5 is **constantly ON** when powered
5. **SIM800L Power:** Requires 3.7-4.2V, NOT 5V!
6. **Server Connection:** Can use IP address (e.g., 192.168.1.105) or Bonjour/mDNS hostname (e.g., jaypee.local)

---

## 🐛 Common Issues

| Problem | Quick Fix |
|---------|-----------|
| Serial Monitor gibberish | Set baud rate to **115200** |
| ESP32 won't connect | Check WiFi is 2.4GHz, verify credentials |
| No data on dashboard | Verify ESP32 server IP matches computer IP |
| Alert sounds silent | Click page first (browser autoplay policy) |
| Server won't start | Use `--experimental-sqlite` flag |

📖 **Full troubleshooting guide:** [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

---

## 📞 Support

**Documentation Files:**
- Quick Start: [QUICK_START.md](docs/QUICK_START.md)
- Detailed Setup: [SETUP.md](docs/SETUP.md)
- Configuration: [CONFIGURATION.md](docs/CONFIGURATION.md)
- Troubleshooting: [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

---

**Project:** RiverAlert Water Level Monitoring System  
**Location:** Buhi, Camarines Sur, Philippines  
**Last Updated:** March 7, 2026  
**Version:** 1.0 Student Handover Edition

---

### 🌟 Quick Links

- 🚀 [Get Started](docs/QUICK_START.md)
- 📖 [Full Setup Guide](docs/SETUP.md)
- 📋 [Configuration Worksheet](docs/CONFIGURATION.md)
- 🔧 [Troubleshooting](docs/TROUBLESHOOTING.md)
- 🌐 Dashboard: `http://localhost:5173`
- 🔌 API Server: `http://localhost:3001`

**Ready to begin? Start with [QUICK_START.md](docs/QUICK_START.md)!** 🎉
