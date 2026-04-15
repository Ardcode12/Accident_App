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
    StatusBar,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../context/ApiContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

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

    const renderHospital = ({ item, index }) => (
        <View style={styles.hospitalCard}>
            {/* Side accent */}
            <View style={[styles.sideAccent, { backgroundColor: item.emergency_available ? Colors.success : Colors.secondary }]} />

            <View style={styles.hospitalContent}>
                <View style={styles.hospitalHeader}>
                    <View style={styles.hospitalIcon}>
                        <LinearGradient colors={Gradients.primary} style={styles.hospitalIconGradient}>
                            <Ionicons name="medical" size={22} color={Colors.white} />
                        </LinearGradient>
                    </View>
                    <View style={styles.hospitalInfo}>
                        <Text style={styles.hospitalName}>{item.name}</Text>
                        <Text style={styles.hospitalAddress} numberOfLines={2}>
                            {item.address}
                        </Text>
                        <View style={styles.distanceBadge}>
                            <Ionicons name="navigate-outline" size={14} color={Colors.secondary} />
                            <Text style={styles.distanceText}>{item.distance_km} km away</Text>
                        </View>
                    </View>
                </View>

                {/* Facilities */}
                <View style={styles.facilitiesContainer}>
                    {item.has_trauma_center && (
                        <View style={styles.facilityBadge}>
                            <Ionicons name="fitness" size={12} color={Colors.accent} />
                            <Text style={styles.facilityText}>Trauma Center</Text>
                        </View>
                    )}
                    {item.has_icu && (
                        <View style={styles.facilityBadge}>
                            <Ionicons name="pulse" size={12} color={Colors.info} />
                            <Text style={styles.facilityText}>ICU</Text>
                        </View>
                    )}
                    {item.emergency_available && (
                        <View style={[styles.facilityBadge, styles.emergencyBadge]}>
                            <Ionicons name="flash" size={12} color={Colors.success} />
                            <Text style={[styles.facilityText, styles.emergencyText]}>24/7 Emergency</Text>
                        </View>
                    )}
                </View>

                {/* Actions */}
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={styles.callButton}
                        onPress={() => callHospital(item.emergency_phone || item.phone)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="call" size={18} color={Colors.primary} />
                        <Text style={styles.callButtonText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.navigationButton}
                        onPress={() => openMaps(item)}
                        activeOpacity={0.85}
                    >
                        <LinearGradient
                            colors={Gradients.primary}
                            style={styles.navBtnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Ionicons name="navigate" size={18} color={Colors.white} />
                            <Text style={styles.navigationButtonText}>Navigate</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
                <View style={styles.loadingIconBg}>
                    <Ionicons name="medical" size={32} color={Colors.primary} />
                </View>
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Spacing.lg }} />
                <Text style={styles.loadingText}>Finding nearby hospitals...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <FlatList
                data={hospitals}
                renderItem={renderHospital}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.primary}
                        colors={[Colors.primary]}
                        progressBackgroundColor={Colors.bgCard}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBg}>
                            <Ionicons name="medical-outline" size={40} color={Colors.textMuted} />
                        </View>
                        <Text style={styles.emptyTitle}>No Hospitals Found</Text>
                        <Text style={styles.emptyDesc}>No hospitals found near your location</Text>
                    </View>
                }
                ListHeaderComponent={
                    <View style={styles.headerRow}>
                        <Ionicons name="location" size={16} color={Colors.secondary} />
                        <Text style={styles.headerText}>
                            Showing {hospitals.length} nearby hospitals
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.bg,
    },
    loadingIconBg: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: Spacing.md,
        fontSize: Typography.body,
        color: Colors.textSecondary,
    },
    listContent: {
        padding: Spacing.xl,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.huge,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginBottom: Spacing.lg,
        backgroundColor: Colors.glass,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
    },
    headerText: {
        fontSize: Typography.bodySmall,
        color: Colors.textSecondary,
        fontWeight: Typography.fontMedium,
    },
    hospitalCard: {
        flexDirection: 'row',
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.borderCard,
    },
    sideAccent: {
        width: 4,
    },
    hospitalContent: {
        flex: 1,
        padding: Spacing.lg,
    },
    hospitalHeader: {
        flexDirection: 'row',
        marginBottom: Spacing.md,
    },
    hospitalIcon: {
        marginRight: Spacing.md,
    },
    hospitalIconGradient: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    hospitalInfo: {
        flex: 1,
    },
    hospitalName: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.text,
        marginBottom: 4,
    },
    hospitalAddress: {
        fontSize: Typography.bodySmall,
        color: Colors.textSecondary,
        lineHeight: 18,
    },
    distanceBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.xs,
        gap: 4,
    },
    distanceText: {
        fontSize: Typography.caption,
        color: Colors.secondary,
        fontWeight: Typography.fontMedium,
    },
    facilitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    facilityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.sm,
        backgroundColor: Colors.glass,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: 4,
    },
    facilityText: {
        fontSize: Typography.tiny,
        color: Colors.textSecondary,
        fontWeight: Typography.fontMedium,
    },
    emergencyBadge: {
        backgroundColor: Colors.successBg,
        borderColor: 'rgba(52, 211, 153, 0.2)',
    },
    emergencyText: {
        color: Colors.success,
    },
    actionsContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    callButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1.5,
        borderColor: Colors.primary,
        backgroundColor: Colors.primaryMuted,
        gap: Spacing.sm,
    },
    callButtonText: {
        fontSize: Typography.body,
        fontWeight: Typography.fontSemiBold,
        color: Colors.primary,
    },
    navigationButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    navBtnGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
    },
    navigationButtonText: {
        color: Colors.white,
        fontSize: Typography.body,
        fontWeight: Typography.fontSemiBold,
    },
    emptyContainer: {
        alignItems: 'center',
        padding: Spacing.xxxl,
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    emptyIconBg: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.glass,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    emptyTitle: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    emptyDesc: {
        fontSize: Typography.body,
        color: Colors.textMuted,
        textAlign: 'center',
    },
});

export default HospitalsScreen;
