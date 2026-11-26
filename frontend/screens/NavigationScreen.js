import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Linking,
    StatusBar,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

const NavigationScreen = ({ route, navigation }) => {
    const styles = createStyles();
    const { accident } = route.params;
    const [userLocation, setUserLocation] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(true);
    const [distance, setDistance] = useState(null);

    useEffect(() => {
        getCurrentLocation();
    }, []);

    const getCurrentLocation = async () => {
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            const userCoords = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            };
            setUserLocation(userCoords);

            // Calculate approximate distance
            const dist = calculateDistance(
                userCoords.latitude, userCoords.longitude,
                accident.location_lat, accident.location_lng
            );
            setDistance(dist.toFixed(1));
        } catch (error) {
            console.error('Location error:', error);
        } finally {
            setLoadingLocation(false);
        }
    };

    // Haversine formula for distance calculation
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const openGoogleMaps = async () => {
        const latitude = Number(accident.location_lat);
        const longitude = Number(accident.location_lng);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            Alert.alert('Navigation Unavailable', 'The accident coordinates are invalid.');
            return;
        }

        const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
        const nativeUrl = Platform.OS === 'android'
            ? `google.navigation:q=${latitude},${longitude}&mode=d`
            : `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=driving`;

        try {
            const nativeAvailable = await Linking.canOpenURL(nativeUrl);
            await Linking.openURL(nativeAvailable ? nativeUrl : webUrl);
        } catch (error) {
            try {
                await Linking.openURL(webUrl);
            } catch (fallbackError) {
                console.error('Google Maps navigation error:', fallbackError);
                Alert.alert('Navigation Unavailable', 'Google Maps could not be opened on this device.');
            }
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            {/* Top Section - Location Visual */}
            <View style={styles.heroSection}>
                <LinearGradient
                    colors={[Colors.bgElevated, Colors.bg]}
                    style={styles.heroGradient}
                >
                    {/* Decorative circles */}
                    <View style={styles.decorCircle1} />
                    <View style={styles.decorCircle2} />
                    <View style={styles.decorCircle3} />

                    {/* Connection visualization */}
                    <View style={styles.connectionVisual}>
                        {/* Your Location */}
                        <View style={styles.locationPoint}>
                            <LinearGradient colors={Gradients.primary} style={styles.locationDot}>
                                <Ionicons name="person" size={20} color={Colors.white} />
                            </LinearGradient>
                            <Text style={styles.locationPointLabel}>You</Text>
                        </View>

                        {/* Connecting line */}
                        <View style={styles.connectionLine}>
                            <View style={styles.dashedLine} />
                            {distance && (
                                <View style={styles.distanceFloatingBadge}>
                                    <Text style={styles.distanceFloatingText}>{distance} km</Text>
                                </View>
                            )}
                        </View>

                        {/* Accident Location */}
                        <View style={styles.locationPoint}>
                            <LinearGradient colors={Gradients.primary} style={styles.locationDot}>
                                <Ionicons name="warning" size={20} color={Colors.white} />
                            </LinearGradient>
                            <Text style={styles.locationPointLabel}>Accident</Text>
                        </View>
                    </View>
                </LinearGradient>
            </View>

            {/* Bottom Info Card */}
            <View style={styles.infoCard}>
                <View style={styles.cardHandle} />

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <View style={[styles.statIconBg, { backgroundColor: Colors.primaryMuted }]}>
                            <Ionicons name="navigate" size={22} color={Colors.primary} />
                        </View>
                        <View>
                            <Text style={styles.statLabel}>Distance</Text>
                            <Text style={styles.statValue}>
                                {loadingLocation ? '...' : (distance || accident.distance_km || '--')} km
                            </Text>
                        </View>
                    </View>

                    <View style={styles.statDivider} />

                    <View style={styles.statItem}>
                        <View style={[styles.statIconBg, { backgroundColor: Colors.accentMuted }]}>
                            <Ionicons name="time" size={22} color={Colors.accent} />
                        </View>
                        <View>
                            <Text style={styles.statLabel}>ETA</Text>
                            <Text style={styles.statValue}>
                                {accident.eta_minutes || (distance ? Math.ceil(parseFloat(distance) * 2) : '--')} min
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Destination coordinate info */}
                <View style={styles.destInfo}>
                    <View style={styles.destInfoRow}>
                        <Ionicons name="location" size={16} color={Colors.primary} />
                        <Text style={styles.destInfoText}>
                            Destination: {accident.location_lat.toFixed(4)}, {accident.location_lng.toFixed(4)}
                        </Text>
                    </View>
                    {userLocation && (
                        <View style={styles.destInfoRow}>
                            <Ionicons name="navigate-circle" size={16} color={Colors.secondary} />
                            <Text style={styles.destInfoText}>
                                Your location: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.refreshBtn}
                        onPress={getCurrentLocation}
                        activeOpacity={0.8}
                    >
                        {loadingLocation ? (
                            <ActivityIndicator size="small" color={Colors.primary} />
                        ) : (
                            <Ionicons name="refresh" size={22} color={Colors.primary} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.navigateButton}
                        onPress={openGoogleMaps}
                        activeOpacity={0.85}
                    >
                        <LinearGradient
                            colors={Gradients.primary}
                            style={styles.navigateBtnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Ionicons name="navigate" size={22} color={Colors.white} />
                            <Text style={styles.navigateButtonText}>Open in Google Maps</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    // Hero Section
    heroSection: {
        flex: 1,
    },
    heroGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
    },
    decorCircle1: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255, 107, 107, 0.04)',
        top: 40,
        right: -60,
    },
    decorCircle2: {
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(78, 205, 196, 0.04)',
        bottom: 60,
        left: -40,
    },
    decorCircle3: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(167, 139, 250, 0.03)',
        top: 100,
        left: 40,
    },
    connectionVisual: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: 340,
    },
    locationPoint: {
        alignItems: 'center',
        gap: Spacing.sm,
    },
    locationDot: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        ...Shadows.glow,
    },
    locationPointLabel: {
        fontSize: Typography.caption,
        color: Colors.textSecondary,
        fontFamily: Typography.fontSemiBold,
    },
    connectionLine: {
        flex: 1,
        height: 2,
        marginHorizontal: Spacing.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dashedLine: {
        width: '100%',
        height: 2,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: Colors.surfaceLighter,
        borderRadius: 1,
    },
    distanceFloatingBadge: {
        position: 'absolute',
        backgroundColor: Colors.bgCard,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    distanceFloatingText: {
        fontSize: Typography.caption,
        color: Colors.text,
        fontFamily: Typography.fontBold,
    },
    // Info Card
    infoCard: {
        backgroundColor: Colors.bgElevated,
        borderTopLeftRadius: BorderRadius.xxl,
        borderTopRightRadius: BorderRadius.xxl,
        padding: Spacing.xl,
        paddingBottom: Platform.OS === 'ios' ? Spacing.xxxl : Spacing.xl,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: Colors.border,
        ...Shadows.lg,
    },
    cardHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.surfaceLighter,
        alignSelf: 'center',
        marginBottom: Spacing.xl,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        marginBottom: Spacing.lg,
    },
    statItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    statIconBg: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statLabel: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        fontFamily: Typography.fontMedium,
    },
    statValue: {
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: Colors.border,
        marginHorizontal: Spacing.lg,
    },
    destInfo: {
        backgroundColor: Colors.glass,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.sm,
    },
    destInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    destInfoText: {
        fontSize: Typography.caption,
        color: Colors.textSecondary,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    refreshBtn: {
        width: 52,
        height: 52,
        borderRadius: BorderRadius.md,
        borderWidth: 1.5,
        borderColor: Colors.primary,
        backgroundColor: Colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
    },
    navigateButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    navigateBtnGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    navigateButtonText: {
        color: Colors.white,
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
    },
});

export default NavigationScreen;
