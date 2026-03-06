# RiverAlert Configuration Worksheet

**Fill this out BEFORE uploading code to ESP32 nodes!**

---

## 📋 Network Configuration

### WiFi Details
```
WiFi Network Name (SSID): _________________________________

WiFi Password: ____________________________________________

WiFi Frequency: ☐ 2.4GHz (required)  ☐ 5GHz (won't work!)
```

### Server Computer
```powershell
# Run this command to find your IP:
ipconfig
```
```
Computer IPv4 Address: ____________________________________
(Example: 192.168.1.105)

Computer Name (if using Bonjour/mDNS): ____________________
(Example: jaypee.local)

Note: Using Bonjour/mDNS hostname (like "jaypee.local") is more
reliable than IP address if your router assigns dynamic IPs.
```

---

## 📏 Physical Installation Measurements

### Node 1 - Upstream Station

**Location:** Barangay Ilian, Buhi, Camarines Sur  
**Coordinates:** 13.4317, 123.5205

#### Sensor Mounting Height
Measure from sensor to dry riverbed bottom:
```
       Sensor (HC-SR04)
            |
            | ← Measure this distance
            |
    ==================== (Dry riverbed)
```
```
Sensor Height: _____________ cm  (Current default: 150 cm)
```

#### Pin Connections (✓ when connected):
- [ ] HC-SR04 Trig → GPIO 14
- [ ] HC-SR04 Echo → GPIO 27
- [ ] HC-SR04 VCC → 5V
- [ ] HC-SR04 GND → GND
- [ ] LED → GPIO 5
- [ ] SIM800L RX → GPIO 16
- [ ] SIM800L TX → GPIO 17
- [ ] SIM800L Power → 3.7-4.2V (separate supply!)

### Node 2 - Downstream Station

**Location:** San Jose, Buhi, Camarines Sur  
**Coordinates:** 13.4298, 123.5178

#### Sensor Mounting Height
```
Sensor Height: _____________ cm  (Current default: 200 cm)
```

#### Pin Connections (✓ when connected):
- [ ] HC-SR04 Trig → GPIO 18
- [ ] HC-SR04 Echo → GPIO 19
- [ ] HC-SR04 VCC → 5V
- [ ] HC-SR04 GND → GND
- [ ] LED → GPIO 5

---

## 📱 SMS Configuration (Node 1 Only)

```
Alert Phone Number: +63 ___ ___ ____

Format: +63XXXXXXXXXX (Philippine mobile number)
Example: +639171234567
```

**SIM Card Verification:**
- [ ] SIM card inserted in SIM800L
- [ ] SIM card has load/credits
- [ ] SIM card tested in phone (can send SMS)
- [ ] PIN lock disabled on SIM card

---

## 🎯 Water Level Thresholds

### Current Settings (can customize later):
```
Normal Level:    0 - 79 cm (Green)
Warning Level:   80 - 119 cm (Yellow, 3 beeps)
Danger Level:    120+ cm (Red, siren)
```

### Customize if needed:
```
Warning Threshold: _____________ cm  (Default: 80)
Danger Threshold:  _____________ cm  (Default: 120)
```

**To change:** Edit these lines in ESP32 code:
```cpp
const float WARNING_CM = 80.0;   // Line 30-31
const float DANGER_CM  = 120.0;
```

---

## ✅ Pre-Upload Checklist

### Node 1 Configuration (RiverAlert.ino)

- [ ] WIFI_SSID updated (line 6)
- [ ] WIFI_PASS updated (line 7)
- [ ] SERVER_IP updated (line 11)
- [ ] SENSOR_HEIGHT updated (line 22)
- [ ] PHONE_NUMBER updated (line 36)
- [ ] WARNING_CM/DANGER_CM adjusted if needed (line 30-31)
- [ ] All pins wired correctly
- [ ] Board selected: ESP32 Dev Module
- [ ] Correct COM port selected
- [ ] Upload successful
- [ ] Serial Monitor at 115200 baud

### Node 2 Configuration (RiverAlert_Node2.ino)

- [ ] WIFI_SSID updated (line 6)
- [ ] WIFI_PASS updated (line 7)
- [ ] SERVER_IP updated (line 10)
- [ ] SENSOR_HEIGHT updated (line 21)
- [ ] WARNING_CM/DANGER_CM adjusted if needed (line 30-31)
- [ ] All pins wired correctly
- [ ] Board selected: ESP32 Dev Module
- [ ] Correct COM port selected
- [ ] Upload successful
- [ ] Serial Monitor at 115200 baud

---

## 🧪 Testing Checklist

### Server Test
```powershell
cd c:\Users\User\riveralert\server
node --experimental-sqlite index.js
```
- [ ] Server starts without errors
- [ ] "Server listening on port 3001" message appears
- [ ] Database initialized successfully
- [ ] Navigate to `http://localhost:3001/api/stations` shows JSON

### Frontend Test
```powershell
cd c:\Users\User\riveralert\client
npm run dev
```
- [ ] Frontend starts without errors
- [ ] Navigate to `http://localhost:5173`
- [ ] Dashboard loads without errors
- [ ] No red errors in browser console (F12)

### Node 1 Test
- [ ] Serial Monitor shows WiFi connection
- [ ] Serial Monitor shows "Connected! IP: ..."
- [ ] Serial Monitor shows water level readings
- [ ] Serial Monitor shows "201 Created — reading saved"
- [ ] LED on GPIO 5 is ON
- [ ] Data appears on dashboard

### Node 2 Test
- [ ] Serial Monitor shows WiFi connection
- [ ] Serial Monitor shows "Connected! IP: ..."
- [ ] Serial Monitor shows water level readings
- [ ] Serial Monitor shows "201 Created — reading saved"
- [ ] LED on GPIO 5 is ON
- [ ] Data appears on dashboard

### Real-time Updates Test
- [ ] Dashboard updates every 5 seconds
- [ ] Map markers update in real-time
- [ ] Alert sounds play when threshold exceeded
- [ ] Charts show historical data

---

## 📝 Notes & Observations

**Installation Date:** _____/_____/_________

**Installed By:** _________________________________________

**Issues Encountered:**
```
_________________________________________________________________

_________________________________________________________________

_________________________________________________________________
```

**Solutions Applied:**
```
_________________________________________________________________

_________________________________________________________________

_________________________________________________________________
```

**Additional Configuration:**
```
_________________________________________________________________

_________________________________________________________________

_________________________________________________________________
```

---

## 🔄 Configuration Code Snippets

Copy these with YOUR values filled in:

### Node 1 (Lines to update in RiverAlert.ino):
```cpp
// Line 6-7
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// Line 11 (Using Bonjour/mDNS hostname)
const char* SERVER_IP = "jaypee.local";  // or use IP: "192.168.1.XXX"

// Line 22
const float SENSOR_HEIGHT = 150.0;  // YOUR_HEIGHT_HERE

// Line 30-31
const float WARNING_CM = 80.0;   // CUSTOMIZE_IF_NEEDED
const float DANGER_CM  = 120.0;  // CUSTOMIZE_IF_NEEDED

// Line 36
const String PHONE_NUMBER = "+63XXXXXXXXXX";
```

### Node 2 (Lines to update in RiverAlert_Node2.ino):
```cpp
// Line 6-7
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// Line 10 (Using Bonjour/mDNS hostname)
const char* SERVER_IP = "jaypee.local";  // or use IP: "192.168.1.XXX"

// Line 21
const float SENSOR_HEIGHT = 200.0;  // YOUR_HEIGHT_HERE

// Line 30-31
const float WARNING_CM = 80.0;   // CUSTOMIZE_IF_NEEDED
const float DANGER_CM  = 120.0;  // CUSTOMIZE_IF_NEEDED
```

---

## 📞 Support Contacts

**Project Owner:** _________________________________________

**Contact Number:** _________________________________________

**Email:** ____________________________________________________

**Backup Contact:** ________________________________________

---

**Print this worksheet and keep it with your project documentation!**
