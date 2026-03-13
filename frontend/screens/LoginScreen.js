import React, { useState } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState(null);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password');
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
            <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

            {/* Background Gradient */}
            <LinearGradient
                colors={[Colors.primary, Colors.primaryDark, '#7F1D1D']}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Decorative Elements */}
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />
            <View style={styles.decorCircle3} />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Logo Section */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logoOuter}>
                            <View style={styles.logoInner}>
                                <Ionicons name="medkit" size={50} color="#fff" />
                            </View>
                        </View>
                        <Text style={styles.appName}>Emergency Response</Text>
                        <Text style={styles.tagline}>Every Second Saves a Life</Text>

                        {/* Pulse Animation Indicator */}
                        <View style={styles.pulseContainer}>
                            <View style={styles.pulseDot} />
                            <Text style={styles.pulseText}>Ready to Respond</Text>
                        </View>
                    </View>

                    {/* Form Card */}
                    <View style={styles.formCard}>
                        {/* Card Header */}
                        <View style={styles.formHeader}>
                            <Text style={styles.formTitle}>Welcome Back</Text>
                            <Text style={styles.formSubtitle}>Sign in to continue</Text>
                        </View>

                        {/* Email Input */}
                        <View style={[
                            styles.inputWrapper,
                            focusedInput === 'email' && styles.inputWrapperFocused
                        ]}>
                            <View style={styles.inputIconContainer}>
                                <Ionicons
                                    name="mail"
                                    size={20}
                                    color={focusedInput === 'email' ? Colors.primary : Colors.gray400}
                                />
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="Email Address"
                                placeholderTextColor={Colors.gray400}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                onFocus={() => setFocusedInput('email')}
                                onBlur={() => setFocusedInput(null)}
                            />
                        </View>

                        {/* Password Input */}
                        <View style={[
                            styles.inputWrapper,
                            focusedInput === 'password' && styles.inputWrapperFocused
                        ]}>
                            <View style={styles.inputIconContainer}>
                                <Ionicons
                                    name="lock-closed"
                                    size={20}
                                    color={focusedInput === 'password' ? Colors.primary : Colors.gray400}
                                />
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor={Colors.gray400}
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
                                    name={showPassword ? 'eye-off' : 'eye'}
                                    size={20}
                                    color={Colors.gray400}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Login Button */}
                        <TouchableOpacity
                            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={loading ? [Colors.gray400, Colors.gray500] : [Colors.primary, Colors.primaryDark]}
                                style={styles.loginButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <>
                                        <Text style={styles.loginButtonText}>Sign In</Text>
                                        <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.loginButtonIcon} />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Register Button */}
                        <TouchableOpacity
                            style={styles.registerButton}
                            onPress={() => navigation.navigate('Register')}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.registerButtonText}>Create New Account</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <View style={styles.footerIconRow}>
                            <View style={styles.footerIcon}>
                                <Ionicons name="medkit-outline" size={20} color="rgba(255,255,255,0.7)" />
                            </View>
                            <View style={styles.footerIcon}>
                                <Ionicons name="car-outline" size={20} color="rgba(255,255,255,0.7)" />
                            </View>
                            <View style={styles.footerIcon}>
                                <Ionicons name="people-outline" size={20} color="rgba(255,255,255,0.7)" />
                            </View>
                        </View>
                        <Text style={styles.footerText}>
                            Join our network of life-savers
                        </Text>
                        <Text style={styles.footerSubtext}>
                            Ambulance Drivers • Volunteer Responders
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary,
    },
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    decorCircle1: {
        position: 'absolute',
        width: width * 0.8,
        height: width * 0.8,
        borderRadius: width * 0.4,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        top: -width * 0.3,
        right: -width * 0.2,
    },
    decorCircle2: {
        position: 'absolute',
        width: width * 0.6,
        height: width * 0.6,
        borderRadius: width * 0.3,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        bottom: -width * 0.2,
        left: -width * 0.2,
    },
    decorCircle3: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        top: height * 0.15,
        left: -40,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.xxxl,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    logoOuter: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    logoInner: {
        width: 85,
        height: 85,
        borderRadius: 42.5,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    appName: {
        fontSize: Typography.h3,
        fontWeight: Typography.fontBold,
        color: Colors.white,
        marginBottom: Spacing.xs,
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: Typography.body,
        color: 'rgba(255, 255, 255, 0.85)',
        letterSpacing: 0.3,
    },
    pulseContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.lg,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.round,
    },
    pulseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4ADE80',
        marginRight: Spacing.xs,
    },
    pulseText: {
        fontSize: Typography.bodySmall,
        color: 'rgba(255, 255, 255, 0.9)',
        fontWeight: Typography.fontMedium,
    },
    formCard: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.xxl,
        padding: Spacing.xxl,
        ...Shadows.large,
    },
    formHeader: {
        marginBottom: Spacing.xxl,
    },
    formTitle: {
        fontSize: Typography.h4,
        fontWeight: Typography.fontBold,
        color: Colors.gray800,
        marginBottom: Spacing.xs,
    },
    formSubtitle: {
        fontSize: Typography.body,
        color: Colors.gray500,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.gray50,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.lg,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    inputWrapperFocused: {
        borderColor: Colors.primary,
        backgroundColor: Colors.white,
    },
    inputIconContainer: {
        paddingLeft: Spacing.lg,
        paddingRight: Spacing.sm,
    },
    input: {
        flex: 1,
        paddingVertical: Spacing.lg,
        paddingRight: Spacing.lg,
        fontSize: Typography.body,
        color: Colors.gray800,
    },
    eyeButton: {
        padding: Spacing.lg,
    },
    loginButton: {
        marginTop: Spacing.sm,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
    },
    loginButtonText: {
        color: Colors.white,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        letterSpacing: 0.5,
    },
    loginButtonIcon: {
        marginLeft: Spacing.sm,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.gray200,
    },
    dividerText: {
        marginHorizontal: Spacing.lg,
        color: Colors.gray400,
        fontSize: Typography.bodySmall,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    registerButton: {
        borderWidth: 2,
        borderColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
    },
    registerButtonText: {
        color: Colors.primary,
        fontSize: Typography.body,
        fontWeight: Typography.fontSemiBold,
    },
    footer: {
        marginTop: Spacing.xxxl,
        alignItems: 'center',
    },
    footerIconRow: {
        flexDirection: 'row',
        marginBottom: Spacing.md,
    },
    footerIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: Spacing.xs,
    },
    footerText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: Typography.body,
        fontWeight: Typography.fontMedium,
        marginBottom: Spacing.xs,
    },
    footerSubtext: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: Typography.bodySmall,
    },
});

export default LoginScreen;
