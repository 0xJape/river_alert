# ESP32 mDNS Setup Guide

## 🎯 What Changed

The ESP32 nodes now use **mDNS (Bonjour)** to automatically discover the server on your network. No more hardcoding IP addresses!

## 📋 Requirements

### Server Laptop Setup

The server laptop must be named **"riveralert-server"** for automatic discovery to work.

#### Option 1: Change Windows Hostname (Recommended)

1. Press `Win + X` → **System**
2. Click **Rename this PC**
3. Enter: `riveralert-server`
4. Restart the laptop

After reboot, the laptop will be discoverable as `riveralert-server.local`

#### Option 2: Use Your Existing Hostname

If you don't want to rename the laptop:

**Update both ESP32 files:**

In `RiverAlert.ino` and `RiverAlert_Node2.ino`, change this line:

```cpp
const char* MDNS_SERVICE = "riveralert-server";  // ← Change to your hostname
```

To your actual hostname (check with `hostname` command in PowerShell):

```cpp
const char* MDNS_SERVICE = "alexis";  // ← Your actual hostname
```

Then re-upload the code to both ESP32 boards.

## 🚀 How It Works

1. **ESP32 starts** → Connects to WiFi
2. **mDNS query** → Looks for "riveralert-server.local"
3. **Server found** → Gets IP address automatically
4. **Sends data** → Posts readings to discovered server

## 🔍 Troubleshooting

### ESP32 Serial Monitor shows "Server not found"

**Check:**
- Is the server laptop on and running the RiverAlert server?
- Are both devices on the same WiFi network (Riveralert)?
- Is Windows hostname set to "riveralert-server"?

**Test on server laptop:**
```powershell
hostname
# Should show: riveralert-server
```

### Fallback to IP Address

If mDNS doesn't work on your network, you can still use the old method:

```cpp
// In both .ino files, change to:
String serverIP = "192.168.1.100";  // Your server's static IP

// And comment out the mDNS discovery in setup()
```

## ✅ Benefits

- ✓ No need to find IP address every time
- ✓ Works even if server IP changes
- ✓ Easier for non-technical users
- ✓ Automatic reconnection if server restarts
- ✓ More reliable on networks with DHCP

## 📝 Node Hostnames

Each node advertises itself as:
- **Node 1 (Upstream)**: `riveralert-node1.local`
- **Node 2 (Downstream)**: `riveralert-node2.local`

You can ping them from the server laptop to verify:
```powershell
ping riveralert-node1.local
ping riveralert-node2.local
```

## 🎓 For Students

**Simple version:**

1. Make sure server laptop is named `riveralert-server`
2. Upload the new code to ESP32
3. Both will find each other automatically!

No IP addresses to remember! 🎉
