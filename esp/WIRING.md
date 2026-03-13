# ESP8266 Wiring Guide — Accident Alert Device

## Components Needed

| Component           | Quantity | Notes                            |
|---------------------|----------|----------------------------------|
| ESP8266 (NodeMCU)   | 1        | Any ESP8266 board works          |
| Active Buzzer       | 1        | 3.3V compatible                  |
| LED (Red)           | 1        | Standard 5mm LED                 |
| 220Ω Resistor       | 1        | For LED current limiting         |
| Breadboard          | 1        | For prototyping                  |
| Jumper Wires        | 4-5      | Male-to-male                     |
| Micro USB Cable     | 1        | For power and programming        |

## Wiring Diagram

```
    ESP8266 (NodeMCU)
    ┌──────────────────┐
    │                  │
    │  D5 (GPIO14) ────┼──── Buzzer (+)
    │                  │       │
    │                  │     Buzzer (-)
    │                  │       │
    │  D6 (GPIO12) ────┼──── 220Ω ──── LED (+) (long leg)
    │                  │                  │
    │                  │               LED (-) (short leg)
    │                  │                  │
    │  GND ────────────┼──────────────────┴──── GND (common)
    │                  │
    │  3V3             │  ← Powers the board (via USB)
    │                  │
    └──────────────────┘
```

## Pin Connections

| ESP8266 Pin   | GPIO   | Connects To              |
|---------------|--------|--------------------------|
| D5            | GPIO14 | Buzzer positive (+)      |
| D6            | GPIO12 | LED positive (+) via 220Ω|
| GND           | GND    | Buzzer (-) and LED (-)   |

## Setup Instructions

### 1. Arduino IDE Setup

1. Open **Arduino IDE**
2. Go to **File → Preferences**
3. Add this URL to "Additional Board Manager URLs":
   ```
   http://arduino.esp8266.com/stable/package_esp8266com_index.json
   ```
4. Go to **Tools → Board → Board Manager**
5. Search **"ESP8266"** and install **"esp8266 by ESP8266 Community"**
6. Go to **Tools → Manage Libraries**
7. Search and install **"ArduinoJson"** by Benoit Blanchon (version 6.x)

### 2. Configure the Sketch

Open `accident_alert.ino` and change these lines:

```cpp
const char* WIFI_SSID     = "YourPhoneHotspot";     // ← Your phone's hotspot name
const char* WIFI_PASSWORD = "YourHotspotPassword";   // ← Your phone's hotspot password
const char* BACKEND_URL   = "http://192.168.43.100"; // ← Your laptop's IP address
```

**To find your laptop's IP on the hotspot:**
```bash
# Linux
ip addr show | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

### 3. Upload

1. Connect ESP8266 via USB
2. Select **Tools → Board → NodeMCU 1.0 (ESP-12E Module)**
3. Select the correct **Port** (e.g., /dev/ttyUSB0 on Linux)
4. Click **Upload** (→ arrow button)
5. Open **Serial Monitor** (115200 baud) to see status

### 4. Verify

You should see in Serial Monitor:
```
========================================
  ACCIDENT ALERT DEVICE — ESP8266
========================================
Testing buzzer and LED...
Pin test complete!
Device ID: ESP_abc123
Connecting to WiFi: YourPhoneHotspot
....
✅ WiFi Connected!
   IP Address: 192.168.43.50
✅ Device registered successfully!
💓 Heartbeat sent
```

## Troubleshooting

| Problem                      | Solution                                          |
|------------------------------|---------------------------------------------------|
| WiFi won't connect           | Check SSID/password, make sure hotspot is on      |
| Registration fails           | Check laptop IP, make sure FastAPI server is running|
| Buzzer doesn't sound         | Check wiring, try swapping buzzer pins             |
| LED doesn't light            | Check LED polarity (long leg = +), check resistor  |
| Serial Monitor shows garbage | Set baud rate to 115200                            |
