import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ApiProvider } from './context/ApiContext';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import Navigation from './navigation/Navigation';
import { startLocationUpdates, stopLocationUpdates } from './services/LocationService';

export default function App() {
    useEffect(() => {
        // Start sending GPS location to backend for ML detection
        startLocationUpdates();
        return () => stopLocationUpdates();
    }, []);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <ApiProvider>
                    <AuthProvider>
                        <AlertProvider>
                            <Navigation />
                            <StatusBar style="light" />
                        </AlertProvider>
                    </AuthProvider>
                </ApiProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

