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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';
import { Colors, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width } = Dimensions.get('window');
const OTP_LENGTH = 6;

const OTPVerificationScreen = ({ route, navigation }) => {
    const { email, fromRegistration } = route.params || {};
    const { completeLogin } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [countdown, setCountdown] = useState(180); // 3 minutes in seconds
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef([]);

    useEffect(() => {
        // Focus first input on mount
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, []);

    useEffect(() => {
        // Countdown timer
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [countdown]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOtpChange = (value, index) => {
        // Only allow numbers
        if (value && !/^\d+$/.test(value)) return;

        const newOtp = [...otp];

        // Handle paste
        if (value.length > 1) {
            const pastedDigits = value.slice(0, OTP_LENGTH).split('');
            pastedDigits.forEach((digit, i) => {
                if (index + i < OTP_LENGTH) {
                    newOtp[index + i] = digit;
                }
            });
            setOtp(newOtp);

            // Focus last filled input or last input
            const nextIndex = Math.min(index + pastedDigits.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();
            return;
        }

        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all digits entered
        if (newOtp.every(d => d !== '') && newOtp.join('').length === OTP_LENGTH) {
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
            Alert.alert('Error', 'Please enter the complete 6-digit OTP');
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

            if (!response.ok) {
                throw new Error(data.detail || 'Verification failed');
            }

            // If from registration, complete the login to activate session
            if (fromRegistration) {
                Alert.alert(
                    '✅ Email Verified!',
                    'Your email has been verified successfully. Welcome!',
                    [{ 
                        text: 'Continue', 
                        onPress: async () => {
                            const result = await completeLogin();
                            if (!result.success) {
                                navigation.replace('Login');
                            }
                        }
                    }]
                );
            } else {
                // If not from registration (e.g., from profile), just go back
                Alert.alert(
                    '✅ Email Verified!',
                    'Your email has been verified successfully.',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            }
        } catch (error) {
            Alert.alert('Verification Failed', error.message);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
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

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to resend OTP');
            }

            Alert.alert('OTP Sent', 'A new verification code has been sent to your email.');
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

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

            {/* Header with Gradient */}
            <LinearGradient
                colors={[Colors.primary, Colors.primaryDark, '#7F1D1D']}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.decorCircle} />

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.replace('Login');
                        }
                    }}
                >
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>

                <View style={styles.iconContainer}>
                    <View style={styles.iconOuter}>
                        <Ionicons name="mail" size={40} color="#fff" />
                    </View>
                </View>

                <Text style={styles.headerTitle}>Verify Your Email</Text>
                <Text style={styles.headerSubtitle}>
                    We've sent a 6-digit code to
                </Text>
                <Text style={styles.emailText}>{email}</Text>
            </LinearGradient>

            <View style={styles.content}>
                {/* OTP Input */}
                <View style={styles.otpContainer}>
                    <Text style={styles.otpLabel}>Enter Verification Code</Text>
                    <View style={styles.otpInputs}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={ref => inputRefs.current[index] = ref}
                                style={[
                                    styles.otpInput,
                                    digit ? styles.otpInputFilled : {},
                                ]}
                                value={digit}
                                onChangeText={(value) => handleOtpChange(value, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                selectTextOnFocus
                            />
                        ))}
                    </View>

                    {/* Timer */}
                    <View style={styles.timerContainer}>
                        {countdown > 0 ? (
                            <View style={styles.timerRow}>
                                <Ionicons name="time-outline" size={16} color={Colors.gray500} />
                                <Text style={styles.timerText}>
                                    Code expires in <Text style={styles.timerHighlight}>{formatTime(countdown)}</Text>
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.expiredText}>Code has expired</Text>
                        )}
                    </View>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                    style={[styles.verifyButton, loading && styles.buttonDisabled]}
                    onPress={() => handleVerify()}
                    disabled={loading || otp.join('').length !== OTP_LENGTH}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={loading ? [Colors.gray400, Colors.gray500] : [Colors.primary, Colors.primaryDark]}
                        style={styles.verifyButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <>
                                <Text style={styles.verifyButtonText}>Verify Email</Text>
                                <Ionicons name="checkmark-circle" size={20} color="#fff" style={{ marginLeft: 8 }} />
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

                {/* Resend OTP */}
                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn't receive the code?</Text>
                    {canResend ? (
                        <TouchableOpacity
                            onPress={handleResend}
                            disabled={resendLoading}
                        >
                            {resendLoading ? (
                                <ActivityIndicator color={Colors.primary} size="small" />
                            ) : (
                                <Text style={styles.resendLink}>Resend OTP</Text>
                            )}
                        </TouchableOpacity>
                    ) : (
                        <Text style={styles.resendWait}>
                            Resend in {formatTime(countdown)}
                        </Text>
                    )}
                </View>

                {/* Help Text */}
                <View style={styles.helpContainer}>
                    <Ionicons name="information-circle" size={20} color={Colors.secondary} />
                    <Text style={styles.helpText}>
                        Check your spam folder if you don't see the email in your inbox.
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    headerGradient: {
        paddingTop: Spacing.huge,
        paddingBottom: Spacing.xxl,
        paddingHorizontal: Spacing.xl,
        borderBottomLeftRadius: BorderRadius.xxl,
        borderBottomRightRadius: BorderRadius.xxl,
        overflow: 'hidden',
        alignItems: 'center',
    },
    decorCircle: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        top: -80,
        right: -60,
    },
    backButton: {
        position: 'absolute',
        top: Spacing.huge,
        left: Spacing.xl,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        marginBottom: Spacing.lg,
    },
    iconOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: Typography.h3,
        fontWeight: Typography.fontBold,
        color: Colors.white,
        marginBottom: Spacing.xs,
    },
    headerSubtitle: {
        fontSize: Typography.body,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    emailText: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.white,
        marginTop: Spacing.xs,
    },
    content: {
        flex: 1,
        padding: Spacing.xl,
    },
    otpContainer: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        marginTop: Spacing.lg,
        ...Shadows.medium,
    },
    otpLabel: {
        fontSize: Typography.body,
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray700,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    otpInputs: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    otpInput: {
        width: (width - Spacing.xl * 2 - Spacing.xl * 2 - Spacing.sm * 5) / 6,
        height: 56,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        borderColor: Colors.gray200,
        backgroundColor: Colors.gray50,
        fontSize: Typography.h4,
        fontWeight: Typography.fontBold,
        textAlign: 'center',
        color: Colors.gray800,
    },
    otpInputFilled: {
        borderColor: Colors.primary,
        backgroundColor: Colors.errorBg,
    },
    timerContainer: {
        marginTop: Spacing.lg,
        alignItems: 'center',
    },
    timerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    timerText: {
        fontSize: Typography.bodySmall,
        color: Colors.gray500,
    },
    timerHighlight: {
        fontWeight: Typography.fontBold,
        color: Colors.primary,
    },
    expiredText: {
        fontSize: Typography.bodySmall,
        color: Colors.error,
        fontWeight: Typography.fontMedium,
    },
    verifyButton: {
        marginTop: Spacing.xl,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    verifyButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
    },
    verifyButtonText: {
        color: Colors.white,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
    },
    resendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.xl,
        gap: Spacing.xs,
    },
    resendText: {
        fontSize: Typography.body,
        color: Colors.gray500,
    },
    resendLink: {
        fontSize: Typography.body,
        fontWeight: Typography.fontBold,
        color: Colors.primary,
    },
    resendWait: {
        fontSize: Typography.body,
        color: Colors.gray400,
    },
    helpContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.infoBg,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginTop: Spacing.xl,
        gap: Spacing.sm,
    },
    helpText: {
        flex: 1,
        fontSize: Typography.bodySmall,
        color: Colors.secondary,
        lineHeight: 18,
    },
});

export default OTPVerificationScreen;
