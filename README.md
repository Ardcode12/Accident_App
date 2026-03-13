# Accident Response App

A real-time accident response system with ML-based detection, React Native mobile app, FastAPI backend, and ESP8266 roadside alert device.

## System Architecture

```
        🚧 ROADSIDE STATION                    🏢 LAPTOP
    ┌─────────────────────┐              ┌──────────────────────┐
    │  📱 Mobile Phone    │  video       │  💻 ML detector.py   │
    │  (IP Webcam + GPS)  │─────────────▶│  FastAPI backend     │
    │  + WiFi Hotspot     │  stream      │  PostgreSQL           │
    │                     │              └──────────┬───────────┘
    │  🔌 ESP8266         │◀────────────────────────┘
    │  Buzzer + LED       │   HTTP alert polling
    └─────────────────────┘
```

**Phone replaces camera + GPS modules** — placed roadside with ESP8266. Laptop runs ML model + backend remotely.

## Project Structure

```
Accident_App/
├── backend/              # FastAPI + PostgreSQL backend
│   ├── app/
│   │   ├── models/       # SQLAlchemy models (User, Accident, Device, ESPAlert)
│   │   ├── routers/      # API endpoints (auth, accidents, hospitals, devices)
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── websocket/    # Real-time alerts
│   └── ml/
│       ├── detector.py   # ML detection script (runs on laptop)
│       └── requirements_ml.txt
│
├── model/                # Trained ML model files
│   ├── best_model.h5     # Keras model (MobileNetV2)
│   └── model_config.json # Model configuration
│
├── frontend/             # React Native + Expo SDK 52
│   ├── services/         # LocationService (GPS sender)
│   ├── screens/          # App screens
│   └── context/          # Auth, API, Alert contexts
│
└── esp/                  # ESP8266 Arduino sketch
    ├── accident_alert/   # Arduino project folder
    │   └── accident_alert.ino
    └── WIRING.md         # Wiring guide
```

## Quick Start

### 1. Backend (Laptop)

```bash
cd backend
pip install -r requirements.txt
# Create PostgreSQL database: accident_app
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. ML Detector (Laptop)

```bash
cd backend/ml
pip install -r requirements_ml.txt

# Smoke test (no camera needed)
python detector.py --test

# Run with IP Webcam stream
python detector.py --stream http://<phone-ip>:8080/video
```

### 3. Mobile App

```bash
cd frontend
npm install
# Update API_URL in context/ApiContext.js with laptop IP
npx expo start
```

### 4. ESP8266

1. Open `esp/accident_alert/accident_alert.ino` in Arduino IDE
2. Update WiFi SSID, password, and laptop IP
3. Upload to ESP8266
4. See `esp/WIRING.md` for hardware setup

## API Endpoints

| Method | Path                          | Purpose                      |
|--------|-------------------------------|------------------------------|
| POST   | /api/devices/register         | ESP registers on boot        |
| POST   | /api/esp/alert                | ML triggers accident alert   |
| GET    | /api/esp/pending              | ESP polls for alerts         |
| POST   | /api/esp/ack/{id}             | ESP acknowledges alert       |
| POST   | /api/location/update          | Mobile sends GPS             |
| GET    | /api/location/latest          | ML reads latest GPS          |
| POST   | /api/accidents                | Report accident              |
| GET    | /api/accidents                | List accidents               |

## Features

- 🤖 **ML Detection** — MobileNetV2 accident detection from camera stream
- 🔔 **ESP8266 Alert** — Roadside buzzer + LED on accident detection
- 📱 **Mobile App** — For ambulance/volunteer drivers
- 📍 **GPS Tracking** — Location from phone for accident reports
- 🔔 **Real-time alerts** via WebSocket
- 🗺️ **Navigation** using Google Directions API
- 🏥 **Nearest hospitals** suggestion
