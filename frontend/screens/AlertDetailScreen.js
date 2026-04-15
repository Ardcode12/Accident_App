import React, { useState, useRef, useEffect } from 'react';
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
    StatusBar,
    Animated,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { API_URL } from '../context/ApiContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

const AlertDetailScreen = ({ route, navigation }) => {
    const { accident } = route.params;
    const { token, user } = useAuth();
    const { clearActiveAlert } = useAlert();
    const [loading, setLoading] = useState(false);
    const [accepted, setAccepted] = useState(accident.status === 'accepted');

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.3, duration: 1500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const getSeverityConfig = (severity) => {
        switch (severity) {
            case 'critical':
                return { color: Colors.error, icon: 'alert-circle', label: 'Critical', gradient: Gradients.error };
            case 'high':
                return { color: '#FB923C', icon: 'warning', label: 'High', gradient: ['#FB923C', '#F97316'] };
            case 'medium':
                return { color: Colors.warning, icon: 'information-circle', label: 'Medium', gradient: Gradients.warning };
            case 'low':
                return { color: Colors.success, icon: 'checkmark-circle', label: 'Low', gradient: Gradients.success };
            default:
                return { color: Colors.textMuted, icon: 'help-circle', label: 'Unknown', gradient: [Colors.textMuted, Colors.textMuted] };
        }
    };

    const severityConfig = getSeverityConfig(accident.severity);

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
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <ScrollView style={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
                {/* Location Hero Card (replaces map) */}
                <View style={styles.locationHero}>
                    <LinearGradient
                        colors={[Colors.bgElevated, Colors.bg]}
                        style={styles.locationHeroGradient}
                    >
                        {/* Decorative circles */}
                        <View style={styles.heroDecor1} />
                        <View style={styles.heroDecor2} />

                        {/* Animated pulse marker */}
                        <View style={styles.markerWrapper}>
                            <Animated.View
                                style={[
                                    styles.markerPulse,
                                    {
                                        transform: [{ scale: pulseAnim }],
                                        opacity: glowAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0.5, 0],
                                        }),
                                    },
                                ]}
                            />
                            <LinearGradient colors={Gradients.primary} style={styles.markerIcon}>
                                <Ionicons name="warning" size={28} color={Colors.white} />
                            </LinearGradient>
                        </View>

                        <Text style={styles.heroTitle}>Accident Detected</Text>

                        {/* Coordinates */}
                        <View style={styles.coordsRow}>
                            <View style={styles.coordBadge}>
                                <Ionicons name="location" size={14} color={Colors.primary} />
                                <Text style={styles.coordText}>
                                    {accident.location_lat.toFixed(4)}, {accident.location_lng.toFixed(4)}
                                </Text>
                            </View>
                        </View>

                        {/* Open in Maps button */}
                        <TouchableOpacity style={styles.openMapsHeroBtn} onPress={openMapsApp} activeOpacity={0.8}>
                            <Ionicons name="map" size={16} color={Colors.secondary} />
                            <Text style={styles.openMapsHeroBtnText}>View on Map</Text>
                            <Ionicons name="open-outline" size={14} color={Colors.secondary} />
                        </TouchableOpacity>
                    </LinearGradient>
                </View>

                {/* Details Card */}
                <View style={styles.detailsCard}>
                    {/* Severity Badge */}
                    <View style={styles.severityContainer}>
                        <LinearGradient
                            colors={severityConfig.gradient}
                            style={styles.severityBadge}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Ionicons name={severityConfig.icon} size={14} color={Colors.white} />
                            <Text style={styles.severityText}>
                                {severityConfig.label?.toUpperCase()} SEVERITY
                            </Text>
                        </LinearGradient>
                        <View style={styles.accidentIdBadge}>
                            <Text style={styles.accidentId}>ID: #{accident.id}</Text>
                        </View>
                    </View>

                    {/* Info Cards */}
                    <View style={styles.infoCard}>
                        {/* Location */}
                        <View style={styles.infoRow}>
                            <View style={[styles.infoIconBg, { backgroundColor: Colors.primaryMuted }]}>
                                <Ionicons name="location" size={20} color={Colors.primary} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Location</Text>
                                <Text style={styles.infoValue}>
                                    {accident.location_address ||
                                        `${accident.location_lat.toFixed(6)}, ${accident.location_lng.toFixed(6)}`}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.infoSeparator} />

                        {/* Time */}
                        <View style={styles.infoRow}>
                            <View style={[styles.infoIconBg, { backgroundColor: Colors.accentMuted }]}>
                                <Ionicons name="time" size={20} color={Colors.accent} />
                            </View>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Reported At</Text>
                                <Text style={styles.infoValue}>
                                    {new Date(accident.reported_at).toLocaleString()}
                                </Text>
                            </View>
                        </View>

                        {/* Distance & ETA */}
                        {accident.distance_km && (
                            <>
                                <View style={styles.infoSeparator} />
                                <View style={styles.infoRow}>
                                    <View style={[styles.infoIconBg, { backgroundColor: Colors.secondaryMuted }]}>
                                        <Ionicons name="navigate" size={20} color={Colors.secondary} />
                                    </View>
                                    <View style={styles.infoContent}>
                                        <Text style={styles.infoLabel}>Distance & ETA</Text>
                                        <Text style={styles.infoValue}>
                                            {accident.distance_km} km • {accident.eta_minutes} min
                                        </Text>
                                    </View>
                                </View>
                            </>
                        )}

                        {/* Description */}
                        {accident.description && (
                            <>
                                <View style={styles.infoSeparator} />
                                <View style={styles.infoRow}>
                                    <View style={[styles.infoIconBg, { backgroundColor: Colors.goldMuted }]}>
                                        <Ionicons name="document-text" size={20} color={Colors.gold} />
                                    </View>
                                    <View style={styles.infoContent}>
                                        <Text style={styles.infoLabel}>Description</Text>
                                        <Text style={styles.infoValue}>{accident.description}</Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionContainer}>
                        {!accepted && accident.status !== 'completed' && (
                            <>
                                <TouchableOpacity
                                    style={styles.rejectButton}
                                    onPress={handleReject}
                                    disabled={loading}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons name="close" size={22} color={Colors.error} />
                                    <Text style={styles.rejectButtonText}>Reject</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.acceptButton, loading && styles.disabledButton]}
                                    onPress={handleAccept}
                                    disabled={loading}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={loading ? [Colors.surface, Colors.bgCard] : Gradients.success}
                                        style={styles.gradientBtn}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color={Colors.white} />
                                        ) : (
                                            <>
                                                <Ionicons name="checkmark" size={22} color={Colors.white} />
                                                <Text style={styles.gradientBtnText}>Accept</Text>
                                            </>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>
                            </>
                        )}

                        {accepted && accident.status !== 'completed' && (
                            <>
                                <TouchableOpacity
                                    style={styles.navigateButton}
                                    onPress={openMapsApp}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={Gradients.ocean}
                                        style={styles.gradientBtn}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <Ionicons name="navigate" size={22} color={Colors.white} />
                                        <Text style={styles.gradientBtnText}>Navigate</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.completeButton, loading && styles.disabledButton]}
                                    onPress={handleComplete}
                                    disabled={loading}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={loading ? [Colors.surface, Colors.bgCard] : Gradients.success}
                                        style={styles.gradientBtn}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color={Colors.white} />
                                        ) : (
                                            <>
                                                <Ionicons name="checkmark-done" size={22} color={Colors.white} />
                                                <Text style={styles.gradientBtnText}>Complete</Text>
                                            </>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>
                            </>
                        )}

                        {accident.status === 'completed' && (
                            <View style={styles.completedBadge}>
                                <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                                <Text style={styles.completedText}>Response Completed</Text>
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    scroll: {
        flex: 1,
    },
    // Location Hero (replaces map)
    locationHero: {
        overflow: 'hidden',
    },
    locationHeroGradient: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: Spacing.xxl,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: height * 0.32,
    },
    heroDecor1: {
        position: 'absolute',
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(255, 107, 107, 0.06)',
        top: -40,
        right: -40,
    },
    heroDecor2: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(167, 139, 250, 0.04)',
        bottom: 10,
        left: -30,
    },
    markerWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    markerPulse: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
    },
    markerIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        ...Shadows.glow,
    },
    heroTitle: {
        fontSize: Typography.h4,
        fontWeight: Typography.fontBold,
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    coordsRow: {
        marginBottom: Spacing.md,
    },
    coordBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.glass,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.xs,
    },
    coordText: {
        fontSize: Typography.bodySmall,
        color: Colors.textSecondary,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    openMapsHeroBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.secondaryMuted,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs,
        borderWidth: 1,
        borderColor: 'rgba(78, 205, 196, 0.25)',
    },
    openMapsHeroBtnText: {
        fontSize: Typography.bodySmall,
        color: Colors.secondary,
        fontWeight: Typography.fontSemiBold,
    },
    // Details Card
    detailsCard: {
        backgroundColor: Colors.bgElevated,
        borderTopLeftRadius: BorderRadius.xxl,
        borderTopRightRadius: BorderRadius.xxl,
        marginTop: -20,
        padding: Spacing.xl,
        paddingBottom: Spacing.massive,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: Colors.border,
    },
    severityContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    severityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs,
    },
    severityText: {
        color: Colors.white,
        fontWeight: Typography.fontBold,
        fontSize: Typography.caption,
        letterSpacing: 0.5,
    },
    accidentIdBadge: {
        backgroundColor: Colors.glass,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    accidentId: {
        fontSize: Typography.bodySmall,
        color: Colors.textMuted,
        fontWeight: Typography.fontMedium,
    },
    infoCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        marginBottom: Spacing.xl,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: Spacing.md,
    },
    infoSeparator: {
        height: 1,
        backgroundColor: Colors.border,
        marginHorizontal: Spacing.xs,
    },
    infoIconBg: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoContent: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    infoLabel: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        marginBottom: 4,
        fontWeight: Typography.fontMedium,
    },
    infoValue: {
        fontSize: Typography.body,
        color: Colors.text,
        fontWeight: Typography.fontMedium,
        lineHeight: 20,
    },
    actionContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    rejectButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 1.5,
        borderColor: Colors.error,
        backgroundColor: Colors.errorBg,
        gap: Spacing.sm,
    },
    rejectButtonText: {
        color: Colors.error,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
    },
    acceptButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    navigateButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    completeButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    gradientBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    gradientBtnText: {
        color: Colors.white,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
    },
    disabledButton: {
        opacity: 0.7,
    },
    completedBadge: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.successBg,
        borderWidth: 1,
        borderColor: 'rgba(52, 211, 153, 0.3)',
        gap: Spacing.sm,
    },
    completedText: {
        color: Colors.success,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
    },
});

export default AlertDetailScreen;
