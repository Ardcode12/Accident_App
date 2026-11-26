import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './ApiContext';
// Using native fetch instead of axios to avoid crypto module issue in React Native

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const loadStoredAuth = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            const storedUser = await AsyncStorage.getItem('user');

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error('Error loading stored auth:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw { response: { data } };
            }

            const { access_token, user: userData } = data;

            await AsyncStorage.setItem('token', access_token);
            await AsyncStorage.setItem('user', JSON.stringify(userData));

            setToken(access_token);
            setUser(userData);

            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.response?.data?.detail || 'Login failed',
            };
        }
    };

    const register = async (userData) => {
        try {
            console.log('Registering with URL:', `${API_URL}/api/auth/register`);
            console.log('Registration payload:', JSON.stringify(userData));

            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });

            console.log('Register response status:', response.status);
            const text = await response.text();
            console.log('Register response body:', text);

            let data;
            try {
                data = JSON.parse(text);
            } catch (parseError) {
                console.error('Failed to parse response as JSON:', text);
                return { success: false, error: 'Server returned invalid response' };
            }

            if (!response.ok) {
                throw { response: { data } };
            }

            const { access_token, user: newUser } = data;

            // Store credentials temporarily for login after OTP verification
            // Don't auto-login yet - user needs to verify email first
            await AsyncStorage.setItem('pending_token', access_token);
            await AsyncStorage.setItem('pending_user', JSON.stringify(newUser));

            // Return success with user data (but don't set state - stay on auth screens)
            return { success: true, user: newUser };
        } catch (error) {
            console.error('Register error message:', error.message || 'unknown');
            console.error('Register error details:', JSON.stringify(error.response?.data?.detail || error.message || error, null, 2));
            return {
                success: false,
                error: error.response?.data?.detail || error.message || 'Registration failed',
            };
        }
    };

    // Complete login after OTP verification
    const completeLogin = async () => {
        try {
            const pendingToken = await AsyncStorage.getItem('pending_token');
            const pendingUser = await AsyncStorage.getItem('pending_user');

            console.log('[completeLogin] pendingToken exists:', !!pendingToken);
            console.log('[completeLogin] pendingUser exists:', !!pendingUser);

            if (pendingToken && pendingUser) {
                await AsyncStorage.setItem('token', pendingToken);
                await AsyncStorage.setItem('user', pendingUser);

                // Clear pending data
                await AsyncStorage.removeItem('pending_token');
                await AsyncStorage.removeItem('pending_user');

                console.log('[completeLogin] About to set token and user in state...');
                setToken(pendingToken);
                setUser(JSON.parse(pendingUser));
                console.log('[completeLogin] State updated. isAuthenticated should now be true.');

                return { success: true };
            }
            console.log('[completeLogin] No pending data found!');
            return { success: false, error: 'No pending login found' };
        } catch (error) {
            console.error('[completeLogin] Error:', error);
            return { success: false, error: 'Failed to complete login' };
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
            setToken(null);
            setUser(null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const updateLocation = async (latitude, longitude) => {
        if (!token) return;

        try {
            await fetch(`${API_URL}/api/auth/location`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ location_lat: latitude, location_lng: longitude }),
            });
        } catch (error) {
            console.error('Location update error:', error);
        }
    };

    const value = {
        user,
        token,
        loading,
        login,
        register,
        completeLogin,
        logout,
        updateLocation,
        isAuthenticated: !!token,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
