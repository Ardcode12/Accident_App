/*
 * ============================================
 * Accident Alert Device — ESP8266
 * ============================================
 * 
 * This sketch:
 * 1. Connects to WiFi (phone hotspot)
 * 2. Registers with FastAPI backend
 * 3. Polls for accident alerts every 2 seconds
 * 4. Activates buzzer + LED when alert received
 * 5. Acknowledges the alert
 * 
 * WIRING:
 *   D5 (GPIO14) → Buzzer (+)
 *   D6 (GPIO12) → LED (+) via 220Ω resistor
 *   GND         → Buzzer (-) and LED (-)
 * 
 * BOARD: NodeMCU ESP8266 (or any ESP8266 board)
 * INSTALL: ESP8266 board package in Arduino IDE
 *   URL: http://arduino.esp8266.com/stable/package_esp8266com_index.json
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <ArduinoJson.h>  // Install: Arduino Library Manager → ArduinoJson

// ─── CONFIGURATION (CHANGE THESE!) ───
const char* WIFI_SSID     = "Arnald";     // Phone hotspot name
const char* WIFI_PASSWORD = "........";   // Phone hotspot password
const char* BACKEND_URL   = "http://10.217.39.35"; // Laptop IP on hotspot network
const int   BACKEND_PORT  = 8000;
const char* DEVICE_NAME   = "Roadside Unit 1";

// ─── PIN CONFIGURATION ───
const int BUZZER_PIN = D5;  // GPIO14
const int LED_PIN    = D6;  // GPIO12

// ─── TIMING ───
const unsigned long POLL_INTERVAL    = 2000;   // Poll every 2 seconds
const unsigned long ALERT_DURATION   = 10000;  // Buzzer/LED on for 10 seconds
const unsigned long HEARTBEAT_INTERVAL = 30000; // Heartbeat every 30 seconds

// ─── GLOBALS ───
WiFiClient wifiClient;
String deviceId;
unsigned long lastPollTime = 0;
unsigned long lastHeartbeatTime = 0;
bool isAlertActive = false;
unsigned long alertStartTime = 0;


void setup() {
    Serial.begin(115200);
    Serial.println("\n\n");
    Serial.println("========================================");
    Serial.println("  ACCIDENT ALERT DEVICE — ESP8266");
    Serial.println("========================================");

    // Setup pins
    pinMode(BUZZER_PIN, OUTPUT);
    pinMode(LED_PIN, OUTPUT);
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(LED_PIN, LOW);

    // Startup blink to confirm pins work
    Serial.println("Testing buzzer and LED...");
    digitalWrite(LED_PIN, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
    delay(200);
    digitalWrite(LED_PIN, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    delay(200);
    digitalWrite(LED_PIN, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
    delay(200);
    digitalWrite(LED_PIN, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    Serial.println("Pin test complete!");

    // Get unique device ID from chip
    deviceId = "ESP_" + String(ESP.getChipId(), HEX);
    Serial.println("Device ID: " + deviceId);

    // Connect to WiFi
    connectWiFi();

    // Register with backend
    registerDevice();
}


void loop() {
    unsigned long currentTime = millis();

    // Check WiFi connection
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("WiFi disconnected! Reconnecting...");
        connectWiFi();
        return;
    }

    // Handle active alert (buzzer/LED timing)
    if (isAlertActive) {
        if (currentTime - alertStartTime >= ALERT_DURATION) {
            // Alert duration expired, turn off
            digitalWrite(BUZZER_PIN, LOW);
            digitalWrite(LED_PIN, LOW);
            isAlertActive = false;
            Serial.println("Alert ended - buzzer/LED off");
        } else {
            // Blink LED during alert
            if ((currentTime / 250) % 2 == 0) {
                digitalWrite(LED_PIN, HIGH);
            } else {
                digitalWrite(LED_PIN, LOW);
            }
        }
    }

    // Poll for pending alerts
    if (currentTime - lastPollTime >= POLL_INTERVAL) {
        lastPollTime = currentTime;
        pollForAlerts();
    }

    // Send heartbeat
    if (currentTime - lastHeartbeatTime >= HEARTBEAT_INTERVAL) {
        lastHeartbeatTime = currentTime;
        sendHeartbeat();
    }
}


// ─── WiFi Connection ───
void connectWiFi() {
    Serial.print("Connecting to WiFi: ");
    Serial.println(WIFI_SSID);

    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    WiFi.setAutoReconnect(true);

    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 30) {
        delay(500);
        Serial.print(".");
        attempts++;
    }

    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("\n✅ WiFi Connected!");
        Serial.print("   IP Address: ");
        Serial.println(WiFi.localIP());

        // Success blink
        for (int i = 0; i < 3; i++) {
            digitalWrite(LED_PIN, HIGH);
            delay(100);
            digitalWrite(LED_PIN, LOW);
            delay(100);
        }
    } else {
        Serial.println("\n❌ WiFi connection failed! Will retry...");
        delay(5000);
        ESP.restart();
    }
}


// ─── Register Device with Backend ───
void registerDevice() {
    Serial.println("Registering device with backend...");

    HTTPClient http;
    String url = String(BACKEND_URL) + ":" + String(BACKEND_PORT) + "/api/devices/register";
    
    http.begin(wifiClient, url);
    http.addHeader("Content-Type", "application/json");

    // Build JSON payload
    StaticJsonDocument<256> doc;
    doc["device_id"] = deviceId;
    doc["device_type"] = "ESP8266";
    doc["name"] = DEVICE_NAME;

    String payload;
    serializeJson(doc, payload);

    int httpCode = http.POST(payload);

    if (httpCode == 200) {
        Serial.println("✅ Device registered successfully!");
        String response = http.getString();
        Serial.println("   Response: " + response);
    } else {
        Serial.print("⚠️ Registration failed (HTTP ");
        Serial.print(httpCode);
        Serial.println("). Will retry on next heartbeat.");
        if (httpCode > 0) {
            Serial.println("   Response: " + http.getString());
        }
    }

    http.end();
}


// ─── Poll for Pending Alerts ───
void pollForAlerts() {
    HTTPClient http;
    String url = String(BACKEND_URL) + ":" + String(BACKEND_PORT) + "/api/esp/pending";
    
    http.begin(wifiClient, url);
    int httpCode = http.GET();

    if (httpCode == 200) {
        String response = http.getString();
        
        // Parse JSON array
        DynamicJsonDocument doc(2048);
        DeserializationError error = deserializeJson(doc, response);

        if (!error && doc.is<JsonArray>()) {
            JsonArray alerts = doc.as<JsonArray>();

            if (alerts.size() > 0) {
                Serial.println("🚨 ALERT RECEIVED!");
                
                // Process first unacknowledged alert
                JsonObject alert = alerts[0];
                int alertId = alert["id"];
                const char* severity = alert["severity"];
                const char* message = alert["message"];
                float confidence = alert["ml_confidence"] | 0.0;

                Serial.print("   Alert ID: ");
                Serial.println(alertId);
                Serial.print("   Severity: ");
                Serial.println(severity);
                Serial.print("   Message: ");
                Serial.println(message);
                Serial.print("   ML Confidence: ");
                Serial.print(confidence * 100);
                Serial.println("%");

                // Activate buzzer and LED
                activateAlert();

                // Acknowledge the alert
                acknowledgeAlert(alertId);
            }
        }
    } else if (httpCode < 0) {
        Serial.print("Poll error: ");
        Serial.println(http.errorToString(httpCode));
    }

    http.end();
}


// ─── Activate Buzzer and LED ───
void activateAlert() {
    Serial.println("🔔 ACTIVATING BUZZER AND LED!");
    
    isAlertActive = true;
    alertStartTime = millis();
    
    // Turn on buzzer and LED
    digitalWrite(BUZZER_PIN, HIGH);
    digitalWrite(LED_PIN, HIGH);
}


// ─── Acknowledge Alert ───
void acknowledgeAlert(int alertId) {
    HTTPClient http;
    String url = String(BACKEND_URL) + ":" + String(BACKEND_PORT) + "/api/esp/ack/" + String(alertId);
    
    http.begin(wifiClient, url);
    http.addHeader("Content-Type", "application/json");
    
    int httpCode = http.POST("{}");

    if (httpCode == 200) {
        Serial.println("✅ Alert acknowledged!");
    } else {
        Serial.print("⚠️ Acknowledge failed (HTTP ");
        Serial.print(httpCode);
        Serial.println(")");
    }

    http.end();
}


// ─── Send Heartbeat ───
void sendHeartbeat() {
    HTTPClient http;
    String url = String(BACKEND_URL) + ":" + String(BACKEND_PORT) + "/api/devices/" + deviceId + "/heartbeat";
    
    http.begin(wifiClient, url);
    http.addHeader("Content-Type", "application/json");
    
    int httpCode = http.POST("{}");

    if (httpCode == 200) {
        Serial.println("💓 Heartbeat sent");
    } else if (httpCode == 404) {
        // Device not found, re-register
        Serial.println("Device not found, re-registering...");
        registerDevice();
    }

    http.end();
}
