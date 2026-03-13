import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Linking,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

// Google Maps API Key for Directions routing
const GOOGLE_MAPS_API_KEY = 'AIzaSyDWiqhlhnQmKJXvC0xzlg-GG6TWveRgeGU';

const NavigationScreen = ({ route, navigation }) => {
    const { accident } = route.params;
    const mapRef = useRef(null);
    const [userLocation, setUserLocation] = useState(null);
    const [routeInfo, setRouteInfo] = useState(null);

    useEffect(() => {
        getCurrentLocation();
    }, []);

    const getCurrentLocation = async () => {
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            setUserLocation({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            });
        } catch (error) {
            console.error('Location error:', error);
        }
    };

    const fitToMarkers = () => {
        if (mapRef.current && userLocation) {
            mapRef.current.fitToCoordinates(
                [
                    userLocation,
                    { latitude: accident.location_lat, longitude: accident.location_lng },
                ],
                {
                    edgePadding: { top: 100, right: 50, bottom: 200, left: 50 },
                    animated: true,
                }
            );
        }
    };

    const openGoogleMaps = () => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${accident.location_lat},${accident.location_lng}&travelmode=driving`;
        Linking.openURL(url);
    };

    const handleDirectionsReady = (result) => {
        setRouteInfo({
            distance: result.distance.toFixed(1),
            duration: Math.ceil(result.duration),
        });
        fitToMarkers();
    };

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                showsUserLocation
                showsMyLocationButton={false}
                initialRegion={{
                    latitude: accident.location_lat,
                    longitude: accident.location_lng,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
            >
                {/* Accident Marker */}
                <Marker
                    coordinate={{
                        latitude: accident.location_lat,
                        longitude: accident.location_lng,
                    }}
                    title="Accident Location"
                >
                    <View style={styles.accidentMarker}>
                        <Ionicons name="warning" size={20} color="#fff" />
                    </View>
                </Marker>

                {/* Route */}
                {userLocation && (
                    <MapViewDirections
                        origin={userLocation}
                        destination={{
                            latitude: accident.location_lat,
                            longitude: accident.location_lng,
                        }}
                        apikey={GOOGLE_MAPS_API_KEY}
                        strokeWidth={5}
                        strokeColor="#DC2626"
                        onReady={handleDirectionsReady}
                    />
                )}
            </MapView>

            {/* Info Card */}
            <View style={styles.infoCard}>
                <View style={styles.routeInfo}>
                    <View style={styles.routeItem}>
                        <Ionicons name="navigate" size={24} color="#DC2626" />
                        <View style={styles.routeItemContent}>
                            <Text style={styles.routeLabel}>Distance</Text>
                            <Text style={styles.routeValue}>
                                {routeInfo?.distance || accident.distance_km || '--'} km
                            </Text>
                        </View>
                    </View>

                    <View style={styles.routeDivider} />

                    <View style={styles.routeItem}>
                        <Ionicons name="time" size={24} color="#DC2626" />
                        <View style={styles.routeItemContent}>
                            <Text style={styles.routeLabel}>ETA</Text>
                            <Text style={styles.routeValue}>
                                {routeInfo?.duration || accident.eta_minutes || '--'} min
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.recenterButton}
                        onPress={fitToMarkers}
                    >
                        <Ionicons name="locate" size={22} color="#DC2626" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.navigateButton}
                        onPress={openGoogleMaps}
                    >
                        <Ionicons name="navigate" size={22} color="#fff" />
                        <Text style={styles.navigateButtonText}>Open in Google Maps</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    map: {
        flex: 1,
    },
    accidentMarker: {
        backgroundColor: '#DC2626',
        padding: 10,
        borderRadius: 25,
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    infoCard: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    routeInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    routeItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    routeItemContent: {},
    routeLabel: {
        fontSize: 12,
        color: '#999',
    },
    routeValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    routeDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#e0e0e0',
        marginHorizontal: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    recenterButton: {
        width: 50,
        height: 50,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#DC2626',
        justifyContent: 'center',
        alignItems: 'center',
    },
    navigateButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        backgroundColor: '#DC2626',
        gap: 10,
    },
    navigateButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default NavigationScreen;
