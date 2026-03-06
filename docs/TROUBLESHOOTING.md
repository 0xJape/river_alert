# RiverAlert Troubleshooting Checklist

## 🔍 Pre-Flight Checklist

Before reporting issues, verify:

- [ ] Node.js version 22+ installed (`node --version`)
- [ ] Server running with `--experimental-sqlite` flag
- [ ] Frontend `npm install` completed without errors
- [ ] ESP32 WiFi credentials match your network
- [ ] ESP32 server IP matches your computer's IP
- [ ] Serial Monitor set to **115200 baud** (NOT 9600)
- [ ] ESP32 and computer on same WiFi network
- [ ] Firewall not blocking port 3001

---

## 🖥️ Server Issues

### ❌ Server won't start
```powershell
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Kill blocking process (replace PID with actual number)
Stop-Process -Id [PID] -Force

# Restart server
cd c:\Users\User\riveralert\server
node --experimental-sqlite index.js
```

### ❌ "Cannot find module" errors
```powershell
cd server
rm -r node_modules
npm install
```

### ❌ Database errors
```powershell
# Backup and reset database
cd server
cp riveralert.db riveralert.db.backup
rm riveralert.db
node --experimental-sqlite index.js
```

---

## 🌐 Frontend Issues

### ❌ Frontend won't start
```powershell
cd client
rm -r node_modules
rm package-lock.json
npm cache clean --force
npm install
npm run dev
```

### ❌ Page loads but shows "No stations found"
- Check server is running: `http://localhost:3001/api/stations`
- Verify database was initialized correctly
- Check browser console (F12) for errors

### ❌ Alert sounds not playing
1. Click anywhere on the page first (browser autoplay policy)
2. Check browser console for "AudioContext" errors
3. Unmute alerts if previously muted
4. Try refreshing the page

---

## 📡 ESP32 Connection Issues

### ❌ ESP32 won't connect to WiFi

**Check WiFi frequency:**
```
ESP32 only supports 2.4GHz WiFi (NOT 5GHz)
```

**Verify credentials in code:**
```cpp
const char* WIFI_SSID = "YOUR_WIFI_NAME";  // Must match exactly
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";  // Case sensitive
```

**Serial Monitor output to look for:**
```
[WiFi] Connecting to YOUR_WIFI_NAME
..........
[WiFi] Connected! IP: 192.168.1.XXX
```

**If stuck on dots:**
- Wrong password
- Wrong SSID
- 5GHz WiFi (change router to 2.4GHz)
- ESP32 too far from router

### ❌ ESP32 connects to WiFi but no data appears

**1. Verify server IP is correct:**
```powershell
# On your computer, run:
ipconfig

# Look for IPv4 Address, example: 192.168.1.105
# Update ESP32 code to match:
const char* SERVER_IP = "192.168.1.105";
```

**2. Check server is accessible from network:**
```powershell
# From another device on same network:
curl http://YOUR_IP:3001/api/stations

# Should return JSON with station data
```

**3. Check ESP32 Serial Monitor:**
```
[HTTP] POST http://YOUR_IP:3001/api/esp32/data
[HTTP] Body: {"station_id":1,"water_level_cm":45.50,"distance_cm":104.50}
[HTTP] 201 Created — reading saved.
```

**If you see errors:**
- `Connection refused` → Server not running
- `Connection timeout` → Wrong IP address
- `400 Bad Request` → Check JSON format
- `500 Server error` → Check server logs

---

## 🔊 Sensor Reading Issues

### ❌ Sensor shows exactly 0 cm constantly

**Cause:** Sensor timeout (no object detected)

**Check:**
- [ ] HC-SR04 wiring correct (VCC, GND, Trig, Echo)
- [ ] Object within sensor range (2-400cm)
- [ ] SENSOR_HEIGHT value set correctly

**How it works:**
```cpp
// If sensor times out, returns SENSOR_HEIGHT
// water_level = SENSOR_HEIGHT - SENSOR_HEIGHT = 0
```

### ❌ Erratic readings or random spikes

**Solution:** Sensor or wiring issue
- Check loose connections
- Ensure stable power supply
- Verify sensor is mounted firmly
- Check for electrical interference

### ❌ Serial Monitor shows gibberish

**Baud rate mismatch!**
```
ESP32 code uses 115200 baud
Set Serial Monitor dropdown to 115200
```

---

## 🗺️ Map & Dashboard Issues

### ❌ Map doesn't update in real-time

- Check Socket.io connection (browser console)
- Verify server WebSocket is running
- Refresh page to reconnect

### ❌ Charts not showing data

- Check date range filter
- Ensure readings exist in database
- Verify station_id is correct (1 or 2)

### ❌ "Resolve Alert" button not working

- Check alert is not already resolved
- Verify alert ID exists
- Check browser console for API errors

---

## 🔋 Hardware Checks

### ESP32 LED Behavior

**Expected:** LED on GPIO 5 is **constantly ON** when powered

**If LED is OFF:**
- Check GPIO 5 wiring
- Verify pinMode and digitalWrite in code
- Test with simple blink sketch

### HC-SR04 Ultrasonic Sensor

**Test with multimeter:**
- VCC: 5V
- GND: 0V
- Trig: Pulses when reading
- Echo: Pulses in response

**Range limits:**
- Minimum: 2 cm
- Maximum: 400 cm
- Beam angle: ~15°

### SIM800L (Node 1 Only)

**Power requirements:**
- 3.7-4.2V (NOT 5V!)
- Peak current: 2A
- Use separate power supply or buck converter

**AT command test:**
```cpp
// In Serial Monitor, should see:
AT
OK

AT+CSQ
+CSQ: 15,0  // Signal quality (15+ is good)
OK
```

---

## 📊 Database Queries (Advanced)

**Access database directly:**
```powershell
cd server
sqlite3 riveralert.db
```

**Useful queries:**
```sql
-- Check all stations
SELECT * FROM stations;

-- Count Node 1 readings
SELECT COUNT(*) FROM node1_readings;

-- Count Node 2 readings
SELECT COUNT(*) FROM node2_readings;

-- Recent Node 1 readings
SELECT * FROM node1_readings ORDER BY timestamp DESC LIMIT 10;

-- Active alerts
SELECT * FROM node1_alerts WHERE resolved_at IS NULL;
SELECT * FROM node2_alerts WHERE resolved_at IS NULL;

-- Exit
.quit
```

---

## 🆘 Emergency Reset

**If everything is broken:**

```powershell
# 1. Stop all processes
Stop-Process -Name node -ErrorAction SilentlyContinue

# 2. Clean server
cd c:\Users\User\riveralert\server
rm -r node_modules
rm riveralert.db
npm install
node --experimental-sqlite index.js

# 3. Clean client (new terminal)
cd c:\Users\User\riveralert\client
rm -r node_modules
npm cache clean --force
npm install
npm run dev

# 4. Re-upload ESP32 firmware with correct settings
```

---

## 📞 Still Stuck?

**Information to collect before asking for help:**

1. **Server logs:** Copy server terminal output
2. **ESP32 Serial Monitor:** Copy full output at 115200 baud
3. **Browser console:** (F12) → Console tab → Copy errors
4. **System info:**
   ```powershell
   node --version
   ipconfig
   netstat -ano | findstr :3001
   netstat -ano | findstr :5173
   ```

5. **What you tried:** List troubleshooting steps already attempted

---

## ✅ Success Indicators

**Everything is working when you see:**

### Server Terminal:
```
Server listening on port 3001
Database initialized successfully
```

### ESP32 Serial Monitor:
```
[WiFi] Connected! IP: 192.168.1.XXX
[HTTP] POST http://192.168.1.105:3001/api/esp32/data
[HTTP] 201 Created — reading saved.
```

### Browser Dashboard:
- Both station cards show current water levels
- Charts display data points
- Socket.io connected (check Network tab)
- No console errors (F12)

### Map View:
- Both markers visible at correct coordinates
- Markers update color based on status
- Click marker shows current data

---

**Last Updated:** March 7, 2026  
**Quick Start Guide:** [QUICK_START.md](QUICK_START.md)  
**Full Documentation:** [SETUP.md](SETUP.md)
