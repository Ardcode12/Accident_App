// Professional Dark Theme - Emergency Response App
// Cohesive color palette with proper harmony

export const Colors = {
    // Primary - Coral Red (softer, more elegant)
    primary: '#FF6B6B',
    primaryDark: '#EE5A5A',
    primaryLight: '#FF8A8A',
    primaryMuted: 'rgba(255, 107, 107, 0.15)',
    primaryGlow: 'rgba(255, 107, 107, 0.4)',

    // Secondary - Ocean Blue
    secondary: '#4ECDC4',
    secondaryDark: '#3DBDB5',
    secondaryLight: '#6EE7DF',
    secondaryMuted: 'rgba(78, 205, 196, 0.15)',

    // Accent - Soft Purple
    accent: '#A78BFA',
    accentDark: '#8B5CF6',
    accentLight: '#C4B5FD',
    accentMuted: 'rgba(167, 139, 250, 0.15)',

    // Amber/Gold for highlights
    gold: '#FBBF24',
    goldDark: '#F59E0B',
    goldMuted: 'rgba(251, 191, 36, 0.15)',

    // Status Colors - Softer versions
    success: '#34D399',
    successDark: '#10B981',
    successBg: 'rgba(52, 211, 153, 0.12)',
    successGlow: 'rgba(52, 211, 153, 0.35)',

    warning: '#FBBF24',
    warningDark: '#F59E0B',
    warningBg: 'rgba(251, 191, 36, 0.12)',

    error: '#F87171',
    errorDark: '#EF4444',
    errorBg: 'rgba(248, 113, 113, 0.12)',

    info: '#60A5FA',
    infoDark: '#3B82F6',
    infoBg: 'rgba(96, 165, 250, 0.12)',

    // Severity Colors
    severityCritical: '#F87171',
    severityHigh: '#FB923C',
    severityMedium: '#FBBF24',
    severityLow: '#34D399',

    // Dark Backgrounds - Warm dark tones
    bg: '#0F0F14',
    bgElevated: '#16161D',
    bgCard: '#1C1C26',
    bgCardHover: '#242430',
    bgInput: '#1A1A23',
    bgOverlay: 'rgba(15, 15, 20, 0.95)',

    // Surface colors
    surface: '#202028',
    surfaceLight: '#282832',
    surfaceLighter: '#32323E',

    // Text Colors
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
    textDisabled: '#4B5563',

    // Border Colors
    border: 'rgba(255, 255, 255, 0.08)',
    borderLight: 'rgba(255, 255, 255, 0.05)',
    borderFocus: 'rgba(255, 107, 107, 0.5)',
    borderCard: 'rgba(255, 255, 255, 0.06)',

    // Glass Effect
    glass: 'rgba(255, 255, 255, 0.04)',
    glassLight: 'rgba(255, 255, 255, 0.06)',
    glassMedium: 'rgba(255, 255, 255, 0.08)',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
    glassHighlight: 'rgba(255, 255, 255, 0.12)',

    // Pure colors
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',

    // Legacy support - mapped to dark theme
    gray50: '#F9FAFB',
    gray100: '#32323E',
    gray200: '#282832',
    gray300: '#6B7280',
    gray400: '#6B7280',
    gray500: '#9CA3AF',
    gray600: '#9CA3AF',
    gray700: '#D1D5DB',
    gray800: '#F3F4F6',
    gray900: '#F9FAFB',

    // Dark scale
    dark900: '#0F0F14',
    dark800: '#16161D',
    dark700: '#1C1C26',
    dark600: '#242430',
    dark500: '#32323E',
    dark400: '#404050',
    dark300: '#505062',

    // Compatibility aliases
    inputBackground: '#1A1A23',
    cardBackground: '#1C1C26',
    background: '#0F0F14',
    textPrimary: '#F9FAFB',
};

export const Gradients = {
    // Primary
    primary: ['#FF6B6B', '#EE5A5A'],
    primarySoft: ['#FF8A8A', '#FF6B6B'],

    // Secondary
    secondary: ['#4ECDC4', '#3DBDB5'],
    accent: ['#A78BFA', '#8B5CF6'],

    // Status
    success: ['#34D399', '#10B981'],
    warning: ['#FBBF24', '#F59E0B'],
    error: ['#F87171', '#EF4444'],

    // Special
    sunset: ['#FF6B6B', '#FBBF24'],
    ocean: ['#60A5FA', '#4ECDC4'],
    aurora: ['#A78BFA', '#4ECDC4'],
    fire: ['#FF6B6B', '#FB923C', '#FBBF24'],

    // Dark
    dark: ['#1C1C26', '#16161D'],
    darkReverse: ['#16161D', '#1C1C26'],
    card: ['rgba(28, 28, 38, 0.95)', 'rgba(22, 22, 29, 0.98)'],

    // Glass
    glass: ['rgba(255, 255, 255, 0.06)', 'rgba(255, 255, 255, 0.02)'],
    glassStrong: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.04)'],

    // Hero header
    hero: ['#FF6B6B', '#EE5A5A', '#D64545'],
    heroSubtle: ['#1C1C26', '#16161D', '#0F0F14'],
};

export const Shadows = {
    none: {},
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
        elevation: 12,
    },
    glow: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 6,
    },
    glowSm: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 4,
    },
    glowSuccess: {
        shadowColor: Colors.success,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 6,
    },
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
    },
    // Legacy aliases
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const Typography = {
    fontLight: '300',
    fontRegular: '400',
    fontMedium: '500',
    fontSemiBold: '600',
    fontBold: '700',
    fontExtraBold: '800',
    fontBlack: '900',

    h1: 36,
    h2: 30,
    h3: 26,
    h4: 22,
    h5: 18,
    h6: 16,
    body: 14,
    bodyLarge: 16,
    bodySmall: 12,
    caption: 11,
    tiny: 10,

    lineHeightTight: 1.2,
    lineHeightNormal: 1.5,
    lineHeightRelaxed: 1.7,
};

export const Spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    huge: 48,
    massive: 64,
};

export const BorderRadius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    full: 9999,
    round: 9999,
};

export default {
    Colors,
    Gradients,
    Shadows,
    Typography,
    Spacing,
    BorderRadius,
};
