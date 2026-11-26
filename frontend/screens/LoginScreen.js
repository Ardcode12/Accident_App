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
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
    const styles = createStyles();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState(null);

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    const orb1Anim = useRef(new Animated.Value(0)).current;
    const orb2Anim = useRef(new Animated.Value(0)).current;
    const orb3Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Main entrance
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();

        // Pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.15,
                    duration: 1500,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Glow animation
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

        // Floating orbs
        const createOrbAnimation = (anim, duration) => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, {
                        toValue: 1,
                        duration: duration,
                        useNativeDriver: true,
                    }),
                    Animated.timing(anim, {
                        toValue: 0,
                        duration: duration,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        };

        createOrbAnimation(orb1Anim, 8000);
        createOrbAnimation(orb2Anim, 10000);
        createOrbAnimation(orb3Anim, 12000);
    }, []);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setLoading(true);
        const result = await login(email, password);
        setLoading(false);
        if (!result.success) {
            Alert.alert('Login Failed', result.error);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            {/* Animated Background */}
            <View style={styles.bgContainer}>
                <LinearGradient
                    colors={Gradients.heroSubtle}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />

                {/* Animated Orbs */}
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb1,
                        {
                            transform: [
                                {
                                    translateY: orb1Anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, -30],
                                    }),
                                },
                                {
                                    translateX: orb1Anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, 20],
                                    }),
                                },
                            ],
                            opacity: glowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.4, 0.7],
                            }),
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb2,
                        {
                            transform: [
                                {
                                    translateY: orb2Anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, 40],
                                    }),
                                },
                                {
                                    translateX: orb2Anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, -25],
                                    }),
                                },
                            ],
                            opacity: glowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.3, 0.5],
                            }),
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb3,
                        {
                            transform: [
                                {
                                    translateY: orb3Anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, -20],
                                    }),
                                },
                            ],
                            opacity: glowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.2, 0.4],
                            }),
                        },
                    ]}
                />

                {/* Grid pattern overlay */}
                <View style={styles.gridOverlay} />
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
                        style={[
                            styles.content,
                            {
                                opacity: fadeAnim,
                                transform: [
                                    { translateY: slideAnim },
                                    { scale: scaleAnim },
                                ],
                            },
                        ]}
                    >
                        {/* Logo Section */}
                        <View style={styles.logoSection}>
                            <View style={styles.logoWrapper}>
                                <Animated.View
                                    style={[
                                        styles.logoGlow,
                                        {
                                            transform: [{ scale: pulseAnim }],
                                            opacity: glowAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.3, 0.6],
                                            }),
                                        },
                                    ]}
                                />
                                <LinearGradient
                                    colors={Gradients.primary}
                                    style={styles.logoContainer}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Ionicons name="pulse" size={32} color={Colors.white} />
                                </LinearGradient>
                            </View>

                            <Text style={styles.brandName}>EmergencyLink</Text>
                            <Text style={styles.tagline}>Rapid Response Network</Text>

                            {/* Status Badge */}
                            <View style={styles.statusBadge}>
                                <View style={styles.statusDotWrapper}>
                                    <Animated.View
                                        style={[
                                            styles.statusPulse,
                                            {
                                                transform: [{ scale: pulseAnim }],
                                                opacity: glowAnim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [0.5, 0],
                                                }),
                                            },
                                        ]}
                                    />
                                    <View style={styles.statusDot} />
                                </View>
                                <Text style={styles.statusText}>System Active</Text>
                            </View>
                        </View>

                        {/* Form Card */}
                        <View style={styles.formCard}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)']}
                                style={styles.formGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 0, y: 1 }}
                            >
                                <View style={styles.formHeader}>
                                    <Text style={styles.formTitle}>Welcome back</Text>
                                    <Text style={styles.formSubtitle}>Sign in to your account</Text>
                                </View>

                                {/* Email Field */}
                                <View style={styles.fieldContainer}>
                                    <Text style={styles.fieldLabel}>Email</Text>
                                    <View
                                        style={[
                                            styles.inputContainer,
                                            focusedInput === 'email' && styles.inputFocused,
                                        ]}
                                    >
                                        <Ionicons
                                            name="mail-outline"
                                            size={20}
                                            color={focusedInput === 'email' ? Colors.primary : Colors.textMuted}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your email"
                                            placeholderTextColor={Colors.textMuted}
                                            value={email}
                                            onChangeText={setEmail}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                            onFocus={() => setFocusedInput('email')}
                                            onBlur={() => setFocusedInput(null)}
                                        />
                                    </View>
                                </View>

                                {/* Password Field */}
                                <View style={styles.fieldContainer}>
                                    <Text style={styles.fieldLabel}>Password</Text>
                                    <View
                                        style={[
                                            styles.inputContainer,
                                            focusedInput === 'password' && styles.inputFocused,
                                        ]}
                                    >
                                        <Ionicons
                                            name="lock-closed-outline"
                                            size={20}
                                            color={focusedInput === 'password' ? Colors.primary : Colors.textMuted}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your password"
                                            placeholderTextColor={Colors.textMuted}
                                            value={password}
                                            onChangeText={setPassword}
                                            secureTextEntry={!showPassword}
                                            onFocus={() => setFocusedInput('password')}
                                            onBlur={() => setFocusedInput(null)}
                                        />
                                        <TouchableOpacity
                                            onPress={() => setShowPassword(!showPassword)}
                                            style={styles.eyeButton}
                                        >
                                            <Ionicons
                                                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                                size={20}
                                                color={Colors.textMuted}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Forgot Password */}
                                <TouchableOpacity style={styles.forgotBtn}>
                                    <Text style={styles.forgotText}>Forgot password?</Text>
                                </TouchableOpacity>

                                {/* Login Button */}
                                <TouchableOpacity
                                    style={styles.loginBtn}
                                    onPress={handleLogin}
                                    disabled={loading}
                                    activeOpacity={0.85}
                                >
                                    <LinearGradient
                                        colors={loading ? [Colors.surface, Colors.bgCard] : Gradients.primary}
                                        style={styles.loginBtnGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color={Colors.white} size="small" />
                                        ) : (
                                            <>
                                                <Text style={styles.loginBtnText}>Sign In</Text>
                                                <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                                            </>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>

                                {/* Divider */}
                                <View style={styles.divider}>
                                    <View style={styles.dividerLine} />
                                    <Text style={styles.dividerText}>or continue with</Text>
                                    <View style={styles.dividerLine} />
                                </View>

                                {/* Social Buttons */}
                                <View style={styles.socialRow}>
                                    <TouchableOpacity style={styles.socialBtn}>
                                        <Ionicons name="logo-google" size={22} color={Colors.text} />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.socialBtn}>
                                        <Ionicons name="logo-apple" size={22} color={Colors.text} />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.socialBtn}>
                                        <Ionicons name="finger-print" size={22} color={Colors.text} />
                                    </TouchableOpacity>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Register Link */}
                        <View style={styles.registerSection}>
                            <Text style={styles.registerText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                <Text style={styles.registerLink}>Create Account</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Security Badge */}
                        <View style={styles.securityBadge}>
                            <Ionicons name="shield-checkmark" size={14} color={Colors.accent} />
                            <Text style={styles.securityText}>256-bit SSL Encrypted</Text>
                        </View>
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
        width: 300,
        height: 300,
        backgroundColor: Colors.surfaceLighter,
        top: -80,
        right: -80,
        opacity: 0.6,
    },
    orb2: {
        width: 250,
        height: 250,
        backgroundColor: Colors.surfaceLight,
        bottom: height * 0.25,
        left: -100,
        opacity: 0.5,
    },
    orb3: {
        width: 180,
        height: 180,
        backgroundColor: Colors.surface,
        bottom: -60,
        right: -40,
        opacity: 0.4,
    },
    gridOverlay: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.03,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 80 : 60,
        paddingBottom: Spacing.huge,
        justifyContent: 'center',
    },
    content: {
        width: '100%',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    logoWrapper: {
        position: 'relative',
        marginBottom: Spacing.lg,
    },
    logoGlow: {
        position: 'absolute',
        width: 90,
        height: 90,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        top: -13,
        left: -13,
    },
    logoContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        ...Shadows.lg,
    },
    brandName: {
        fontSize: Typography.h2,
        fontFamily: Typography.fontBold,
        color: Colors.text,
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: Typography.body,
        fontFamily: Typography.fontRegular,
        color: Colors.textSecondary,
        marginTop: Spacing.xs,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.lg,
        backgroundColor: Colors.glass,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    statusDotWrapper: {
        width: 12,
        height: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    statusPulse: {
        position: 'absolute',
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: Colors.success,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.success,
    },
    statusText: {
        fontSize: Typography.caption,
        color: Colors.success,
        fontFamily: Typography.fontMedium,
    },
    formCard: {
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        ...Shadows.lg,
    },
    formGradient: {
        padding: Spacing.xl,
    },
    formHeader: {
        marginBottom: Spacing.xxl,
    },
    formTitle: {
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    formSubtitle: {
        fontSize: Typography.body,
        fontFamily: Typography.fontRegular,
        color: Colors.textSecondary,
        marginTop: Spacing.xs,
    },
    fieldContainer: {
        marginBottom: Spacing.lg,
    },
    fieldLabel: {
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontMedium,
        color: Colors.textSecondary,
        marginBottom: Spacing.sm,
        marginLeft: Spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.bgInput,
        borderRadius: BorderRadius.md,
        borderWidth: 1.5,
        borderColor: Colors.border,
    },
    inputFocused: {
        borderColor: Colors.primary,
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
    eyeButton: {
        padding: Spacing.lg,
    },
    forgotBtn: {
        alignSelf: 'flex-end',
        marginBottom: Spacing.xl,
    },
    forgotText: {
        fontSize: Typography.bodySmall,
        color: Colors.textSecondary,
        fontFamily: Typography.fontMedium,
    },
    loginBtn: {
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    loginBtnGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    loginBtnText: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.white,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.xxl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        marginHorizontal: Spacing.md,
        fontSize: Typography.caption,
        fontFamily: Typography.fontRegular,
        color: Colors.textMuted,
    },
    socialRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.lg,
    },
    socialBtn: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    registerSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.xxl,
    },
    registerText: {
        fontSize: Typography.body,
        fontFamily: Typography.fontRegular,
        color: Colors.textSecondary,
    },
    registerLink: {
        fontSize: Typography.body,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    securityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.xl,
        gap: Spacing.xs,
    },
    securityText: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontRegular,
        color: Colors.textMuted,
    },
});

export default LoginScreen;
