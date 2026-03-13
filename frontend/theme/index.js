// Professional Ambulance Color Theme
// Inspired by emergency services: Red, White, and Blue accents

export const Colors = {
    // Primary Colors - Emergency Red
    primary: '#DC2626',
    primaryDark: '#B91C1C',
    primaryLight: '#EF4444',
    primaryGradientStart: '#DC2626',
    primaryGradientEnd: '#991B1B',

    // Secondary Colors - Medical Blue
    secondary: '#1E40AF',
    secondaryDark: '#1E3A8A',
    secondaryLight: '#3B82F6',

    // Accent Colors
    accent: '#0EA5E9',
    accentLight: '#38BDF8',

    // Status Colors
    success: '#059669',
    successLight: '#10B981',
    successBg: '#D1FAE5',

    warning: '#D97706',
    warningLight: '#F59E0B',
    warningBg: '#FEF3C7',

    error: '#DC2626',
    errorLight: '#EF4444',
    errorBg: '#FEE2E2',

    info: '#0284C7',
    infoLight: '#0EA5E9',
    infoBg: '#E0F2FE',

    // Severity Colors (for accidents)
    severityCritical: '#DC2626',
    severityHigh: '#EA580C',
    severityMedium: '#D97706',
    severityLow: '#059669',

    // Neutral Colors
    white: '#FFFFFF',
    black: '#000000',

    // Gray Scale
    gray50: '#F9FAFB',
    gray100: '#F3F4F6',
    gray200: '#E5E7EB',
    gray300: '#D1D5DB',
    gray400: '#9CA3AF',
    gray500: '#6B7280',
    gray600: '#4B5563',
    gray700: '#374151',
    gray800: '#1F2937',
    gray900: '#111827',

    // Background Colors
    background: '#F8FAFC',
    backgroundDark: '#0F172A',
    cardBackground: '#FFFFFF',
    cardBackgroundDark: '#1E293B',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',

    // Shadows
    shadowColor: '#000',
};

export const Gradients = {
    primary: ['#DC2626', '#991B1B'],
    primaryRadial: ['#EF4444', '#DC2626', '#991B1B'],
    secondary: ['#1E40AF', '#1E3A8A'],
    emergency: ['#DC2626', '#B91C1C', '#7F1D1D'],
    sunset: ['#F97316', '#DC2626'],
    medical: ['#0EA5E9', '#1E40AF'],
    dark: ['#1F2937', '#111827'],
    glass: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'],
};

export const Shadows = {
    small: {
        shadowColor: Colors.shadowColor,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    medium: {
        shadowColor: Colors.shadowColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: Colors.shadowColor,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    glow: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
};

export const Typography = {
    // Font Weights
    fontLight: '300',
    fontRegular: '400',
    fontMedium: '500',
    fontSemiBold: '600',
    fontBold: '700',
    fontExtraBold: '800',

    // Font Sizes
    h1: 32,
    h2: 28,
    h3: 24,
    h4: 20,
    h5: 18,
    h6: 16,
    bodyLarge: 16,
    body: 14,
    bodySmall: 12,
    caption: 10,

    // Line Heights
    lineHeightTight: 1.2,
    lineHeightNormal: 1.5,
    lineHeightRelaxed: 1.75,
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    huge: 48,
};

export const BorderRadius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    round: 9999,
};

export const CommonStyles = {
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    card: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        ...Shadows.medium,
    },
    cardElevated: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        ...Shadows.large,
    },
    buttonPrimary: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadows.glow,
    },
    buttonSecondary: {
        backgroundColor: Colors.secondary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadows.medium,
    },
    buttonOutline: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    input: {
        backgroundColor: Colors.gray100,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.lg,
        fontSize: Typography.body,
        color: Colors.gray800,
    },
    inputFocused: {
        borderWidth: 2,
        borderColor: Colors.primary,
        backgroundColor: Colors.white,
    },
    badge: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.round,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.gray200,
        marginVertical: Spacing.lg,
    },
    glassMorphism: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
};

export default {
    Colors,
    Gradients,
    Shadows,
    Typography,
    Spacing,
    BorderRadius,
    CommonStyles,
};
