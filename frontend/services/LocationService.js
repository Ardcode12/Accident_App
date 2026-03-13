import * as Location from 'expo-location';
import { API_URL } from '../context/ApiContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

let locationInterval = null;

/**
 * Start sending GPS location to the backend every 10 seconds.
 * The ML detector script reads this location to tag accident reports.
 * The auth token is included so the backend can save the location to the user's DB record,
 * enabling the nearest-driver search for accident alerts.
 */
export const startLocationUpdates = async () => {
    try {
        // Request permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            console.log('Location permission denied');
            return false;
        }

        console.log('Starting GPS location updates...');

        // Send location immediately
        await sendLocation();

        // Then every 10 seconds
        locationInterval = setInterval(async () => {
            await sendLocation();
        }, 10000);

        return true;
    } catch (error) {
        console.error('Failed to start location updates:', error);
        return false;
    }
};

/**
 * Stop sending GPS location updates.
 */
export const stopLocationUpdates = () => {
    if (locationInterval) {
        clearInterval(locationInterval);
        locationInterval = null;
        console.log('GPS location updates stopped');
    }
};

/**
 * Send current GPS coordinates to the backend.
 * Includes auth token so the backend saves location to the user's DB record.
 */
const sendLocation = async () => {
    try {
        const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
        });

        const { latitude, longitude } = location.coords;

        // Get auth token to identify the user
        const token = await AsyncStorage.getItem('token');
        let url = `${API_URL}/api/location/update?lat=${latitude}&lng=${longitude}`;
        if (token) {
            url += `&token=${token}`;
        }

        const response = await fetch(url, { method: 'POST' });

        if (response.ok) {
            console.log(`GPS sent: (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`);
        }
    } catch (error) {
        console.error('Failed to send location:', error.message);
    }
};
