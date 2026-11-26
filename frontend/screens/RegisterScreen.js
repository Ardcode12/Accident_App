import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
    Dimensions,
    StatusBar,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
    const styles = createStyles();
    const { register } = useAuth();
    const [userType, setUserType] = useState('ambulance_driver');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        license_number: '',
        ambulance_number: '',
        vehicle_number: '',
        vehicle_type: '',
    });
    const [loading, setLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState(null);
    const [showPassword, setShowPassword] = useState(false);

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    const ambulanceScale = useRef(new Animated.Value(1)).current;
    const volunteerScale = useRef(new Animated.Value(0.95)).current;
    const orb1Anim = useRef(new Animated.Value(0)).current;
    const orb2Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, {
                    toValue: 1,
                    duration: 2500,
                    useNativeDriver: true,
                }),
                Animated.timing(glowAnim, {
                    toValue: 0,
                    duration: 2500,
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Orb animations
        Animated.loop(
            Animated.sequence([
                Animated.timing(orb1Anim, { toValue: 1, duration: 8000, useNativeDriver: true }),
                Animated.timing(orb1Anim, { toValue: 0, duration: 8000, useNativeDriver: true }),
            ])
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(orb2Anim, { toValue: 1, duration: 10000, useNativeDriver: true }),
                Animated.timing(orb2Anim, { toValue: 0, duration: 10000, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    useEffect(() => {
        const activeScale = { toValue: 1.02, friction: 5, tension: 100, useNativeDriver: true };
        const inactiveScale = { toValue: 0.98, friction: 5, tension: 100, useNativeDriver: true };

        if (userType === 'ambulance_driver') {
            Animated.parallel([
                Animated.spring(ambulanceScale, activeScale),
                Animated.spring(volunteerScale, inactiveScale),
            ]).start();
        } else {
            Animated.parallel([
                Animated.spring(ambulanceScale, inactiveScale),
                Animated.spring(volunteerScale, activeScale),
            ]).start();
        }
    }, [userType]);

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleRegister = async () => {
        if (!formData.name || !formData.email || !formData.phone || !formData.password) {
            Alert.alert('Missing Fields', 'Please fill all required fields');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            Alert.alert('Password Mismatch', 'Passwords do not match');
            return;
        }
        if (formData.password.length < 6) {
            Alert.alert('Weak Password', 'Password must be at least 6 characters');
            return;
        }
        if (!formData.license_number) {
            Alert.alert('Missing License', 'License number is required');
            return;
        }

        const userData = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            user_type: userType,
            license_number: formData.license_number,
            ambulance_number: userType === 'ambulance_driver' ? formData.ambulance_number : null,
            vehicle_number: userType === 'volunteer_driver' ? formData.vehicle_number : null,
            vehicle_type: userType === 'volunteer_driver' ? formData.vehicle_type : null,
        };

        setLoading(true);
        const result = await register(userData);
        setLoading(false);

        if (result.success) {
            navigation.navigate('OTPVerification', {
                email: formData.email,
                fromRegistration: true,
            });
        } else {
            Alert.alert('Registration Failed', result.error);
        }
    };

    const renderInput = (icon, placeholder, field, options = {}) => (
        <View
            style={[
                styles.inputContainer,
                focusedInput === field && styles.inputFocused,
            ]}
        >
            <Ionicons
                name={icon}
                size={20}
                color={focusedInput === field ? Colors.primary : Colors.textMuted}
                style={styles.inputIcon}
            />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.textMuted}
                value={formData[field]}
                onChangeText={(value) => updateField(field, value)}
                onFocus={() => setFocusedInput(field)}
                onBlur={() => setFocusedInput(null)}
                {...options}
            />
            {field === 'password' || field === 'confirmPassword' ? (
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={Colors.textMuted}
                    />
                </TouchableOpacity>
            ) : null}
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            {/* Background */}
            <View style={styles.bgContainer}>
                <LinearGradient
                    colors={Gradients.heroSubtle}
                    style={StyleSheet.absoluteFill}
                />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb1,
                        {
                            transform: [
                                { translateY: orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -25] }) },
                            ],
                            opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.55] }),
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb2,
                        {
                            transform: [
                                { translateX: orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) },
                            ],
                            opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.45] }),
                        },
                    ]}
                />
            </View>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Create Account</Text>
                    <Text style={styles.headerSubtitle}>Join the emergency network</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                    >
                        {/* Role Selection */}
                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <LinearGradient colors={Gradients.accent} style={styles.sectionIconBg}>
                                    <Ionicons name="people" size={16} color={Colors.white} />
                                </LinearGradient>
                                <Text style={styles.sectionTitle}>Select Your Role</Text>
                            </View>

                            <View style={styles.roleRow}>
                                <Animated.View style={[styles.roleCardWrapper, { transform: [{ scale: ambulanceScale }] }]}>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        onPress={() => setUserType('ambulance_driver')}
                                    >
                                        <LinearGradient
                                            colors={userType === 'ambulance_driver' ? Gradients.primary : [Colors.surface, Colors.bgCard]}
                                            style={[
                                                styles.roleCard,
                                                userType === 'ambulance_driver' && styles.roleCardActive,
                                            ]}
                                        >
                                            <View style={[styles.roleIconBg, userType === 'ambulance_driver' && styles.roleIconBgActive]}>
                                                <Ionicons
                                                    name="medkit"
                                                    size={26}
                                                    color={userType === 'ambulance_driver' ? Colors.white : Colors.primary}
                                                />
                                            </View>
                                            <Text style={[styles.roleTitle, userType === 'ambulance_driver' && styles.roleTitleActive]}>
                                                Ambulance
                                            </Text>
                                            <Text style={[styles.roleSubtitle, userType === 'ambulance_driver' && styles.roleSubtitleActive]}>
                                                Emergency Driver
                                            </Text>
                                            {userType === 'ambulance_driver' && (
                                                <View style={styles.roleCheck}>
                                                    <Ionicons name="checkmark" size={14} color={Colors.white} />
                                                </View>
                                            )}
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </Animated.View>

                                <Animated.View style={[styles.roleCardWrapper, { transform: [{ scale: volunteerScale }] }]}>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        onPress={() => setUserType('volunteer_driver')}
                                    >
                                        <LinearGradient
                                            colors={userType === 'volunteer_driver' ? Gradients.accent : [Colors.surface, Colors.bgCard]}
                                            style={[
                                                styles.roleCard,
                                                userType === 'volunteer_driver' && styles.roleCardActive,
                                            ]}
                                        >
                                            <View style={[styles.roleIconBg, userType === 'volunteer_driver' && styles.roleIconBgActiveAlt]}>
                                                <Ionicons
                                                    name="hand-left"
                                                    size={26}
                                                    color={userType === 'volunteer_driver' ? Colors.white : Colors.accent}
                                                />
                                            </View>
                                            <Text style={[styles.roleTitle, userType === 'volunteer_driver' && styles.roleTitleActive]}>
                                                Volunteer
                                            </Text>
                                            <Text style={[styles.roleSubtitle, userType === 'volunteer_driver' && styles.roleSubtitleActive]}>
                                                Community Helper
                                            </Text>
                                            {userType === 'volunteer_driver' && (
                                                <View style={[styles.roleCheck, { backgroundColor: Colors.accentDark }]}>
                                                    <Ionicons name="checkmark" size={14} color={Colors.white} />
                                                </View>
                                            )}
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </Animated.View>
                            </View>
                        </View>

                        {/* Personal Info */}
                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <LinearGradient colors={Gradients.secondary} style={styles.sectionIconBg}>
                                    <Ionicons name="person" size={16} color={Colors.white} />
                                </LinearGradient>
                                <Text style={styles.sectionTitle}>Personal Information</Text>
                            </View>
                            {renderInput('person-outline', 'Full Name *', 'name')}
                            {renderInput('mail-outline', 'Email Address *', 'email', {
                                keyboardType: 'email-address',
                                autoCapitalize: 'none',
                            })}
                            {renderInput('call-outline', 'Phone Number *', 'phone', {
                                keyboardType: 'phone-pad',
                            })}
                        </View>

                        {/* Vehicle Details */}
                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <LinearGradient colors={['#FFA502', '#FF6348']} style={styles.sectionIconBg}>
                                    <Ionicons name="car-sport" size={16} color={Colors.white} />
                                </LinearGradient>
                                <Text style={styles.sectionTitle}>
                                    {userType === 'ambulance_driver' ? 'Ambulance Details' : 'Vehicle Details'}
                                </Text>
                            </View>
                            {renderInput('card-outline', 'License Number *', 'license_number')}
                            {userType === 'ambulance_driver' ? (
                                renderInput('bus-outline', 'Ambulance Number', 'ambulance_number')
                            ) : (
                                <>
                                    {renderInput('car-outline', 'Vehicle Number', 'vehicle_number')}
                                    {renderInput('options-outline', 'Vehicle Type (Car, Bike)', 'vehicle_type')}
                                </>
                            )}
                        </View>

                        {/* Security */}
                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <LinearGradient colors={Gradients.success} style={styles.sectionIconBg}>
                                    <Ionicons name="shield-checkmark" size={16} color={Colors.white} />
                                </LinearGradient>
                                <Text style={styles.sectionTitle}>Security</Text>
                            </View>
                            {renderInput('lock-closed-outline', 'Password *', 'password', {
                                secureTextEntry: !showPassword,
                            })}
                            {renderInput('lock-closed-outline', 'Confirm Password *', 'confirmPassword', {
                                secureTextEntry: !showPassword,
                            })}
                            <View style={styles.passwordHint}>
                                <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
                                <Text style={styles.passwordHintText}>Minimum 6 characters required</Text>
                            </View>
                        </View>

                        {/* Register Button */}
                        <TouchableOpacity
                            style={styles.registerBtn}
                            onPress={handleRegister}
                            disabled={loading}
                            activeOpacity={0.85}
                        >
                            <LinearGradient
                                colors={loading ? [Colors.surface, Colors.bgCard] : Gradients.primary}
                                style={styles.registerBtnGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {loading ? (
                                    <ActivityIndicator color={Colors.white} size="small" />
                                ) : (
                                    <>
                                        <Text style={styles.registerBtnText}>Create Account</Text>
                                        <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Login Link */}
                        <View style={styles.loginRow}>
                            <Text style={styles.loginText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <Text style={styles.loginLink}>Sign In</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Terms */}
                        <Text style={styles.termsText}>
                            By creating an account, you agree to our{' '}
                            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                            <Text style={styles.termsLink}>Privacy Policy</Text>
                        </Text>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    bgContainer: {
        ...StyleSheet.absoluteFillObject,
    },
    orb: {
        position: 'absolute',
        borderRadius: 999,
    },
    orb1: {
        width: 280,
        height: 280,
        backgroundColor: Colors.surfaceLighter,
        top: -60,
        right: -80,
    },
    orb2: {
        width: 200,
        height: 200,
        backgroundColor: Colors.surface,
        bottom: 150,
        left: -80,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 60 : 45,
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.md,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.glass,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerCenter: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: Typography.h5,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    headerSubtitle: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        marginTop: 2,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing.massive,
    },
    sectionCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.borderCard,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    sectionIconBg: {
        width: 32,
        height: 32,
        borderRadius: BorderRadius.sm,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
    },
    roleRow: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    roleCardWrapper: {
        flex: 1,
    },
    roleCard: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Colors.border,
        position: 'relative',
    },
    roleCardActive: {
        borderColor: 'transparent',
    },
    roleIconBg: {
        width: 52,
        height: 52,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    roleIconBgActive: {
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    roleIconBgActiveAlt: {
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    roleTitle: {
        fontSize: Typography.body,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
    },
    roleTitleActive: {
        color: Colors.white,
    },
    roleSubtitle: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        marginTop: 2,
    },
    roleSubtitleActive: {
        color: 'rgba(255,255,255,0.8)',
    },
    roleCheck: {
        position: 'absolute',
        top: Spacing.sm,
        right: Spacing.sm,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: Colors.primaryDark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.bgInput,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.md,
        borderWidth: 1.5,
        borderColor: Colors.border,
    },
    inputFocused: {
        borderColor: Colors.borderFocus,
        backgroundColor: Colors.surface,
    },
    inputIcon: {
        marginLeft: Spacing.lg,
    },
    input: {
        flex: 1,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.md,
        fontSize: Typography.body,
        fontFamily: Typography.fontRegular,
        color: Colors.text,
    },
    eyeBtn: {
        padding: Spacing.lg,
    },
    passwordHint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginTop: Spacing.xs,
    },
    passwordHintText: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
    },
    registerBtn: {
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        marginTop: Spacing.md,
        ...Shadows.glow,
    },
    registerBtnGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    registerBtnText: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.white,
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.xxl,
    },
    loginText: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
    },
    loginLink: {
        fontSize: Typography.body,
        fontFamily: Typography.fontBold,
        color: Colors.textSecondary,
    },
    termsText: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
        textAlign: 'center',
        marginTop: Spacing.xl,
        lineHeight: 18,
    },
    termsLink: {
        color: Colors.accent,
    },
});

export default RegisterScreen;
