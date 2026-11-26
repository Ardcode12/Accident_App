import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Gradients, darkTheme, lightTheme } from '../theme';

const THEME_STORAGE_KEY = '@emergency-link/theme';
const ThemeContext = createContext(null);

const applyTheme = (nextTheme) => {
    Object.assign(Colors, nextTheme.colors);
    Object.assign(Gradients, nextTheme.gradients);
};

export const ThemeProvider = ({ children }) => {
    const [mode, setMode] = useState('dark');
    const [ready, setReady] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(THEME_STORAGE_KEY)
            .then((savedMode) => {
                const nextMode = savedMode === 'light' ? 'light' : 'dark';
                applyTheme(nextMode === 'light' ? lightTheme : darkTheme);
                setMode(nextMode);
            })
            .catch(() => applyTheme(darkTheme))
            .finally(() => setReady(true));
    }, []);

    const changeTheme = (nextMode) => {
        applyTheme(nextMode === 'light' ? lightTheme : darkTheme);
        setMode(nextMode);
        AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch((error) => {
            console.error('Theme preference error:', error);
        });
    };

    const theme = mode === 'light' ? lightTheme : darkTheme;

    return (
        <ThemeContext.Provider value={{ ...theme, mode, isDark: mode === 'dark', changeTheme, ready }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};
