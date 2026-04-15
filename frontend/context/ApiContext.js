import React, { createContext, useContext } from 'react';

// Change this to your backend URL
// For local development with Expo Go, use your computer's IP address
export const API_URL = 'http://10.217.39.35:8000'; // Update this with your IP

// if the driver ge tehe request then the map should show the path to the accident location and then the driver pick the patient and the map should show for the nearest hospital 
const ApiContext = createContext();

export const useApi = () => {
    const context = useContext(ApiContext);
    if (!context) {
        throw new Error('useApi must be used within an ApiProvider');
    }
    return context;
};

// Custom fetch-based API client (avoids axios crypto issue in React Native)
const createFetchClient = (token) => {
    const headers = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return {
        get: async (url, config = {}) => {
            const response = await fetch(`${API_URL}${url}`, {
                method: 'GET',
                headers: { ...headers, ...config.headers },
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const error = new Error('Request failed');
                error.response = { data, status: response.status };
                throw error;
            }
            return { data };
        },
        post: async (url, body, config = {}) => {
            const response = await fetch(`${API_URL}${url}`, {
                method: 'POST',
                headers: { ...headers, ...config.headers },
                body: JSON.stringify(body),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const error = new Error('Request failed');
                error.response = { data, status: response.status };
                throw error;
            }
            return { data };
        },
        put: async (url, body, config = {}) => {
            const response = await fetch(`${API_URL}${url}`, {
                method: 'PUT',
                headers: { ...headers, ...config.headers },
                body: JSON.stringify(body),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const error = new Error('Request failed');
                error.response = { data, status: response.status };
                throw error;
            }
            return { data };
        },
    };
};

export const ApiProvider = ({ children }) => {
    const createApiClient = (token) => {
        return createFetchClient(token);
    };

    const value = {
        API_URL,
        createApiClient,
    };

    return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
};

export default ApiContext;
