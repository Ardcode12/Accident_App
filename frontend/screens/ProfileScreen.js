import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
    ActivityIndicator,
    Dimensions,
    StatusBar,
    Platform,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../context/ApiContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const ProfileScreen = () => {
    const styles = createStyles();
    const { user, token, logout } = useAuth();
    const { mode, changeTheme } = useTheme();
    const [isAvailable, setIsAvailable] = useState(user?.is_available ?? true);
    const [loading, setLoading] = useState(false);

    const toggleAvailability = async () => {
        setLoading(true);
        try {
            await fetch(`${API_URL}/api/auth/availability`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({}),
            });
            setIsAvailable(!isAvailable);
        } catch (error) {
            console.error('Toggle availability error:', error);
            Alert.alert('Error', 'Failed to update availability');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout },
            ]
        );
    };

    const renderInfoRow = (icon, label, value, iconBg = Colors.primaryMuted, iconColor = Colors.primary) => (
        <View style={styles.infoRow}>
            <View style={[styles.infoIconContainer, { backgroundColor: iconBg }]}>
                <Ionicons name={icon} size={18} color={iconColor} />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value || 'Not set'}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header with Gradient */}
                <LinearGradient
                    colors={mode === 'dark' ? ['#222222', '#181818', '#111111'] : ['#3A3A3A', '#262626', '#171717']}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    {/* Decorative Elements */}
                    <View style={styles.decorCircle1} />
                    <View style={styles.decorCircle2} />

                    {/* Avatar */}
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatarOuter}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                                style={styles.avatarGradient}
                            >
                                <Ionicons
                                    name={user?.user_type === 'ambulance_driver' ? 'medkit' : 'person'}
                                    size={40}
                                    color="#fff"
                                />
                            </LinearGradient>
                        </View>

                        {/* Edit Button */}
                        <TouchableOpacity style={styles.editButton}>
                            <Ionicons name="pencil" size={14} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.userName}>{user?.name}</Text>

                    <View style={styles.typeBadge}>
                        <Ionicons
                            name={user?.user_type === 'ambulance_driver' ? 'medical' : 'car'}
                            size={14}
                            color="rgba(255,255,255,0.9)"
                        />
                        <Text style={styles.typeText}>
                            {user?.user_type === 'ambulance_driver' ? 'Ambulance Driver' : 'Volunteer Driver'}
                        </Text>
                    </View>

                    {user?.is_verified && (
                        <View style={styles.verifiedBadge}>
                            <Ionicons name="checkmark-circle" size={16} color="#4ADE80" />
                            <Text style={styles.verifiedText}>Verified Account</Text>
                        </View>
                    )}

                    {/* Email Verification Status */}
                    <View style={[
                        styles.emailVerificationBadge,
                        { backgroundColor: user?.email_verified ? 'rgba(74, 222, 128, 0.2)' : 'rgba(251, 191, 36, 0.2)' }
                    ]}>
                        <Ionicons
                            name={user?.email_verified ? 'mail' : 'mail-unread'}
                            size={14}
                            color={user?.email_verified ? '#4ADE80' : '#FBBF24'}
                        />
                        <Text style={[
                            styles.emailVerificationText,
                            { color: user?.email_verified ? '#4ADE80' : '#FBBF24' }
                        ]}>
                            {user?.email_verified ? 'Email Verified' : 'Email Not Verified'}
                        </Text>
                    </View>
                </LinearGradient>

                {/* Availability Card - Floating */}
                <View style={styles.availabilityWrapper}>
                    <View style={styles.availabilityCard}>
                        <View style={styles.availabilityHeader}>
                            <View style={[
                                styles.availabilityDot,
                                { backgroundColor: isAvailable ? Colors.success : Colors.textMuted }
                            ]} />
                            <Text style={styles.availabilityTitle}>
                                {isAvailable ? 'Available for Alerts' : 'Currently Unavailable'}
                            </Text>
                        </View>

                        <View style={styles.availabilityContent}>
                            <View style={styles.availabilityInfo}>
                                <View style={[
                                    styles.availabilityIconContainer,
                                    { backgroundColor: isAvailable ? Colors.successBg : Colors.glass }
                                ]}>
                                    <Ionicons
                                        name={isAvailable ? 'notifications' : 'notifications-off'}
                                        size={24}
                                        color={isAvailable ? Colors.success : Colors.textMuted}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.availabilityDesc}>
                                        {isAvailable
                                            ? 'You are receiving emergency alerts'
                                            : 'Turn on to receive emergency alerts'}
                                    </Text>
                                </View>
                            </View>

                            {loading ? (
                                <ActivityIndicator color={Colors.primary} />
                            ) : (
                                <Switch
                                    value={isAvailable}
                                    onValueChange={toggleAvailability}
                                    trackColor={{ false: Colors.surface, true: Colors.successBg }}
                                    thumbColor={isAvailable ? Colors.success : Colors.textMuted}
                                    ios_backgroundColor={Colors.surface}
                                />
                            )}
                        </View>
                    </View>
                </View>

                {/* Contact Information */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: Colors.infoBg }]}>
                            <Ionicons name="person" size={16} color={Colors.info} />
                        </View>
                        <Text style={styles.sectionTitle}>Contact Information</Text>
                    </View>

                    <View style={styles.infoCard}>
                        {renderInfoRow('mail', 'Email Address', user?.email, Colors.infoBg, Colors.info)}
                        <View style={styles.divider} />
                        {renderInfoRow('call', 'Phone Number', user?.phone, Colors.successBg, Colors.success)}
                    </View>
                </View>

                {/* Vehicle Details */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: Colors.warningBg }]}>
                            <Ionicons name="car" size={16} color={Colors.warning} />
                        </View>
                        <Text style={styles.sectionTitle}>
                            {user?.user_type === 'ambulance_driver' ? 'Ambulance Details' : 'Vehicle Details'}
                        </Text>
                    </View>

                    <View style={styles.infoCard}>
                        {user?.user_type === 'ambulance_driver' ? (
                            <>
                                {renderInfoRow('card', 'License Number', user?.license_number, Colors.warningBg, Colors.warning)}
                                <View style={styles.divider} />
                                {renderInfoRow('bus', 'Ambulance Number', user?.ambulance_number, Colors.primaryMuted, Colors.primary)}
                            </>
                        ) : (
                            <>
                                {renderInfoRow('car', 'Vehicle Number', user?.vehicle_number, Colors.warningBg, Colors.warning)}
                                <View style={styles.divider} />
                                {renderInfoRow('options', 'Vehicle Type', user?.vehicle_type, Colors.infoBg, Colors.info)}
                            </>
                        )}
                    </View>
                </View>

                 {/* Appearance */}
                 <View style={styles.section}>
                     <View style={styles.sectionHeader}>
                         <View style={[styles.sectionIcon, { backgroundColor: Colors.primaryMuted }]}>
                             <Ionicons name={mode === 'dark' ? 'moon' : 'sunny'} size={16} color={Colors.primary} />
                         </View>
                         <Text style={styles.sectionTitle}>Appearance</Text>
                     </View>
                     <View style={styles.themeCard}>
                         <View style={styles.themeIntro}>
                             <View style={[styles.themeIcon, { backgroundColor: mode === 'dark' ? '#262626' : '#FFF7E6' }]}>
                                 <Ionicons name={mode === 'dark' ? 'moon-outline' : 'sunny-outline'} size={20} color={mode === 'dark' ? '#FFFFFF' : Colors.warning} />
                             </View>
                             <View style={styles.themeCopy}>
                                 <Text style={styles.themeTitle}>{mode === 'dark' ? 'Dark appearance' : 'Light appearance'}</Text>
                                 <Text style={styles.themeDescription}>Choose how EmergencyLink looks on your device</Text>
                             </View>
                         </View>
                         <View style={styles.themeOptions}>
                             {[
                                 { id: 'light', label: 'Light', icon: 'sunny-outline' },
                                 { id: 'dark', label: 'Dark', icon: 'moon-outline' },
                             ].map((option) => (
                                 <TouchableOpacity
                                     key={option.id}
                                     style={[styles.themeOption, mode === option.id && styles.themeOptionActive]}
                                     onPress={() => changeTheme(option.id)}
                                     activeOpacity={0.8}
                                 >
                                     <Ionicons name={option.icon} size={17} color={mode === option.id ? Colors.primary : Colors.textMuted} />
                                     <Text style={[styles.themeOptionText, mode === option.id && styles.themeOptionTextActive]}>{option.label}</Text>
                                     {mode === option.id && <Ionicons name="checkmark-circle" size={17} color={Colors.primary} />}
                                 </TouchableOpacity>
                             ))}
                         </View>
                     </View>
                 </View>

                 {/* Quick Actions */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: Colors.glass }]}>
                            <Ionicons name="settings" size={16} color={Colors.textSecondary} />
                        </View>
                        <Text style={styles.sectionTitle}>Quick Actions</Text>
                    </View>

                    <View style={styles.actionsCard}>
                        <TouchableOpacity style={styles.actionRow}>
                            <View style={styles.actionLeft}>
                                <View style={[styles.actionIcon, { backgroundColor: Colors.infoBg }]}>
                                    <Ionicons name="document-text" size={18} color={Colors.info} />
                                </View>
                                <Text style={styles.actionText}>Response History</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <TouchableOpacity style={styles.actionRow}>
                            <View style={styles.actionLeft}>
                                <View style={[styles.actionIcon, { backgroundColor: Colors.warningBg }]}>
                                    <Ionicons name="notifications" size={18} color={Colors.warning} />
                                </View>
                                <Text style={styles.actionText}>Notification Settings</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <TouchableOpacity style={styles.actionRow}>
                            <View style={styles.actionLeft}>
                                <View style={[styles.actionIcon, { backgroundColor: Colors.successBg }]}>
                                    <Ionicons name="help-circle" size={18} color={Colors.success} />
                                </View>
                                <Text style={styles.actionText}>Help & Support</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Logout Button */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="log-out-outline" size={22} color={Colors.primary} />
                        <Text style={styles.logoutText}>Sign Out</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ height: Spacing.huge }} />
            </ScrollView>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    headerGradient: {
        paddingTop: Spacing.huge + 20,
        paddingBottom: Spacing.xxxl + 40,
        alignItems: 'center',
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
        top: -60,
        right: -60,
    },
    decorCircle2: {
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        bottom: 20,
        left: -40,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: Spacing.lg,
    },
    avatarOuter: {
        padding: 4,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    avatarGradient: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    editButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.bgCard,
        borderWidth: 2,
        borderColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: Typography.h3,
        fontFamily: Typography.fontBold,
        color: Colors.white,
        marginBottom: Spacing.sm,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.round,
        gap: Spacing.xs,
        marginBottom: Spacing.sm,
    },
    typeText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontMedium,
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    verifiedText: {
        color: '#86EFAC',
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontMedium,
    },
    emailVerificationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.round,
        gap: Spacing.xs,
        marginTop: Spacing.sm,
    },
    emailVerificationText: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontMedium,
    },
    availabilityWrapper: {
        marginTop: -50,
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    availabilityCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        ...Shadows.md,
    },
    availabilityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    availabilityDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: Spacing.sm,
    },
    availabilityTitle: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
    },
    availabilityContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    availabilityInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: Spacing.md,
    },
    availabilityIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    availabilityDesc: {
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontRegular,
        color: Colors.textSecondary,
    },
    section: {
        paddingHorizontal: Spacing.xl,
        marginTop: Spacing.lg,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    sectionIcon: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    sectionTitle: {
        fontSize: Typography.body,
        fontFamily: Typography.fontSemiBold,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        overflow: 'hidden',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontRegular,
        color: Colors.textMuted,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: Typography.body,
        color: Colors.text,
        fontFamily: Typography.fontMedium,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginHorizontal: Spacing.lg,
    },
    actionsCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        overflow: 'hidden',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.lg,
    },
    actionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    actionText: {
        fontSize: Typography.body,
        color: Colors.text,
        fontFamily: Typography.fontMedium,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        gap: Spacing.sm,
    },
    logoutText: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.textSecondary,
    },
    themeCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
        padding: Spacing.lg,
    },
    themeIntro: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    themeIcon: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    themeCopy: { flex: 1 },
    themeTitle: {
        color: Colors.text,
        fontSize: Typography.body,
        fontFamily: Typography.fontSemiBold,
        marginBottom: 3,
    },
    themeDescription: {
        color: Colors.textSecondary,
        fontSize: Typography.caption,
        fontFamily: Typography.fontRegular,
    },
    themeOptions: { gap: Spacing.sm },
    themeOption: {
        minHeight: 46,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        backgroundColor: Colors.glass,
    },
    themeOptionActive: {
        borderColor: Colors.borderFocus,
        backgroundColor: Colors.primaryMuted,
    },
    themeOptionText: {
        flex: 1,
        marginLeft: Spacing.sm,
        color: Colors.textSecondary,
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontMedium,
    },
    themeOptionTextActive: { color: Colors.text, fontFamily: Typography.fontSemiBold },
});

export default ProfileScreen;
