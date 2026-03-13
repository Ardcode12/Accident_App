import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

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
            headerStyle: {
                backgroundColor: '#DC2626',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}
    >
        <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
        />
        <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ headerShown: false }}
        />
        <Stack.Screen
            name="OTPVerification"
            component={OTPVerificationScreen}
            options={{ headerShown: false }}
        />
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

                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#DC2626',
            tabBarInactiveTintColor: 'gray',
            headerStyle: {
                backgroundColor: '#DC2626',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        })}
    >
        <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ title: 'Dashboard' }}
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
                backgroundColor: '#DC2626',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
                fontWeight: 'bold',
            },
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
            options={{ title: 'Accident Alert' }}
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
        return null; // Or a loading screen
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

export default Navigation;
