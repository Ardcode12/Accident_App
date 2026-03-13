import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Linking,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
// Using native fetch instead of axios
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../context/ApiContext';

const HospitalsScreen = () => {
    const { token } = useAuth();
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchNearbyHospitals();
    }, []);

    const fetchNearbyHospitals = async () => {
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const url = `${API_URL}/api/hospitals/nearby?lat=${location.coords.latitude}&lng=${location.coords.longitude}&limit=10`;
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
            });
            const data = await response.json();
            setHospitals(data);
        } catch (error) {
            console.error('Fetch hospitals error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchNearbyHospitals();
    };

    const callHospital = (phone) => {
        if (phone) {
            Linking.openURL(`tel:${phone}`);
        }
    };

    const openMaps = (hospital) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${hospital.location_lat},${hospital.location_lng}&travelmode=driving`;
        Linking.openURL(url);
    };

    const renderHospital = ({ item }) => (
        <View style={styles.hospitalCard}>
            <View style={styles.hospitalHeader}>
                <View style={styles.hospitalIcon}>
                    <Ionicons name="medical" size={24} color="#DC2626" />
                </View>
                <View style={styles.hospitalInfo}>
                    <Text style={styles.hospitalName}>{item.name}</Text>
                    <Text style={styles.hospitalAddress} numberOfLines={2}>
                        {item.address}
                    </Text>
                    <View style={styles.distanceBadge}>
                        <Ionicons name="navigate-outline" size={14} color="#666" />
                        <Text style={styles.distanceText}>{item.distance_km} km away</Text>
                    </View>
                </View>
            </View>

            {/* Facilities */}
            <View style={styles.facilitiesContainer}>
                {item.has_trauma_center && (
                    <View style={styles.facilityBadge}>
                        <Text style={styles.facilityText}>Trauma Center</Text>
                    </View>
                )}
                {item.has_icu && (
                    <View style={styles.facilityBadge}>
                        <Text style={styles.facilityText}>ICU</Text>
                    </View>
                )}
                {item.emergency_available && (
                    <View style={[styles.facilityBadge, styles.emergencyBadge]}>
                        <Text style={[styles.facilityText, styles.emergencyText]}>24/7 Emergency</Text>
                    </View>
                )}
            </View>

            {/* Actions */}
            <View style={styles.actionsContainer}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => callHospital(item.emergency_phone || item.phone)}
                >
                    <Ionicons name="call" size={20} color="#DC2626" />
                    <Text style={styles.actionButtonText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.navigationButton]}
                    onPress={() => openMaps(item)}
                >
                    <Ionicons name="navigate" size={20} color="#fff" />
                    <Text style={[styles.actionButtonText, styles.navigationButtonText]}>
                        Navigate
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#DC2626" />
                <Text style={styles.loadingText}>Finding nearby hospitals...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={hospitals}
                renderItem={renderHospital}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="medical-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>No hospitals found nearby</Text>
                    </View>
                }
                ListHeaderComponent={
                    <Text style={styles.headerText}>
                        Showing {hospitals.length} nearby hospitals
                    </Text>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#666',
    },
    listContent: {
        padding: 20,
    },
    headerText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
    },
    hospitalCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    hospitalHeader: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    hospitalIcon: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#FEF2F2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    hospitalInfo: {
        flex: 1,
        marginLeft: 15,
    },
    hospitalName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    hospitalAddress: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    distanceBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 4,
    },
    distanceText: {
        fontSize: 12,
        color: '#666',
    },
    facilitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    facilityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        backgroundColor: '#f0f0f0',
    },
    facilityText: {
        fontSize: 11,
        color: '#666',
        fontWeight: '500',
    },
    emergencyBadge: {
        backgroundColor: '#FEF2F2',
    },
    emergencyText: {
        color: '#DC2626',
    },
    actionsContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#DC2626',
        gap: 8,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#DC2626',
    },
    navigationButton: {
        backgroundColor: '#DC2626',
        borderColor: '#DC2626',
    },
    navigationButtonText: {
        color: '#fff',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 15,
    },
});

export default HospitalsScreen;
