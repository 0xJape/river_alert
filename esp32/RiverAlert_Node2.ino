#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ESPmDNS.h>

// ─── WiFi Credentials ────────────────────────────────────────────────────────
const char* WIFI_SSID = "Riveralert";
const char* WIFI_PASS = "";

// ─── Server Config ────────────────────────────────────────────────────────────
// mDNS service discovery - will automatically find "riveralert-server.local"
const char* MDNS_SERVICE = "riveralert-server";  // Server hostname
const int   SERVER_PORT  = 3001;
const int   STATION_ID   = 2;

// Server IP (will be resolved via mDNS)
String serverIP = "";  // Discovered dynamically

// Full POST URL
String serverURL;

// ─── Sensor Height ────────────────────────────────────────────────────────────
// Distance from the sensor mount to the riverbed/zero point (cm).
// water_level_cm = SENSOR_HEIGHT - measured_distance
// ⚠️  Set this to the ACTUAL height of the sensor above the dry riverbed!
// e.g. if sensor is 200 cm above the riverbed floor, set to 200.0
const float SENSOR_HEIGHT = 200.0;  // cm — ADJUST TO YOUR INSTALLATION

// ─── HC-SR04 Pins ─────────────────────────────────────────────────────────────
const int trigPin = 18;
const int echoPin = 19;

// ─── LED Pin (Status Indicator) ───────────────────────────────────────────────
const int ledPin = 5;

// ─── Thresholds (mirror DB settings for Station 2) ────────────────────────────
const float WARNING_CM = 80.0;
const float DANGER_CM  = 120.0;

// ─── SETUP ────────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);

  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, HIGH);  // LED always on when powered

  delay(2000);

  // Connect WiFi
  Serial.println("\n[WiFi] Connecting to " + String(WIFI_SSID));
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  int tries = 0;
  while (WiFi.status() != WL_CONNECTED && tries < 20) {
    delay(500);
    Serial.print(".");
    tries++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Connected! IP: " + WiFi.localIP().toString());
    
    // Start mDNS
    if (!MDNS.begin("riveralert-node2")) {
      Serial.println("[mDNS] Failed to start");
    } else {
      Serial.println("[mDNS] Started as riveralert-node2.local");
    }
    
    // Discover server via mDNS
    Serial.println("[mDNS] Looking for " + String(MDNS_SERVICE) + ".local...");
    IPAddress serverIPAddr = MDNS.queryHost(MDNS_SERVICE);
    
    if (serverIPAddr.toString() != "0.0.0.0") {
      serverIP = serverIPAddr.toString();
      Serial.println("[mDNS] Found server at: " + serverIP);
    } else {
      Serial.println("[mDNS] Server not found, will retry in loop");
    }
    
  } else {
    Serial.println("\n[WiFi] Failed. Will retry in loop.");
  }

  Serial.println("[Ready] NODE 2 DOWNSTREAM");
}

// ─── LOOP ─────────────────────────────────────────────────────────────────────
void loop() {
  float distance_cm = readDistance();
  float water_level = SENSOR_HEIGHT - distance_cm;

  // Apply calibration offset for Node 2
  water_level = water_level - 40.0;

  // Clamp negative values
  if (water_level < 0) water_level = 0;

  // Determine status label for display
  const char* statusLabel = "NORMAL";
  if      (water_level >= DANGER_CM)  statusLabel = "!!! DANGER !!!";
  else if (water_level >= WARNING_CM) statusLabel = ">> WARNING <<";

  // ── Serial Monitor readout ─────────────────────────────────────────
  Serial.println("\n┌─────────────────────────────────────────┐");
  Serial.println(  "│  RiverAlert — Node 2  (Downstream)      │");
  Serial.println(  "├─────────────────────────────────────────┤");
  Serial.printf(   "│  Distance   : %6.1f cm                  │\n", distance_cm);
  Serial.printf(   "│  Water Level: %6.1f cm                  │\n", water_level);
  Serial.printf(   "│  Status     : %-28s │\n", statusLabel);
  Serial.printf(   "│  Uptime     : %lu s                     │\n", millis() / 1000);
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf( "│  WiFi RSSI  : %d dBm                    │\n", WiFi.RSSI());
  } else {
    Serial.println("│  WiFi       : OFFLINE (reconnecting...)  │");
  }
  Serial.println(  "└─────────────────────────────────────────┘");

  // ── Send to server ──────────────────────────────────────────
  if (WiFi.status() == WL_CONNECTED) {
    // Re-discover server if not found yet
    if (serverIP == "" || serverIP == "0.0.0.0") {
      Serial.println("[mDNS] Retrying server discovery...");
      IPAddress serverIPAddr = MDNS.queryHost(MDNS_SERVICE);
      if (serverIPAddr.toString() != "0.0.0.0") {
        serverIP = serverIPAddr.toString();
        Serial.println("[mDNS] Found server at: " + serverIP);
      }
    }
    
    if (serverIP != "" && serverIP != "0.0.0.0") {
      postToServer(water_level, distance_cm);
    } else {
      Serial.println("[Error] Server IP not resolved yet");
    }
  } else {
    WiFi.reconnect();
  }

  delay(5000);  // Send every 5 seconds
}

// ─── POST to RiverAlert Server ────────────────────────────────────────────────
void postToServer(float water_level, float distance_cm) {
  // Build URL dynamically with discovered IP
  String url = "http://" + serverIP + ":" + String(SERVER_PORT) + "/api/esp32/data";
  
  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String body = "{\"station_id\":" + String(STATION_ID)
              + ",\"water_level_cm\":" + String(water_level, 2)
              + ",\"distance_cm\":" + String(distance_cm, 2) + "}";

  Serial.println("[HTTP] POST " + url);
  Serial.println("[HTTP] Body: " + body);

  int httpCode = http.POST(body);

  if (httpCode == 201) {
    Serial.println("[HTTP] 201 Created — reading saved.");
  } else if (httpCode > 0) {
    Serial.printf("[HTTP] %d — %s\n", httpCode, http.getString().c_str());
  } else {
    Serial.printf("[HTTP] Error: %s\n", http.errorToString(httpCode).c_str());
  }
  http.end();
}

// ─── Ultrasonic Distance ──────────────────────────────────────────────────────
float readDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);  // 30ms timeout
  if (duration == 0) return SENSOR_HEIGHT;         // return max if no echo

  return (duration * 0.0343f) / 2.0f;
}


