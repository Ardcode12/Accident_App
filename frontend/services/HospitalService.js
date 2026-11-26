import { Alert, Linking, Platform } from 'react-native';
import { API_URL } from '../context/ApiContext';

export const fetchLiveHospitals = async ({
    latitude,
    longitude,
    token,
    limit = 10,
    minResults = 1,
}) => {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new Error('A valid location is required to find hospitals.');
    }

    const response = await fetch(
        `${API_URL}/api/hospitals/nearby?lat=${lat}&lng=${lng}&limit=${limit}&min_results=${minResults}&radius=50000`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    );
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.detail || 'Live hospital service is temporarily unavailable.');
    }

    if (!Array.isArray(data)) {
        throw new Error('The live hospital service returned an invalid response.');
    }

    return data.filter((hospital) => (
        Number.isFinite(Number(hospital.location_lat)) &&
        Number.isFinite(Number(hospital.location_lng))
    ));
};

export const openHospitalNavigation = async (hospital) => {
    const latitude = Number(hospital?.location_lat);
    const longitude = Number(hospital?.location_lng);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        Alert.alert('Navigation Unavailable', 'This live hospital has invalid coordinates.');
        return false;
    }

    const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
    const nativeUrl = Platform.OS === 'android'
        ? `google.navigation:q=${latitude},${longitude}&mode=d`
        : `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=driving`;

    try {
        const nativeAvailable = await Linking.canOpenURL(nativeUrl);
        await Linking.openURL(nativeAvailable ? nativeUrl : webUrl);
        return true;
    } catch (error) {
        try {
            await Linking.openURL(webUrl);
            return true;
        } catch (fallbackError) {
            console.error('Hospital navigation error:', fallbackError);
            Alert.alert('Navigation Unavailable', 'Google Maps could not be opened on this device.');
            return false;
        }
    }
};
