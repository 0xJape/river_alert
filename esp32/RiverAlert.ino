#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <HardwareSerial.h>

// ─── WiFi Credentials ────────────────────────────────────────────────────────
const char* WIFI_SSID = "PLDTHOMEFIBRxSQ9R";
const char* WIFI_PASS = "GayoFamily@2025!";

// ─── Server Config ────────────────────────────────────────────────────────────
// Using Bonjour/mDNS hostname instead of IP address
const char* SERVER_IP   = "jaypee.local";
const int   SERVER_PORT = 3001;
const int   STATION_ID  = 1;

// Full POST URL
String serverURL;

// ─── Sensor Height ────────────────────────────────────────────────────────────
// Distance from the sensor to the riverbed/zero point (cm).
// water_level_cm = SENSOR_HEIGHT - measured_distance
const float SENSOR_HEIGHT = 150.0;  // cm — adjust to your installation

// ─── HC-SR04 Pins ─────────────────────────────────────────────────────────────
const int trigPin = 14;
const int echoPin = 27;

// ─── LED ──────────────────────────────────────────────────────────────────────
// Normal  → OFF
// Warning → Solid ON
// Danger  → Rapid blink
const int ledPin = 5;

// ─── SIM800L ──────────────────────────────────────────────────────────────────
HardwareSerial sim800(2);         // UART2
const int simRX = 16;
const int simTX = 17;

const String PHONE_NUMBER = "+639624206885";

// ─── Thresholds (mirror your DB settings) ─────────────────────────────────────
const float WARNING_CM = 80.0;
const float DANGER_CM  = 120.0;

// ─── State ────────────────────────────────────────────────────────────────────
bool smsSent_warning = false;
bool smsSent_danger  = false;

// ─── SETUP ────────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  sim800.begin(9600, SERIAL_8N1, simRX, simTX);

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
    Serial.println("\n[WiFi] Failed. Will retry in loop. SMS still active.");
  }

  // Init SIM800L
  delay(3000);
  sendAT("AT");
  sendAT("AT+CMGF=1");  // SMS text mode
  Serial.println("[SIM800L] Ready.");
}

// ─── LOOP ─────────────────────────────────────────────────────────────────────
void loop() {
  float distance_cm  = readDistance();
  float water_level  = SENSOR_HEIGHT - distance_cm;

  // Clamp negative values
  if (water_level < 0) water_level = 0;

  Serial.printf("[Sensor] Distance: %.1f cm  |  Water Level: %.1f cm\n", distance_cm, water_level);

  // ── Send to server ──────────────────────────────────────────────────────────
  if (WiFi.status() == WL_CONNECTED) {
    postToServer(water_level, distance_cm);
  } else {
    Serial.println("[WiFi] Offline - attempting reconnect...");
    WiFi.reconnect();
  }

  // ── SMS Alerts ──────────────────────────────────────────────────────────────
  if (water_level >= DANGER_CM && !smsSent_danger) {
    String msg = "DANGER ALERT: Water level at Station " + String(STATION_ID)
               + " is " + String(water_level, 1) + "cm! Possible flooding. Evacuate immediately!";
    sendSMS(msg);
    smsSent_danger  = true;
    smsSent_warning = true;

  } else if (water_level >= WARNING_CM && water_level < DANGER_CM && !smsSent_warning) {
    String msg = "WARNING: Water level at Station " + String(STATION_ID)
               + " reached " + String(water_level, 1) + "cm. Monitor closely.";
    sendSMS(msg);
    smsSent_warning = true;
  }

  // Reset SMS flags when levels drop back to safe
  if (water_level < WARNING_CM - 10) {
    smsSent_warning = false;
    smsSent_danger  = false;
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

  int httpCode = http.POST(body);

  if (httpCode == 201) {
    Serial.println("[HTTP] Data sent successfully.");
  } else if (httpCode > 0) {
    Serial.printf("[HTTP] Response: %d\n", httpCode);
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

// ─── SIM800L SMS ──────────────────────────────────────────────────────────────
void sendSMS(String message) {
  Serial.println("[SMS] Sending: " + message);
  sim800.print("AT+CMGS=\"");
  sim800.print(PHONE_NUMBER);
  sim800.println("\"");
  delay(500);
  sim800.print(message);
  delay(500);
  sim800.write(26);  // CTRL+Z
  delay(3000);
  Serial.println("[SMS] Sent!");
}

void sendAT(String cmd) {
  sim800.println(cmd);
  delay(500);
  while (sim800.available()) {
    Serial.write(sim800.read());
  }
}
