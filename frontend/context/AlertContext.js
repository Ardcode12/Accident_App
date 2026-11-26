import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useAuth } from './AuthContext';
import { API_URL } from './ApiContext';
import * as Notifications from 'expo-notifications';

const AlertContext = createContext();

// Configure notifications
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export const useAlert = () => {
    const context = useContext(AlertContext);
    if (!context) {
        throw new Error('useAlert must be used within an AlertProvider');
    }
    return context;
};

export const AlertProvider = ({ children }) => {
    const { token, user } = useAuth();
    const [activeAlert, setActiveAlert] = useState(null);
    const [alertHistory, setAlertHistory] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef(null);
    const reconnectTimerRef = useRef(null);
    const appStateRef = useRef(AppState.currentState);

    useEffect(() => {
        if (token && user) {
            connectWebSocket();
        }

        // Listen for app state changes (background → foreground)
        const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            appStateSubscription?.remove();
            clearReconnectTimer();
            disconnectWebSocket();
        };
    }, [token, user]);

    /**
     * When the app comes back to foreground, reconnect the WebSocket
     * immediately and fetch any alerts that were missed while disconnected.
     */
    const handleAppStateChange = (nextAppState) => {
        if (
            appStateRef.current.match(/inactive|background/) &&
            nextAppState === 'active'
        ) {
            console.log('App came to foreground — reconnecting WebSocket...');
            // Close stale connection and reconnect immediately
            if (wsRef.current) {
                try { wsRef.current.close(); } catch (e) { }
                wsRef.current = null;
            }
            clearReconnectTimer();
            connectWebSocket();

            // Also fetch any missed alerts from the backend
            fetchPendingAlerts();
        }
        appStateRef.current = nextAppState;
    };

    /**
     * Fetch pending/alerted accidents from the backend.
     * This catches any alerts that were sent while the WebSocket was disconnected.
     */
    const fetchPendingAlerts = async () => {
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/api/accidents/active`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const accidents = await response.json();
                if (accidents.length > 0) {
                    const latest = accidents[0]; // Most recent
                    console.log(`Fetched ${accidents.length} pending alert(s) from backend`);
                    // Only set if we don't already have an active alert
                    if (!activeAlert || activeAlert.id !== latest.id) {
                        setActiveAlert(latest);
                        setAlertHistory((prev) => {
                            // Avoid duplicates
                            const ids = new Set(prev.map((a) => a.id));
                            const newAlerts = accidents.filter((a) => !ids.has(a.id));
                            return [...newAlerts, ...prev];
                        });

                        // Show notification for missed alert
                        await Notifications.scheduleNotificationAsync({
                            content: {
                                title: '🚨 Accident Alert!',
                                body: `Accident reported at ${latest.location_address || 'nearby location'}`,
                                data: { accident: latest },
                            },
                            trigger: null,
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch pending alerts:', error.message);
        }
    };

    const clearReconnectTimer = () => {
        if (reconnectTimerRef.current) {
            clearTimeout(reconnectTimerRef.current);
            reconnectTimerRef.current = null;
        }
    };

    const connectWebSocket = () => {
        if (!token) return;

        // Don't create duplicate connections
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            console.log('WebSocket already connected');
            setIsConnected(true);
            return;
        }

        // Replace http with ws for WebSocket
        const wsUrl = API_URL.replace('http', 'ws') + `/ws/${token}`;

        try {
            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log('✅ WebSocket connected');
                setIsConnected(true);
                clearReconnectTimer();
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    handleWebSocketMessage(data);
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                setIsConnected(false);
            };

            ws.onclose = () => {
                console.log('WebSocket disconnected');
                setIsConnected(false);
                wsRef.current = null;
                // Attempt to reconnect after 3 seconds (only if app is in foreground)
                clearReconnectTimer();
                reconnectTimerRef.current = setTimeout(() => {
                    if (token && appStateRef.current === 'active') {
                        console.log('Auto-reconnecting WebSocket...');
                        connectWebSocket();
                    }
                }, 3000);
            };

            wsRef.current = ws;
        } catch (error) {
            console.error('Error connecting to WebSocket:', error);
        }
    };

    const disconnectWebSocket = () => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
    };

    const handleWebSocketMessage = async (data) => {
        console.log('Received WebSocket message:', data);

        switch (data.type) {
            case 'NEW_ACCIDENT':
            case 'NEW_ACCIDENT_FALLBACK':
                setActiveAlert(data.accident);
                setAlertHistory((prev) => [data.accident, ...prev]);

                // Show push notification
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: '🚨 Accident Alert!',
                        body: data.message || `New accident reported at ${data.accident.location_address || 'nearby location'}`,
                        data: { accident: data.accident },
                    },
                    trigger: null, // Show immediately
                });
                break;

            case 'ACCIDENT_ACCEPTED':
                // Another driver accepted this accident
                if (activeAlert?.id === data.accident_id) {
                    setActiveAlert(null);
                }
                break;

            case 'ACCIDENT_EXPIRED':
                // Request timed out after 30 minutes
                if (activeAlert?.id === data.accident_id) {
                    setActiveAlert(null);
                }
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: '⏰ Alert Expired',
                        body: data.message || 'The accident request has expired.',
                        data: { accident_id: data.accident_id },
                    },
                    trigger: null,
                });
                break;

            case 'ACCIDENT_REASSIGNED':
                // A nearer driver was assigned, you've been replaced
                if (activeAlert?.id === data.accident_id) {
                    setActiveAlert(null);
                }
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: '📋 Response Reassigned',
                        body: data.message || 'A closer responder has been assigned. Sorry for the inconvenience.',
                        data: { accident_id: data.accident_id },
                    },
                    trigger: null,
                });
                break;

            case 'PONG':
                // Keep-alive response
                break;

            default:
                console.log('Unknown message type:', data.type);
        }
    };

    const clearActiveAlert = () => {
        setActiveAlert(null);
    };

    const value = {
        activeAlert,
        alertHistory,
        isConnected,
        clearActiveAlert,
        setActiveAlert,
    };

    return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
};

export default AlertContext;

