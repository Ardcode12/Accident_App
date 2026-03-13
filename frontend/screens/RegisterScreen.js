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

const { width } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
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

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleRegister = async () => {
        if (!formData.name || !formData.email || !formData.phone || !formData.password) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        // License number required for ALL users
        if (!formData.license_number) {
            Alert.alert('Error', 'License number is required for all drivers');
            return;
        }

        const userData = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            user_type: userType,
            license_number: formData.license_number, // Required for all
            ambulance_number: userType === 'ambulance_driver' ? formData.ambulance_number : null,
            vehicle_number: userType === 'volunteer_driver' ? formData.vehicle_number : null,
            vehicle_type: userType === 'volunteer_driver' ? formData.vehicle_type : null,
        };

        setLoading(true);
        const result = await register(userData);
        setLoading(false);

        if (result.success) {
            // Navigate directly to OTP verification screen
            navigation.navigate('OTPVerification', {
                email: formData.email,
                fromRegistration: true
            });
        } else {
            Alert.alert('Registration Failed', result.error);
        }
    };

    const renderInput = (icon, placeholder, field, options = {}) => (
        <View style={[
            styles.inputWrapper,
            focusedInput === field && styles.inputWrapperFocused
        ]}>
            <View style={styles.inputIconContainer}>
                <Ionicons
                    name={icon}
                    size={20}
                    color={focusedInput === field ? Colors.primary : Colors.gray400}
                />
            </View>
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.gray400}
                value={formData[field]}
                onChangeText={(value) => updateField(field, value)}
                onFocus={() => setFocusedInput(field)}
                onBlur={() => setFocusedInput(null)}
                {...options}
            />
        </View>
    );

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
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>

                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Join Our Network</Text>
                    <Text style={styles.headerSubtitle}>Create an account to start saving lives</Text>
                </View>
            </LinearGradient>

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* User Type Selection */}
                    <View style={styles.typeSelectionCard}>
                        <Text style={styles.typeSelectionTitle}>I am registering as</Text>
                        <View style={styles.typeButtons}>
                            <TouchableOpacity
                                style={[
                                    styles.typeButton,
                                    userType === 'ambulance_driver' && styles.typeButtonActive,
                                ]}
                                onPress={() => setUserType('ambulance_driver')}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={userType === 'ambulance_driver'
                                        ? [Colors.primary, Colors.primaryDark]
                                        : [Colors.white, Colors.white]}
                                    style={styles.typeButtonGradient}
                                >
                                    <View style={[
                                        styles.typeIconContainer,
                                        userType === 'ambulance_driver' && styles.typeIconContainerActive
                                    ]}>
                                        <Ionicons
                                            name="medkit"
                                            size={24}
                                            color={userType === 'ambulance_driver' ? '#fff' : Colors.primary}
                                        />
                                    </View>
                                    <Text style={[
                                        styles.typeButtonText,
                                        userType === 'ambulance_driver' && styles.typeButtonTextActive,
                                    ]}>
                                        Ambulance Driver
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.typeButton,
                                    userType === 'volunteer_driver' && styles.typeButtonActive,
                                ]}
                                onPress={() => setUserType('volunteer_driver')}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={userType === 'volunteer_driver'
                                        ? [Colors.primary, Colors.primaryDark]
                                        : [Colors.white, Colors.white]}
                                    style={styles.typeButtonGradient}
                                >
                                    <View style={[
                                        styles.typeIconContainer,
                                        userType === 'volunteer_driver' && styles.typeIconContainerActive
                                    ]}>
                                        <Ionicons
                                            name="people"
                                            size={24}
                                            color={userType === 'volunteer_driver' ? '#fff' : Colors.secondary}
                                        />
                                    </View>
                                    <Text style={[
                                        styles.typeButtonText,
                                        userType === 'volunteer_driver' && styles.typeButtonTextActive,
                                    ]}>
                                        Volunteer
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Basic Info Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.sectionIcon}>
                                <Ionicons name="person" size={18} color={Colors.primary} />
                            </View>
                            <Text style={styles.sectionTitle}>Personal Information</Text>
                        </View>

                        {renderInput('person-outline', 'Full Name *', 'name')}
                        {renderInput('mail-outline', 'Email Address *', 'email', {
                            keyboardType: 'email-address',
                            autoCapitalize: 'none'
                        })}
                        {renderInput('call-outline', 'Phone Number *', 'phone', {
                            keyboardType: 'phone-pad'
                        })}
                    </View>

                    {/* Role-specific Info */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionIcon, { backgroundColor: Colors.infoBg }]}>
                                <Ionicons name="car" size={18} color={Colors.secondary} />
                            </View>
                            <Text style={styles.sectionTitle}>
                                {userType === 'ambulance_driver' ? 'Ambulance Details' : 'Vehicle Details'}
                            </Text>
                        </View>

                        {userType === 'ambulance_driver' ? (
                            <>
                                {renderInput('card-outline', 'License Number *', 'license_number')}
                                {renderInput('bus-outline', 'Ambulance Number', 'ambulance_number')}
                            </>
                        ) : (
                            <>
                                {renderInput('card-outline', 'License Number *', 'license_number')}
                                {renderInput('car-outline', 'Vehicle Number', 'vehicle_number')}
                                {renderInput('options-outline', 'Vehicle Type (Car, Bike)', 'vehicle_type')}
                            </>
                        )}
                    </View>

                    {/* Password Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionIcon, { backgroundColor: Colors.successBg }]}>
                                <Ionicons name="shield-checkmark" size={18} color={Colors.success} />
                            </View>
                            <Text style={styles.sectionTitle}>Security</Text>
                        </View>

                        {renderInput('lock-closed-outline', 'Password *', 'password', {
                            secureTextEntry: true
                        })}
                        {renderInput('lock-closed-outline', 'Confirm Password *', 'confirmPassword', {
                            secureTextEntry: true
                        })}
                    </View>

                    {/* Register Button */}
                    <TouchableOpacity
                        style={[styles.registerButton, loading && styles.registerButtonDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={loading ? [Colors.gray400, Colors.gray500] : [Colors.primary, Colors.primaryDark]}
                            style={styles.registerButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <>
                                    <Text style={styles.registerButtonText}>Create Account</Text>
                                    <Ionicons name="checkmark-circle" size={20} color="#fff" style={{ marginLeft: 8 }} />
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Login Link */}
                    <TouchableOpacity
                        style={styles.loginLink}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.loginLinkText}>
                            Already have an account?{' '}
                            <Text style={styles.loginLinkBold}>Sign In</Text>
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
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
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerContent: {
        alignItems: 'flex-start',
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
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing.huge,
    },
    typeSelectionCard: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        ...Shadows.medium,
    },
    typeSelectionTitle: {
        fontSize: Typography.body,
        color: Colors.gray600,
        marginBottom: Spacing.md,
        textAlign: 'center',
    },
    typeButtons: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    typeButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: Colors.gray200,
    },
    typeButtonActive: {
        borderColor: Colors.primary,
    },
    typeButtonGradient: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    typeIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.errorBg,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    typeIconContainerActive: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    typeButtonText: {
        fontSize: Typography.bodySmall,
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray600,
    },
    typeButtonTextActive: {
        color: Colors.white,
    },
    sectionCard: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        ...Shadows.small,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    sectionIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.errorBg,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    sectionTitle: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray800,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.gray50,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.md,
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
        paddingVertical: Spacing.md,
        paddingRight: Spacing.lg,
        fontSize: Typography.body,
        color: Colors.gray800,
    },
    registerButton: {
        marginTop: Spacing.md,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        ...Shadows.glow,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
    },
    registerButtonText: {
        color: Colors.white,
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
    },
    loginLink: {
        alignItems: 'center',
        marginTop: Spacing.xl,
        marginBottom: Spacing.xxxl,
    },
    loginLinkText: {
        fontSize: Typography.body,
        color: Colors.gray500,
    },
    loginLinkBold: {
        fontWeight: Typography.fontBold,
        color: Colors.primary,
    },
});

export default RegisterScreen;
