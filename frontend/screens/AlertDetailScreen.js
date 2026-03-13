import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    Dimensions,
    Linking,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
// Using native fetch instead of axios
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { API_URL } from '../context/ApiContext';

const { width, height } = Dimensions.get('window');

const AlertDetailScreen = ({ route, navigation }) => {
    const { accident } = route.params;
    const { token, user } = useAuth();
    const { clearActiveAlert } = useAlert();
    const [loading, setLoading] = useState(false);
    const [accepted, setAccepted] = useState(accident.status === 'accepted');

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical':
                return '#DC2626';
            case 'high':
                return '#F97316';
            case 'medium':
                return '#F59E0B';
            case 'low':
                return '#22C55E';
            default:
                return '#6B7280';
        }
    };

    const handleAccept = async () => {
        setLoading(true);
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const response = await fetch(`${API_URL}/api/accidents/${accident.id}/accept`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    user_lat: location.coords.latitude,
                    user_lng: location.coords.longitude,
                }),
            });
            const data = await response.json();

            setAccepted(true);
            clearActiveAlert();

            Alert.alert(
                'Alert Accepted',
                `ETA: ${data.eta_minutes} minutes (${data.distance_km} km)`,
                [
                    {
                        text: 'Navigate',
                        onPress: () => navigation.navigate('Navigation', { accident: data }),
                    },
                ]
            );
        } catch (error) {
            console.error('Accept error:', error);
            Alert.alert('Error', 'Failed to accept alert');
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        Alert.alert(
            'Reject Alert',
            'Are you sure you want to reject this alert?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await fetch(`${API_URL}/api/accidents/${accident.id}/reject`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Authorization: `Bearer ${token}`
                                },
                                body: JSON.stringify({}),
                            });
                            clearActiveAlert();
                            navigation.goBack();
                        } catch (error) {
                            console.error('Reject error:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleComplete = async () => {
        Alert.alert(
            'Complete Response',
            'Mark this response as completed?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Complete',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            await fetch(`${API_URL}/api/accidents/${accident.id}/complete`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Authorization: `Bearer ${token}`
                                },
                                body: JSON.stringify({}),
                            });
                            Alert.alert('Success', 'Response marked as completed!');
                            navigation.goBack();
                        } catch (error) {
                            console.error('Complete error:', error);
                            Alert.alert('Error', 'Failed to complete response');
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const openMapsApp = () => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${accident.location_lat},${accident.location_lng}&travelmode=driving`;
        Linking.openURL(url);
    };

    return (
        <ScrollView style={styles.container} bounces={false}>
            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    style={styles.map}
                    provider={PROVIDER_GOOGLE}
                    initialRegion={{
                        latitude: accident.location_lat,
                        longitude: accident.location_lng,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                >
                    <Marker
                        coordinate={{
                            latitude: accident.location_lat,
                            longitude: accident.location_lng,
                        }}
                        title="Accident Location"
                    >
                        <View style={styles.markerContainer}>
                            <Ionicons name="warning" size={24} color="#fff" />
                        </View>
                    </Marker>
                </MapView>
            </View>

            {/* Details Card */}
            <View style={styles.detailsCard}>
                {/* Severity Badge */}
                <View style={styles.severityContainer}>
                    <View
                        style={[
                            styles.severityBadge,
                            { backgroundColor: getSeverityColor(accident.severity) },
                        ]}
                    >
                        <Text style={styles.severityText}>
                            {accident.severity?.toUpperCase()} SEVERITY
                        </Text>
                    </View>
                    <Text style={styles.accidentId}>ID: #{accident.id}</Text>
                </View>

                {/* Location */}
                <View style={styles.infoRow}>
                    <Ionicons name="location" size={22} color="#DC2626" />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Location</Text>
                        <Text style={styles.infoValue}>
                            {accident.location_address ||
                                `${accident.location_lat.toFixed(6)}, ${accident.location_lng.toFixed(6)}`}
                        </Text>
                    </View>
                </View>

                {/* Time */}
                <View style={styles.infoRow}>
                    <Ionicons name="time" size={22} color="#DC2626" />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Reported At</Text>
                        <Text style={styles.infoValue}>
                            {new Date(accident.reported_at).toLocaleString()}
                        </Text>
                    </View>
                </View>

                {/* Distance & ETA (if accepted) */}
                {accident.distance_km && (
                    <View style={styles.infoRow}>
                        <Ionicons name="navigate" size={22} color="#DC2626" />
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Distance & ETA</Text>
                            <Text style={styles.infoValue}>
                                {accident.distance_km} km • {accident.eta_minutes} min
                            </Text>
                        </View>
                    </View>
                )}

                {/* Description */}
                {accident.description && (
                    <View style={styles.infoRow}>
                        <Ionicons name="document-text" size={22} color="#DC2626" />
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Description</Text>
                            <Text style={styles.infoValue}>{accident.description}</Text>
                        </View>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    {!accepted && accident.status !== 'completed' && (
                        <>
                            <TouchableOpacity
                                style={styles.rejectButton}
                                onPress={handleReject}
                                disabled={loading}
                            >
                                <Ionicons name="close" size={24} color="#DC2626" />
                                <Text style={styles.rejectButtonText}>Reject</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.acceptButton, loading && styles.disabledButton]}
                                onPress={handleAccept}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark" size={24} color="#fff" />
                                        <Text style={styles.acceptButtonText}>Accept</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </>
                    )}

                    {accepted && accident.status !== 'completed' && (
                        <>
                            <TouchableOpacity
                                style={styles.navigateButton}
                                onPress={openMapsApp}
                            >
                                <Ionicons name="navigate" size={24} color="#fff" />
                                <Text style={styles.navigateButtonText}>Navigate</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.completeButton}
                                onPress={handleComplete}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark-done" size={24} color="#fff" />
                                        <Text style={styles.completeButtonText}>Complete</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </>
                    )}

                    {accident.status === 'completed' && (
                        <View style={styles.completedBadge}>
                            <Ionicons name="checkmark-circle" size={24} color="#22C55E" />
                            <Text style={styles.completedText}>Response Completed</Text>
                        </View>
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    mapContainer: {
        height: height * 0.35,
        backgroundColor: '#e0e0e0',
    },
    map: {
        flex: 1,
    },
    markerContainer: {
        backgroundColor: '#DC2626',
        padding: 8,
        borderRadius: 20,
        borderWidth: 3,
        borderColor: '#fff',
    },
    detailsCard: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        marginTop: -20,
        padding: 25,
        minHeight: height * 0.55,
    },
    severityContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    severityBadge: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
    },
    severityText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
    accidentId: {
        fontSize: 14,
        color: '#666',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    infoContent: {
        flex: 1,
        marginLeft: 15,
    },
    infoLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 15,
        color: '#333',
        fontWeight: '500',
    },
    actionContainer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    rejectButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#DC2626',
        gap: 8,
    },
    rejectButtonText: {
        color: '#DC2626',
        fontSize: 16,
        fontWeight: '600',
    },
    acceptButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        backgroundColor: '#22C55E',
        gap: 8,
    },
    acceptButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    navigateButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        gap: 8,
    },
    navigateButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    completeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        backgroundColor: '#22C55E',
        gap: 8,
    },
    completeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    disabledButton: {
        opacity: 0.7,
    },
    completedBadge: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 12,
        backgroundColor: '#F0FDF4',
        gap: 8,
    },
    completedText: {
        color: '#22C55E',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AlertDetailScreen;
