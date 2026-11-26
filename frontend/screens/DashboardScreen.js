import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Alert,
    Dimensions,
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
import AlertCard from '../components/AlertCard';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
    const styles = createStyles();
    const { user, token, updateLocation } = useAuth();
    const { activeAlert, alertHistory, isConnected } = useAlert();
    const [accidents, setAccidents] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [locationEnabled, setLocationEnabled] = useState(false);

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.2, duration: 1000, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
            ])
        ).start();

        // Glow animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
            ])
        ).start();

        requestLocationPermission();
    }, []);

    useEffect(() => {
        if (token) fetchAccidents();
    }, [token]);

    useEffect(() => {
        if (activeAlert) {
            navigation.navigate('AlertDetail', { accident: activeAlert });
        }
    }, [activeAlert]);

    const requestLocationPermission = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                setLocationEnabled(true);
                startLocationTracking();
            } else {
                Alert.alert('Location Required', 'Location permission is required to receive accident alerts.');
            }
        } catch (error) {
            console.error('Location permission error:', error);
        }
    };

    const startLocationTracking = async () => {
        try {
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
            updateLocation(location.coords.latitude, location.coords.longitude);

            await Location.watchPositionAsync(
                { accuracy: Location.Accuracy.Balanced, timeInterval: 30000, distanceInterval: 50 },
                (newLocation) => updateLocation(newLocation.coords.latitude, newLocation.coords.longitude)
            );
        } catch (error) {
            console.error('Location tracking error:', error);
        }
    };

    const fetchAccidents = async () => {
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/api/accidents/my-history`, {
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            });
            if (!response.ok) {
                setAccidents([]);
                return;
            }
            const data = await response.json();
            setAccidents(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Fetch accidents error:', error);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchAccidents();
        setRefreshing(false);
    }, []);

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            {/* Hero Section */}
            <View style={styles.heroSection}>
                <LinearGradient
                    colors={Gradients.hero}
                    style={styles.heroBg}
                />

                {/* Gradient accent at top */}
                <LinearGradient
                    colors={[Colors.glassLight, 'transparent']}
                    style={styles.heroAccent}
                />

                {/* User Info */}
                <View style={styles.userSection}>
                    <View style={styles.userRow}>
                        <View style={styles.avatarWrapper}>
                            <LinearGradient colors={Gradients.primary} style={styles.avatar}>
                                <Ionicons
                                    name={user?.user_type === 'ambulance_driver' ? 'medkit' : 'person'}
                                    size={24}
                                    color={Colors.white}
                                />
                            </LinearGradient>
                        </View>
                        <View style={styles.userInfo}>
                            <Text style={styles.greeting}>Welcome back,</Text>
                            <Text style={styles.userName}>{user?.name || 'Driver'}</Text>
                        </View>
                        <TouchableOpacity style={styles.notifBtn}>
                            <Ionicons name="notifications-outline" size={22} color={Colors.text} />
                            {alertHistory.length > 0 && <View style={styles.notifDot} />}
                        </TouchableOpacity>
                    </View>

                    {/* Role Badge */}
                    <View style={styles.roleBadge}>
                        <Ionicons
                            name={user?.user_type === 'ambulance_driver' ? 'medical' : 'car'}
                            size={14}
                            color={Colors.primary}
                        />
                        <Text style={styles.roleText}>
                            {user?.user_type === 'ambulance_driver' ? 'Ambulance Driver' : 'Volunteer Driver'}
                        </Text>
                    </View>

                    {/* Status Row */}
                    <View style={styles.statusRow}>
                        <View style={[styles.statusBadge, isConnected && styles.statusBadgeActive]}>
                            <Animated.View
                                style={[
                                    styles.statusPulse,
                                    isConnected && styles.statusPulseActive,
                                    {
                                        transform: [{ scale: isConnected ? pulseAnim : 1 }],
                                        opacity: isConnected ? glowAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0.5, 0],
                                        }) : 0,
                                    },
                                ]}
                            />
                            <View style={[styles.statusDot, isConnected && styles.statusDotActive]} />
                            <Text style={[styles.statusText, isConnected && styles.statusTextActive]}>
                                {isConnected ? 'Online' : 'Offline'}
                            </Text>
                        </View>

                        <View style={[styles.statusBadge, locationEnabled && styles.statusBadgeGps]}>
                            <Ionicons
                                name="location"
                                size={14}
                                color={locationEnabled ? Colors.secondary : Colors.textMuted}
                            />
                            <Text style={[styles.statusText, locationEnabled && styles.statusTextGps]}>
                                {locationEnabled ? 'GPS Active' : 'GPS Off'}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.successBg }]}>
                        <Ionicons name="checkmark-circle" size={22} color={Colors.success} />
                    </View>
                    <Text style={styles.statNum}>
                        {Array.isArray(accidents) ? accidents.filter((a) => a.status === 'completed').length : 0}
                    </Text>
                    <Text style={styles.statLabel}>Completed</Text>
                </View>

                <View style={styles.statCard}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.warningBg }]}>
                        <Ionicons name="time" size={22} color={Colors.warning} />
                    </View>
                    <Text style={styles.statNum}>
                        {Array.isArray(accidents)
                            ? accidents.filter((a) => a.status === 'accepted' || a.status === 'in_progress').length
                            : 0}
                    </Text>
                    <Text style={styles.statLabel}>In Progress</Text>
                </View>

                <View style={styles.statCard}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.primaryMuted }]}>
                        <Ionicons name="notifications" size={22} color={Colors.primary} />
                    </View>
                    <Text style={styles.statNum}>{alertHistory.length}</Text>
                    <Text style={styles.statLabel}>Alerts</Text>
                </View>
            </View>

            {/* Active Alert */}
            {activeAlert && (
                <TouchableOpacity
                    style={styles.alertBanner}
                    onPress={() => navigation.navigate('AlertDetail', { accident: activeAlert })}
                    activeOpacity={0.9}
                >
                    <LinearGradient colors={Gradients.primary} style={styles.alertGradient}>
                        <View style={styles.alertIcon}>
                            <Ionicons name="warning" size={22} color={Colors.white} />
                        </View>
                        <View style={styles.alertContent}>
                            <Text style={styles.alertTitle}>Emergency Alert!</Text>
                            <Text style={styles.alertDesc}>Accident reported nearby. Tap to respond.</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.7)" />
                    </LinearGradient>
                </TouchableOpacity>
            )}

            {/* Section Header */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Response History</Text>
                <TouchableOpacity style={styles.viewAllBtn}>
                    <Text style={styles.viewAllText}>View All</Text>
                    <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderAccident = ({ item }) => (
        <View style={styles.cardWrapper}>
            <AlertCard accident={item} onPress={() => navigation.navigate('AlertDetail', { accident: item })} />
        </View>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
                <Ionicons name="car-outline" size={40} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Response History</Text>
            <Text style={styles.emptyDesc}>Your completed emergency responses will appear here</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
            <FlatList
                data={accidents}
                renderItem={renderAccident}
                keyExtractor={(item) => item.id.toString()}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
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
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    listContent: {
        paddingBottom: Spacing.huge,
    },
    headerContainer: {
        marginBottom: Spacing.lg,
    },
    heroSection: {
        paddingTop: Platform.OS === 'ios' ? 60 : 45,
        paddingBottom: Spacing.xxl,
        paddingHorizontal: Spacing.xl,
        position: 'relative',
    },
    heroBg: {
        ...StyleSheet.absoluteFillObject,
    },
    heroAccent: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 200,
    },
    userSection: {},
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarWrapper: {
        marginRight: Spacing.md,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userInfo: {
        flex: 1,
    },
    greeting: {
        fontSize: Typography.bodySmall,
        color: Colors.textMuted,
        fontFamily: Typography.fontRegular,
    },
    userName: {
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    notifBtn: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.glass,
        borderWidth: 1,
        borderColor: Colors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notifDot: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.07)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        marginTop: Spacing.md,
        gap: Spacing.xs,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.12)',
    },
    roleText: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontMedium,
        color: Colors.text,
    },
    statusRow: {
        flexDirection: 'row',
        marginTop: Spacing.lg,
        gap: Spacing.sm,
    },
    statusBadge: {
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
    statusBadgeActive: {
        backgroundColor: Colors.successBg,
        borderColor: 'rgba(52, 211, 153, 0.3)',
    },
    statusBadgeGps: {
        backgroundColor: Colors.secondaryMuted,
        borderColor: 'rgba(78, 205, 196, 0.3)',
    },
    statusPulse: {
        position: 'absolute',
        left: 12,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: Colors.success,
    },
    statusPulseActive: {
        backgroundColor: Colors.success,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.textMuted,
    },
    statusDotActive: {
        backgroundColor: Colors.success,
    },
    statusText: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        fontFamily: Typography.fontMedium,
    },
    statusTextActive: {
        color: Colors.success,
    },
    statusTextGps: {
        color: Colors.secondary,
    },
    statsGrid: {
        flexDirection: 'row',
        marginHorizontal: Spacing.xl,
        gap: Spacing.sm,
    },
    statCard: {
        flex: 1,
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    statIcon: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    statNum: {
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    statLabel: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        fontFamily: Typography.fontRegular,
        marginTop: 2,
    },
    alertBanner: {
        marginHorizontal: Spacing.xl,
        marginTop: Spacing.xl,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    alertGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    alertIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    alertContent: {
        flex: 1,
    },
    alertTitle: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontBold,
        color: Colors.white,
    },
    alertDesc: {
        fontSize: Typography.bodySmall,
        color: 'rgba(255,255,255,0.85)',
        fontFamily: Typography.fontRegular,
        marginTop: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginHorizontal: Spacing.xl,
        marginTop: Spacing.xxl,
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.h5,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
    },
    viewAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAllText: {
        fontSize: Typography.bodySmall,
        color: Colors.textSecondary,
        fontFamily: Typography.fontMedium,
    },
    cardWrapper: {
        marginHorizontal: Spacing.xl,
    },
    emptyContainer: {
        alignItems: 'center',
        padding: Spacing.xxxl,
        marginHorizontal: Spacing.xl,
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    emptyIcon: {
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
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    emptyDesc: {
        fontSize: Typography.body,
        fontFamily: Typography.fontRegular,
        color: Colors.textMuted,
        textAlign: 'center',
    },
});

export default DashboardScreen;
