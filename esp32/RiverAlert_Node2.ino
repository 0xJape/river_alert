#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>

// ─── WiFi Credentials ────────────────────────────────────────────────────────
const char* WIFI_SSID = "PLDTHOMEFIBRxSQ9R";
const char* WIFI_PASS = "GayoFamily@2025!";

// ─── Server Config ────────────────────────────────────────────────────────────
// Using Bonjour/mDNS hostname instead of IP address
const char* SERVER_IP   = "jaypee.local";
const int   SERVER_PORT = 3001;
const int   STATION_ID  = 2;          // ← Node 2 (Downstream)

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

  // Build server URL
  serverURL = "http://" + String(SERVER_IP) + ":" + String(SERVER_PORT) + "/api/esp32/data";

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
    postToServer(water_level, distance_cm);
  } else {
    WiFi.reconnect();
  }

  delay(5000);  // Send every 5 seconds
}

// ─── POST to RiverAlert Server ────────────────────────────────────────────────
void postToServer(float water_level, float distance_cm) {
  HTTPClient http;
  http.begin(serverURL);
  http.addHeader("Content-Type", "application/json");

  String body = "{\"station_id\":" + String(STATION_ID)
              + ",\"water_level_cm\":" + String(water_level, 2)
              + ",\"distance_cm\":" + String(distance_cm, 2) + "}";

  Serial.println("[HTTP] POST " + serverURL);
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


