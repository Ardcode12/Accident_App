import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Dimensions,
    StatusBar,
    Keyboard,
    Animated,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');
const OTP_LENGTH = 6;

const OTPVerificationScreen = ({ route, navigation }) => {
    const styles = createStyles();
    const { email, fromRegistration } = route.params || {};
    const { completeLogin } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [countdown, setCountdown] = useState(180);
    const [canResend, setCanResend] = useState(false);
    const [verificationSuccess, setVerificationSuccess] = useState(false);
    const inputRefs = useRef([]);

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    const successScale = useRef(new Animated.Value(0)).current;
    const successRotate = useRef(new Animated.Value(0)).current;
    const orb1Anim = useRef(new Animated.Value(0)).current;
    const orb2Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.15, duration: 1500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
            ])
        ).start();

        // Orbs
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

        setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 400);
    }, []);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [countdown]);

    useEffect(() => {
        if (verificationSuccess) {
            Animated.parallel([
                Animated.spring(successScale, { toValue: 1, friction: 4, useNativeDriver: true }),
                Animated.timing(successRotate, { toValue: 1, duration: 600, useNativeDriver: true }),
            ]).start();
        }
    }, [verificationSuccess]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOtpChange = (value, index) => {
        if (value && !/^\d+$/.test(value)) return;

        const newOtp = [...otp];
        if (value.length > 1) {
            const digits = value.slice(0, OTP_LENGTH).split('');
            digits.forEach((d, i) => {
                if (index + i < OTP_LENGTH) newOtp[index + i] = d;
            });
            setOtp(newOtp);
            const next = Math.min(index + digits.length, OTP_LENGTH - 1);
            inputRefs.current[next]?.focus();
            return;
        }

        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        if (newOtp.every((d) => d !== '') && newOtp.join('').length === OTP_LENGTH) {
            Keyboard.dismiss();
            handleVerify(newOtp.join(''));
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (otpCode = otp.join('')) => {
        if (otpCode.length !== OTP_LENGTH) {
            Alert.alert('Error', 'Please enter the complete 6-digit code');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp_code: otpCode }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || 'Verification failed');

            if (fromRegistration) {
                setVerificationSuccess(true);
                setLoading(false);
                // Wait for the success animation to display, then complete login
                setTimeout(() => {
                    performCompleteLogin();
                }, 1800);
            } else {
                setLoading(false);
                Alert.alert('Verified!', 'Email verified successfully.', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            }
        } catch (error) {
            setLoading(false);
            Alert.alert('Failed', error.message);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        }
    };

    const performCompleteLogin = async () => {
        try {
            const result = await completeLogin();
            if (result.success) {
                // completeLogin sets token & user in AuthContext, which changes
                // isAuthenticated to true. This swaps AuthStack -> MainStack
                // automatically via Navigation.js. No explicit navigation needed.
                // But as a safety fallback, if we're still on this screen after
                // a short delay, force navigate.
                setTimeout(() => {
                    // If we're still mounted (i.e. navigator didn't swap), force it
                    try {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    } catch (e) {
                        // Screen already unmounted (navigator swapped) — this is expected
                    }
                }, 500);
            } else {
                Alert.alert('Error', 'Failed to complete login. Please login manually.', [
                    { text: 'OK', onPress: () => navigation.replace('Login') },
                ]);
            }
        } catch (error) {
            console.error('completeLogin error:', error);
            Alert.alert('Error', 'Something went wrong. Please login manually.', [
                { text: 'OK', onPress: () => navigation.replace('Login') },
            ]);
        }
    };

    const handleResend = async () => {
        setResendLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/auth/resend-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || 'Failed to resend');

            Alert.alert('Sent!', 'A new code has been sent to your email.');
            setCountdown(180);
            setCanResend(false);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setResendLoading(false);
        }
    };

    const progress = ((180 - countdown) / 180) * 100;

    const spin = successRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            {/* Background */}
            <View style={styles.bgContainer}>
                <LinearGradient colors={Gradients.heroSubtle} style={StyleSheet.absoluteFill} />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb1,
                        {
                            transform: [{ translateY: orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) }],
                            opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.55] }),
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.orb,
                        styles.orb2,
                        {
                            transform: [{ translateX: orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 25] }) }],
                            opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.4] }),
                        },
                    ]}
                />
            </View>

            {/* Success Overlay */}
            {verificationSuccess && (
                <View style={styles.successOverlay}>
                    <LinearGradient colors={Gradients.success} style={styles.successGradient}>
                        <Animated.View
                            style={[
                                styles.successContent,
                                {
                                    transform: [{ scale: successScale }, { rotate: spin }],
                                },
                            ]}
                        >
                            <View style={styles.successIconRing}>
                                <Ionicons name="checkmark" size={60} color={Colors.white} />
                            </View>
                        </Animated.View>
                        <Animated.View style={{ opacity: successScale }}>
                            <Text style={styles.successTitle}>Verified!</Text>
                            <Text style={styles.successSubtitle}>Welcome to EmergencyLink</Text>
                            <ActivityIndicator color={Colors.white} size="small" style={{ marginTop: 24 }} />
                            <Text style={styles.successRedirect}>Setting up your account...</Text>
                        </Animated.View>
                    </LinearGradient>
                </View>
            )}

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.replace('Login'))}
                >
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>
            </View>

            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {/* Icon */}
                <View style={styles.iconSection}>
                    <View style={styles.iconWrapper}>
                        <Animated.View
                            style={[
                                styles.iconGlow,
                                {
                                    transform: [{ scale: pulseAnim }],
                                    opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.6] }),
                                },
                            ]}
                        />
                        <LinearGradient colors={Gradients.primary} style={styles.iconBg}>
                            <Ionicons name="mail-open" size={28} color={Colors.white} />
                        </LinearGradient>
                    </View>
                    <Text style={styles.title}>Check Your Email</Text>
                    <Text style={styles.subtitle}>We sent a verification code to</Text>
                    <Text style={styles.email}>{email}</Text>
                </View>

                {/* OTP Card */}
                <View style={styles.otpCard}>
                    <LinearGradient colors={Gradients.glass} style={styles.otpCardGradient}>
                        <Text style={styles.otpLabel}>Enter 6-digit code</Text>

                        <View style={styles.otpRow}>
                            {otp.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={(ref) => (inputRefs.current[index] = ref)}
                                    style={[styles.otpInput, digit && styles.otpInputFilled]}
                                    value={digit}
                                    onChangeText={(v) => handleOtpChange(v, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    keyboardType="number-pad"
                                    maxLength={1}
                                    selectTextOnFocus
                                />
                            ))}
                        </View>

                        {/* Progress */}
                        <View style={styles.progressSection}>
                            <View style={styles.progressBg}>
                                <Animated.View
                                    style={[
                                        styles.progressFill,
                                        {
                                            width: `${100 - progress}%`,
                                            opacity: glowAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.8, 1],
                                            }),
                                        },
                                    ]}
                                />
                            </View>
                            {countdown > 0 ? (
                                <View style={styles.timerRow}>
                                    <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
                                    <Text style={styles.timerText}>
                                        Expires in <Text style={styles.timerBold}>{formatTime(countdown)}</Text>
                                    </Text>
                                </View>
                            ) : (
                                <Text style={styles.expiredText}>Code expired</Text>
                            )}
                        </View>
                    </LinearGradient>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                    style={styles.verifyBtn}
                    onPress={() => handleVerify()}
                    disabled={loading || otp.join('').length !== OTP_LENGTH}
                    activeOpacity={0.85}
                >
                    <LinearGradient
                        colors={loading ? [Colors.surface, Colors.bgCard] : Gradients.primary}
                        style={styles.verifyBtnGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color={Colors.white} size="small" />
                        ) : (
                            <>
                                <Text style={styles.verifyBtnText}>Verify Code</Text>
                                <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

                {/* Resend */}
                <View style={styles.resendRow}>
                    <Text style={styles.resendText}>Didn't receive the code? </Text>
                    {canResend ? (
                        <TouchableOpacity onPress={handleResend} disabled={resendLoading}>
                            {resendLoading ? (
                                <ActivityIndicator color={Colors.primary} size="small" />
                            ) : (
                                <Text style={styles.resendLink}>Resend</Text>
                            )}
                        </TouchableOpacity>
                    ) : (
                        <Text style={styles.resendWait}>Resend in {formatTime(countdown)}</Text>
                    )}
                </View>

                {/* Help */}
                <View style={styles.helpCard}>
                    <Ionicons name="information-circle" size={18} color={Colors.accent} />
                    <Text style={styles.helpText}>Check your spam folder if you don't see the email.</Text>
                </View>
            </Animated.View>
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
        top: -80,
        right: -80,
    },
    orb2: {
        width: 200,
        height: 200,
        backgroundColor: Colors.surface,
        bottom: 100,
        left: -80,
    },
    successOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 100,
    },
    successGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    successContent: {
        marginBottom: Spacing.xl,
    },
    successIconRing: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successTitle: {
        fontSize: Typography.h2,
        fontFamily: Typography.fontBold,
        color: Colors.white,
        textAlign: 'center',
    },
    successSubtitle: {
        fontSize: Typography.h6,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        marginTop: Spacing.xs,
    },
    successRedirect: {
        fontSize: Typography.caption,
        color: 'rgba(255,255,255,0.7)',
        marginTop: Spacing.sm,
        textAlign: 'center',
    },
    header: {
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
    content: {
        flex: 1,
        paddingHorizontal: Spacing.xl,
    },
    iconSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    iconWrapper: {
        position: 'relative',
        marginBottom: Spacing.lg,
    },
    iconGlow: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: Colors.surfaceLighter,
        top: -12,
        left: -12,
    },
    iconBg: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: Typography.h3,
        fontFamily: Typography.fontBold,
        color: Colors.text,
    },
    subtitle: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
        marginTop: Spacing.xs,
    },
    email: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.primary,
        marginTop: Spacing.xs,
    },
    otpCard: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        marginBottom: Spacing.xl,
    },
    otpCardGradient: {
        padding: Spacing.xl,
    },
    otpLabel: {
        fontSize: Typography.body,
        fontFamily: Typography.fontMedium,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    otpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    otpInput: {
        width: (width - Spacing.xl * 4 - Spacing.sm * 5) / 6,
        height: 58,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        borderColor: Colors.border,
        backgroundColor: Colors.bgInput,
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        textAlign: 'center',
        color: Colors.text,
    },
    otpInputFilled: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surface,
    },
    progressSection: {
        marginTop: Spacing.lg,
    },
    progressBg: {
        height: 4,
        backgroundColor: Colors.surface,
        borderRadius: 2,
        overflow: 'hidden',
        marginBottom: Spacing.md,
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 2,
    },
    timerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.xs,
    },
    timerText: {
        fontSize: Typography.caption,
        color: Colors.textMuted,
    },
    timerBold: {
        fontFamily: Typography.fontBold,
        color: Colors.primary,
    },
    expiredText: {
        fontSize: Typography.caption,
        color: Colors.error,
        fontFamily: Typography.fontMedium,
        textAlign: 'center',
    },
    verifyBtn: {
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    verifyBtnGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    verifyBtnText: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.white,
    },
    resendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.xxl,
    },
    resendText: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
    },
    resendLink: {
        fontSize: Typography.body,
        fontFamily: Typography.fontBold,
        color: Colors.primary,
    },
    resendWait: {
        fontSize: Typography.body,
        color: Colors.textMuted,
    },
    helpCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.accentMuted,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginTop: Spacing.xl,
        gap: Spacing.sm,
        borderWidth: 1,
        borderColor: 'rgba(29, 209, 161, 0.2)',
    },
    helpText: {
        flex: 1,
        fontSize: Typography.bodySmall,
        color: Colors.accent,
        lineHeight: 18,
    },
});

export default OTPVerificationScreen;
