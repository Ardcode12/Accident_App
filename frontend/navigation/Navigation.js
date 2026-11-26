import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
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

const MainTabs = () => {
    const insets = useSafeAreaInsets();
    const { isDark } = useTheme();
    const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 8 : 0);

    return (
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
                    <View style={[styles.iconSlot, focused && { backgroundColor: isDark ? Colors.primaryMuted : '#292929' }]}>
                        <Ionicons name={iconName} size={22} color={color} />
                    </View>
                );
            },
            tabBarActiveTintColor: isDark ? Colors.primary : '#FCFBF8',
            tabBarInactiveTintColor: isDark ? Colors.textMuted : '#9A9A96',
            tabBarStyle: {
                backgroundColor: isDark ? Colors.bgElevated : '#111111',
                borderTopWidth: 1,
                borderTopColor: Colors.border,
                paddingTop: 6,
                paddingBottom: bottomInset,
                height: 64 + bottomInset,
            },
            tabBarItemStyle: styles.tabBarItem,
            tabBarIconStyle: styles.tabBarIcon,
            tabBarLabelStyle: {
                fontSize: 11,
                fontFamily: 'Poppins_600SemiBold',
                lineHeight: 15,
                marginTop: 1,
                marginBottom: 2,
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
};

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
                fontFamily: 'Poppins_600SemiBold',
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
    </Stack.Navigator>
);

const Navigation = () => {
    const { isAuthenticated, loading } = useAuth();
    const { colors: activeColors, mode } = useTheme();

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient
                    colors={[activeColors.bg, activeColors.bgElevated]}
                    style={StyleSheet.absoluteFill}
                />
            </View>
        );
    }

    return (
        <NavigationContainer
            key={mode}
            theme={{
                ...DarkTheme,
                colors: {
                    ...DarkTheme.colors,
                    primary: activeColors.primary,
                    background: activeColors.bg,
                    card: activeColors.bgElevated,
                    text: activeColors.text,
                    border: activeColors.border,
                    notification: activeColors.primary,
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
    tabBarItem: {
        paddingVertical: 0,
    },
    tabBarIcon: {
        width: 48,
        height: 34,
    },
    iconSlot: {
        width: 44,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: BorderRadius.full,
    },
});

export default Navigation;
