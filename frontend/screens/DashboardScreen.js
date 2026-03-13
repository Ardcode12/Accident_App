import React, { useEffect, useState, useCallback } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { API_URL } from '../context/ApiContext';
import { Colors, Shadows, Typography, Spacing, BorderRadius } from '../theme';
import AlertCard from '../components/AlertCard';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
    const { user, token, updateLocation } = useAuth();
    const { activeAlert, alertHistory, isConnected } = useAlert();
    const [accidents, setAccidents] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [locationEnabled, setLocationEnabled] = useState(false);

    useEffect(() => {
        requestLocationPermission();
    }, []);

    useEffect(() => {
        if (token) {
            fetchAccidents();
        }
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
                Alert.alert(
                    'Location Required',
                    'Location permission is required to receive accident alerts.'
                );
            }
        } catch (error) {
            console.error('Location permission error:', error);
        }
    };

    const startLocationTracking = async () => {
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            updateLocation(location.coords.latitude, location.coords.longitude);

            await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 30000,
                    distanceInterval: 50,
                },
                (newLocation) => {
                    updateLocation(newLocation.coords.latitude, newLocation.coords.longitude);
                }
            );
        } catch (error) {
            console.error('Location tracking error:', error);
        }
    };

    const fetchAccidents = async () => {
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/api/accidents/my-history`, {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
            });
            if (!response.ok) {
                console.warn('Failed to fetch accidents:', response.status);
                setAccidents([]);
                return;
            }
            const data = await response.json();
            if (Array.isArray(data)) {
                setAccidents(data);
            } else {
                console.warn('Unexpected response for accidents history:', data);
                setAccidents([]);
            }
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
            {/* Hero Section with Gradient */}
            <LinearGradient
                colors={[Colors.primary, Colors.primaryDark, '#7F1D1D']}
                style={styles.heroGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Decorative Circles */}
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />

                {/* User Info Card */}
                <View style={styles.userSection}>
                    <View style={styles.userInfo}>
                        <View style={styles.avatarContainer}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                                style={styles.avatarGradient}
                            >
                                <Ionicons
                                    name={user?.user_type === 'ambulance_driver' ? 'medkit' : 'person'}
                                    size={28}
                                    color="#fff"
                                />
                            </LinearGradient>
                        </View>
                        <View style={styles.userDetails}>
                            <Text style={styles.greeting}>Welcome back,</Text>
                            <Text style={styles.userName}>{user?.name || 'Driver'}</Text>
                            <View style={styles.userTypeBadge}>
                                <Ionicons
                                    name={user?.user_type === 'ambulance_driver' ? 'medical' : 'car'}
                                    size={12}
                                    color="rgba(255,255,255,0.9)"
                                />
                                <Text style={styles.userTypeText}>
                                    {user?.user_type === 'ambulance_driver' ? 'Ambulance Driver' : 'Volunteer'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Status Indicators */}
                    <View style={styles.statusRow}>
                        <View style={[styles.statusBadge, isConnected && styles.statusBadgeActive]}>
                            <View style={[styles.statusDot, isConnected && styles.statusDotActive]} />
                            <Text style={styles.statusText}>
                                {isConnected ? 'Online' : 'Offline'}
                            </Text>
                        </View>
                        <View style={[styles.statusBadge, locationEnabled && styles.statusBadgeActive]}>
                            <Ionicons
                                name="location"
                                size={12}
                                color={locationEnabled ? '#4ADE80' : 'rgba(255,255,255,0.6)'}
                            />
                            <Text style={styles.statusText}>
                                {locationEnabled ? 'GPS Active' : 'GPS Off'}
                            </Text>
                        </View>
                    </View>
                </View>
            </LinearGradient>

            {/* Stats Cards - Floating Design */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <View style={[styles.statIconContainer, { backgroundColor: Colors.successBg }]}>
                        <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                    </View>
                    <Text style={styles.statNumber}>
                        {Array.isArray(accidents) ? accidents.filter(a => a.status === 'completed').length : 0}
                    </Text>
                    <Text style={styles.statLabel}>Completed</Text>
                </View>

                <View style={styles.statCard}>
                    <View style={[styles.statIconContainer, { backgroundColor: Colors.warningBg }]}>
                        <Ionicons name="time" size={24} color={Colors.warning} />
                    </View>
                    <Text style={styles.statNumber}>
                        {Array.isArray(accidents) ? accidents.filter(a => a.status === 'accepted' || a.status === 'in_progress').length : 0}
                    </Text>
                    <Text style={styles.statLabel}>In Progress</Text>
                </View>

                <View style={styles.statCard}>
                    <View style={[styles.statIconContainer, { backgroundColor: Colors.errorBg }]}>
                        <Ionicons name="notifications" size={24} color={Colors.error} />
                    </View>
                    <Text style={styles.statNumber}>{alertHistory.length}</Text>
                    <Text style={styles.statLabel}>Alerts</Text>
                </View>
            </View>

            {/* Active Alert Banner */}
            {activeAlert && (
                <TouchableOpacity
                    style={styles.alertBanner}
                    onPress={() => navigation.navigate('AlertDetail', { accident: activeAlert })}
                    activeOpacity={0.9}
                >
                    <LinearGradient
                        colors={[Colors.primary, Colors.primaryDark]}
                        style={styles.alertBannerGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <View style={styles.alertPulse}>
                            <View style={styles.alertPulseInner} />
                        </View>
                        <View style={styles.alertIconContainer}>
                            <Ionicons name="warning" size={24} color="#fff" />
                        </View>
                        <View style={styles.alertInfo}>
                            <Text style={styles.alertTitle}>🚨 Emergency Alert!</Text>
                            <Text style={styles.alertText}>
                                Accident reported nearby. Tap to respond.
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.8)" />
                    </LinearGradient>
                </TouchableOpacity>
            )}

            {/* Section Header */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Response History</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                    <Text style={styles.viewAllText}>View All</Text>
                    <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderAccident = ({ item }) => (
        <View style={styles.cardWrapper}>
            <AlertCard
                accident={item}
                onPress={() => navigation.navigate('AlertDetail', { accident: item })}
            />
        </View>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
                <Ionicons name="car-outline" size={48} color={Colors.gray300} />
            </View>
            <Text style={styles.emptyTitle}>No Response History</Text>
            <Text style={styles.emptySubtitle}>
                Your completed emergency responses will appear here
            </Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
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
                    />
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    listContent: {
        paddingBottom: Spacing.xxxl,
    },
    headerContainer: {
        marginBottom: Spacing.lg,
    },
    heroGradient: {
        paddingTop: Spacing.huge,
        paddingBottom: Spacing.xxxl + 40,
        paddingHorizontal: Spacing.xl,
        borderBottomLeftRadius: BorderRadius.xxl,
        borderBottomRightRadius: BorderRadius.xxl,
        overflow: 'hidden',
    },
    decorCircle1: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        top: -50,
        right: -50,
    },
    decorCircle2: {
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        bottom: 20,
        left: -30,
    },
    userSection: {
        marginTop: Spacing.lg,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        marginRight: Spacing.lg,
    },
    avatarGradient: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    userDetails: {
        flex: 1,
    },
    greeting: {
        fontSize: Typography.bodySmall,
        color: 'rgba(255, 255, 255, 0.7)',
        marginBottom: 2,
    },
    userName: {
        fontSize: Typography.h4,
        fontWeight: Typography.fontBold,
        color: Colors.white,
    },
    userTypeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.xs,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.round,
        alignSelf: 'flex-start',
    },
    userTypeText: {
        fontSize: Typography.caption,
        color: 'rgba(255, 255, 255, 0.9)',
        marginLeft: 4,
        fontWeight: Typography.fontMedium,
    },
    statusRow: {
        flexDirection: 'row',
        marginTop: Spacing.lg,
        gap: Spacing.sm,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.round,
        gap: Spacing.xs,
    },
    statusBadgeActive: {
        backgroundColor: 'rgba(74, 222, 128, 0.2)',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
    },
    statusDotActive: {
        backgroundColor: '#4ADE80',
    },
    statusText: {
        fontSize: Typography.caption,
        color: 'rgba(255, 255, 255, 0.9)',
        fontWeight: Typography.fontMedium,
    },
    statsContainer: {
        flexDirection: 'row',
        marginHorizontal: Spacing.xl,
        marginTop: -50,
        gap: Spacing.sm,
    },
    statCard: {
        flex: 1,
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        ...Shadows.medium,
    },
    statIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    statNumber: {
        fontSize: Typography.h4,
        fontWeight: Typography.fontBold,
        color: Colors.gray800,
    },
    statLabel: {
        fontSize: Typography.caption,
        color: Colors.gray500,
        marginTop: 4,
    },
    alertBanner: {
        marginHorizontal: Spacing.xl,
        marginTop: Spacing.xl,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    alertBannerGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    alertPulse: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    alertPulseInner: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: '#fff',
    },
    alertIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    alertInfo: {
        flex: 1,
    },
    alertTitle: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontBold,
        color: Colors.white,
    },
    alertText: {
        fontSize: Typography.bodySmall,
        color: 'rgba(255, 255, 255, 0.85)',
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
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray800,
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAllText: {
        fontSize: Typography.bodySmall,
        color: Colors.primary,
        fontWeight: Typography.fontMedium,
    },
    cardWrapper: {
        marginHorizontal: Spacing.xl,
    },
    emptyContainer: {
        alignItems: 'center',
        padding: Spacing.xxxl,
        marginHorizontal: Spacing.xl,
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        ...Shadows.small,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.gray100,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    emptyTitle: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray600,
        marginBottom: Spacing.xs,
    },
    emptySubtitle: {
        fontSize: Typography.body,
        color: Colors.gray400,
        textAlign: 'center',
    },
});

export default DashboardScreen;
