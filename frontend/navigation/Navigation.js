import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Colors, Gradients, BorderRadius, Shadows } from '../theme';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AlertDetailScreen from '../screens/AlertDetailScreen';
import NavigationScreen from '../screens/NavigationScreen';
import HospitalsScreen from '../screens/HospitalsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: Colors.bg },
        }}
    >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
    </Stack.Navigator>
);

const MainTabs = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;
                switch (route.name) {
                    case 'Dashboard':
                        iconName = focused ? 'home' : 'home-outline';
                        break;
                    case 'Hospitals':
                        iconName = focused ? 'medical' : 'medical-outline';
                        break;
                    case 'Emergency':
                        iconName = focused ? 'call' : 'call-outline';
                        break;
                    case 'Profile':
                        iconName = focused ? 'person' : 'person-outline';
                        break;
                    default:
                        iconName = 'help-outline';
                }
                return (
                    <View style={focused ? styles.activeIconWrapper : null}>
                        <Ionicons name={iconName} size={22} color={color} />
                    </View>
                );
            },
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.textMuted,
            tabBarStyle: {
                backgroundColor: Colors.bgElevated,
                borderTopWidth: 1,
                borderTopColor: Colors.border,
                paddingTop: 8,
                paddingBottom: Platform.OS === 'ios' ? 24 : 10,
                height: Platform.OS === 'ios' ? 85 : 65,
            },
            tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '600',
                marginTop: 4,
            },
            headerShown: false,
        })}
    >
        <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ title: 'Home' }}
        />
        <Tab.Screen
            name="Hospitals"
            component={HospitalsScreen}
            options={{ title: 'Hospitals' }}
        />
        <Tab.Screen
            name="Emergency"
            component={EmergencyContactsScreen}
            options={{ title: 'Emergency' }}
        />
        <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Profile' }}
        />
    </Tab.Navigator>
);

const MainStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerStyle: {
                backgroundColor: Colors.bgElevated,
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 1,
                borderBottomColor: Colors.border,
            },
            headerTintColor: Colors.text,
            headerTitleStyle: {
                fontWeight: '600',
                fontSize: 17,
            },
            cardStyle: { backgroundColor: Colors.bg },
        }}
    >
        <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
        />
        <Stack.Screen
            name="AlertDetail"
            component={AlertDetailScreen}
            options={{
                title: 'Emergency Details',
                headerStyle: {
                    backgroundColor: Colors.bgElevated,
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: Colors.border,
                },
            }}
        />
        <Stack.Screen
            name="Navigation"
            component={NavigationScreen}
            options={{ title: 'Navigate' }}
        />
        <Stack.Screen
            name="OTPVerification"
            component={OTPVerificationScreen}
            options={{ headerShown: false }}
        />
    </Stack.Navigator>
);

const Navigation = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient
                    colors={[Colors.bg, Colors.bgElevated]}
                    style={StyleSheet.absoluteFill}
                />
            </View>
        );
    }

    return (
        <NavigationContainer
            theme={{
                ...DarkTheme,
                colors: {
                    ...DarkTheme.colors,
                    primary: Colors.primary,
                    background: Colors.bg,
                    card: Colors.bgElevated,
                    text: Colors.text,
                    border: Colors.border,
                    notification: Colors.primary,
                },
            }}
        >
            {isAuthenticated ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    activeIconWrapper: {
        backgroundColor: Colors.primaryMuted,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: BorderRadius.full,
    },
});

export default Navigation;
