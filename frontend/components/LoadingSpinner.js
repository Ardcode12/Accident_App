import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { Colors, Typography } from '../theme';

const LoadingSpinner = ({ message = 'Loading...' }) => {
    const styles = createStyles();
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.message}>{message}</Text>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.bg,
    },
    message: {
        marginTop: 15,
        fontSize: Typography.h6,
        color: Colors.textSecondary,
    },
});

export default LoadingSpinner;
