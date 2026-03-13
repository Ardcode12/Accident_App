# Accident Response App - Frontend

React Native mobile app for ambulance drivers and volunteer responders.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Update API URL in `context/ApiContext.js`:
```javascript
export const API_URL = 'http://YOUR_COMPUTER_IP:8000';
```

3. Add Google Maps API key in `app.json` (iOS and Android sections)

4. Start Expo:
```bash
npx expo start
```

5. Scan QR code with Expo Go (SDK 52)

## Features

- 🔐 Driver/Volunteer registration and login
- 🔔 Real-time accident alerts via WebSocket
- 📍 Map with accident location
- 🗺️ Navigation with Google Directions
- 📊 Dashboard with response history
- 🏥 Nearby hospitals list
- 📞 Emergency contacts quick dial
