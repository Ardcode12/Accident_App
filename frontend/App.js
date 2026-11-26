import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import { ApiProvider } from './context/ApiContext';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navigation from './navigation/Navigation';
import { startLocationUpdates, stopLocationUpdates } from './services/LocationService';
import { useFonts } from 'expo-font';
import {
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_400Regular_Italic,
    Poppins_500Medium,
    Poppins_500Medium_Italic,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
    Poppins_900Black,
} from '@expo-google-fonts/poppins';

const ThemedApp = () => {
    const { colors, isDark, ready } = useTheme();

    if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
            <SafeAreaProvider>
                <ApiProvider>
                    <AuthProvider>
                        <AlertProvider>
                            <Navigation />
                            <StatusBar style={isDark ? 'light' : 'dark'} />
                        </AlertProvider>
                    </AuthProvider>
                </ApiProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
};

export default function App() {
    const [fontsLoaded] = useFonts({
        Poppins_300Light,
        Poppins_400Regular,
        Poppins_400Regular_Italic,
        Poppins_500Medium,
        Poppins_500Medium_Italic,
        Poppins_600SemiBold,
        Poppins_700Bold,
        Poppins_800ExtraBold,
        Poppins_900Black,
    });

    useEffect(() => {
        startLocationUpdates();
        return () => stopLocationUpdates();
    }, []);

    if (!fontsLoaded) {
        return <View style={{ flex: 1, backgroundColor: '#0A0A0A' }} />;
    }

    return (
        <ThemeProvider>
            <ThemedApp />
        </ThemeProvider>
    );
}
