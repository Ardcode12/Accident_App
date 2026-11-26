// EmergencyLink — Professional Dark Theme
// Inspired by sleek monochromatic dark UI (reference design)
// Font: Poppins (via @expo-google-fonts/poppins)

export const Colors = {
    // ── Primary accent ── charcoal/near-black with white contrast
    primary: '#FFFFFF',
    primaryDark: '#E5E5E5',
    primaryLight: '#FFFFFF',
    primaryMuted: 'rgba(255, 255, 255, 0.10)',
    primaryGlow: 'rgba(255, 255, 255, 0.20)',

    // ── Secondary ── subtle warm white/silver
    secondary: '#C8C8C8',
    secondaryDark: '#A0A0A0',
    secondaryLight: '#E8E8E8',
    secondaryMuted: 'rgba(200, 200, 200, 0.12)',

    // ── Accent ── soft silver-grey pill/badge
    accent: '#B0B0B0',
    accentDark: '#888888',
    accentLight: '#D0D0D0',
    accentMuted: 'rgba(176, 176, 176, 0.12)',

    // ── Status ──
    success: '#4ADE80',
    successDark: '#22C55E',
    successBg: 'rgba(74, 222, 128, 0.10)',
    successGlow: 'rgba(74, 222, 128, 0.25)',

    warning: '#FBBF24',
    warningDark: '#F59E0B',
    warningBg: 'rgba(251, 191, 36, 0.10)',

    error: '#F87171',
    errorDark: '#EF4444',
    errorBg: 'rgba(248, 113, 113, 0.10)',

    info: '#60A5FA',
    infoDark: '#3B82F6',
    infoBg: 'rgba(96, 165, 250, 0.10)',

    // ── Severity ──
    severityCritical: '#F87171',
    severityHigh: '#FB923C',
    severityMedium: '#FBBF24',
    severityLow: '#4ADE80',

    // ── Backgrounds ── near-black / deep charcoal
    bg: '#0A0A0A',
    bgElevated: '#111111',
    bgCard: '#181818',
    bgCardHover: '#202020',
    bgInput: '#161616',
    bgOverlay: 'rgba(10, 10, 10, 0.97)',

    // ── Surfaces ──
    surface: '#1E1E1E',
    surfaceLight: '#252525',
    surfaceLighter: '#2E2E2E',

    // ── Text ──
    text: '#FAFAFA',
    textSecondary: '#A3A3A3',
    textMuted: '#737373',
    textDisabled: '#525252',

    // ── Borders ──
    border: 'rgba(255, 255, 255, 0.07)',
    borderLight: 'rgba(255, 255, 255, 0.04)',
    borderFocus: 'rgba(255, 255, 255, 0.35)',
    borderCard: 'rgba(255, 255, 255, 0.06)',

    // ── Glass ──
    glass: 'rgba(255, 255, 255, 0.03)',
    glassLight: 'rgba(255, 255, 255, 0.05)',
    glassMedium: 'rgba(255, 255, 255, 0.07)',
    glassBorder: 'rgba(255, 255, 255, 0.09)',
    glassHighlight: 'rgba(255, 255, 255, 0.12)',

    // ── Pure ──
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',

    // ── Legacy grey aliases (remapped to dark theme) ──
    gray50: '#FAFAFA',
    gray100: '#2E2E2E',
    gray200: '#252525',
    gray300: '#737373',
    gray400: '#737373',
    gray500: '#A3A3A3',
    gray600: '#A3A3A3',
    gray700: '#D4D4D4',
    gray800: '#F5F5F5',
    gray900: '#FAFAFA',

    // ── Dark scale ──
    dark900: '#0A0A0A',
    dark800: '#111111',
    dark700: '#181818',
    dark600: '#202020',
    dark500: '#2E2E2E',
    dark400: '#3D3D3D',
    dark300: '#525252',

    // ── Compatibility aliases ──
    inputBackground: '#161616',
    cardBackground: '#181818',
    background: '#0A0A0A',
    textPrimary: '#FAFAFA',
};

export const Gradients = {
    // ── Primary ── clean dark-to-slightly-lighter
    primary: ['#2A2A2A', '#1A1A1A'],
    primarySoft: ['#333333', '#222222'],

    // ── Secondary ──
    secondary: ['#252525', '#181818'],
    accent: ['#2E2E2E', '#1E1E1E'],

    // ── Status ──
    success: ['#4ADE80', '#22C55E'],
    warning: ['#FBBF24', '#F59E0B'],
    error: ['#F87171', '#EF4444'],

    // ── Dark hero backgrounds ──
    hero: ['#181818', '#111111', '#0A0A0A'],
    heroSubtle: ['#1E1E1E', '#141414', '#0A0A0A'],

    // ── Card ──
    dark: ['#1E1E1E', '#141414'],
    darkReverse: ['#141414', '#1E1E1E'],
    card: ['rgba(30, 30, 30, 0.98)', 'rgba(18, 18, 18, 0.99)'],

    // ── Glass ──
    glass: ['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)'],
    glassStrong: ['rgba(255, 255, 255, 0.09)', 'rgba(255, 255, 255, 0.03)'],

    // ── Tab bar / nav ──
    tabBar: ['#111111', '#0A0A0A'],
};

export const LightColors = {
    ...Colors,
    primary: '#171717',
    primaryDark: '#000000',
    primaryLight: '#404040',
    primaryMuted: 'rgba(23, 23, 23, 0.08)',
    primaryGlow: 'rgba(23, 23, 23, 0.14)',
    secondary: '#525252',
    secondaryDark: '#262626',
    secondaryLight: '#737373',
    secondaryMuted: 'rgba(82, 82, 82, 0.10)',
    accent: '#525252',
    accentDark: '#262626',
    accentLight: '#737373',
    accentMuted: 'rgba(82, 82, 82, 0.10)',
    success: '#15803D',
    successDark: '#166534',
    successBg: '#ECFDF3',
    successGlow: 'rgba(21, 128, 61, 0.16)',
    warning: '#B45309',
    warningDark: '#92400E',
    warningBg: '#FFF7E6',
    error: '#DC2626',
    errorDark: '#B91C1C',
    errorBg: '#FEF2F2',
    info: '#2563EB',
    infoDark: '#1D4ED8',
    infoBg: '#EFF6FF',
    severityCritical: '#DC2626',
    severityHigh: '#C2410C',
    severityMedium: '#B45309',
    severityLow: '#15803D',
    bg: '#F1F0EC',
    bgElevated: '#E8E7E2',
    bgCard: '#FCFBF8',
    bgCardHover: '#F4F3EE',
    bgInput: '#F7F6F2',
    bgOverlay: 'rgba(241, 240, 236, 0.97)',
    surface: '#E1E0DA',
    surfaceLight: '#E8E7E2',
    surfaceLighter: '#D4D2CB',
    text: '#151515',
    textSecondary: '#575757',
    textMuted: '#767676',
    textDisabled: '#9A9892',
    border: '#D4D2CB',
    borderLight: '#E2E0D9',
    borderFocus: '#292929',
    borderCard: '#D8D6CF',
    glass: 'rgba(23, 23, 23, 0.035)',
    glassLight: 'rgba(23, 23, 23, 0.05)',
    glassMedium: 'rgba(23, 23, 23, 0.07)',
    glassBorder: 'rgba(23, 23, 23, 0.10)',
    glassHighlight: 'rgba(23, 23, 23, 0.14)',
    gray50: '#FAFAFA',
    gray100: '#F5F5F5',
    gray200: '#E5E5E5',
    gray300: '#D4D4D4',
    gray400: '#A3A3A3',
    gray500: '#737373',
    gray600: '#525252',
    gray700: '#404040',
    gray800: '#262626',
    gray900: '#171717',
    inputBackground: '#F7F6F2',
    cardBackground: '#FCFBF8',
    background: '#F1F0EC',
    textPrimary: '#151515',
    inverseSurface: '#111111',
    inverseSurfaceElevated: '#1B1B1B',
    inverseText: '#FCFBF8',
    navigationBg: '#111111',
    navigationText: '#FCFBF8',
    navigationMuted: '#9A9A96',
    actionBg: '#111111',
    actionText: '#FCFBF8',
};

export const LightGradients = {
    ...Gradients,
    primary: ['#262626', '#111111'],
    primarySoft: ['#525252', '#262626'],
    secondary: ['#737373', '#404040'],
    accent: ['#525252', '#262626'],
    hero: ['#FCFBF8', '#E8E7E2', '#D4D2CB'],
    heroSubtle: ['#FCFBF8', '#E8E7E2', '#D4D2CB'],
    dark: ['#404040', '#171717'],
    darkReverse: ['#171717', '#404040'],
    card: ['#FCFBF8', '#F4F3EE'],
    glass: ['rgba(23, 23, 23, 0.05)', 'rgba(23, 23, 23, 0.02)'],
    glassStrong: ['rgba(23, 23, 23, 0.09)', 'rgba(23, 23, 23, 0.03)'],
    tabBar: ['#1B1B1B', '#111111'],
};

export const darkTheme = { colors: { ...Colors }, gradients: { ...Gradients } };
export const lightTheme = { colors: LightColors, gradients: LightGradients };

export const Shadows = {
    none: {},
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.55,
        shadowRadius: 24,
        elevation: 12,
    },
    glow: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 6,
    },
    glowSm: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 4,
    },
    glowSuccess: {
        shadowColor: Colors.success,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 6,
    },
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 4,
    },
    // Legacy aliases
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const Typography = {
    // ── Poppins font family names (loaded via expo-font) ──
    fontLight: 'Poppins_300Light',
    fontRegular: 'Poppins_400Regular',
    fontMedium: 'Poppins_500Medium',
    fontSemiBold: 'Poppins_600SemiBold',
    fontBold: 'Poppins_700Bold',
    fontExtraBold: 'Poppins_800ExtraBold',
    fontBlack: 'Poppins_900Black',

    // ── Italic variants ──
    fontRegularItalic: 'Poppins_400Regular_Italic',
    fontMediumItalic: 'Poppins_500Medium_Italic',

    // ── Size scale ──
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

    // ── Line heights ──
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
