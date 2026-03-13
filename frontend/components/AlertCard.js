import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const AlertCard = ({ accident, onPress }) => {
    const getSeverityConfig = (severity) => {
        switch (severity) {
            case 'critical':
                return {
                    color: Colors.severityCritical,
                    bg: Colors.errorBg,
                    icon: 'alert-circle',
                    label: 'Critical'
                };
            case 'high':
                return {
                    color: Colors.severityHigh,
                    bg: '#FFF7ED',
                    icon: 'warning',
                    label: 'High'
                };
            case 'medium':
                return {
                    color: Colors.severityMedium,
                    bg: Colors.warningBg,
                    icon: 'information-circle',
                    label: 'Medium'
                };
            case 'low':
                return {
                    color: Colors.severityLow,
                    bg: Colors.successBg,
                    icon: 'checkmark-circle',
                    label: 'Low'
                };
            default:
                return {
                    color: Colors.gray500,
                    bg: Colors.gray100,
                    icon: 'help-circle',
                    label: 'Unknown'
                };
        }
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'completed':
                return {
                    color: Colors.success,
                    bg: Colors.successBg,
                    icon: 'checkmark-done',
                    label: 'Completed'
                };
            case 'accepted':
            case 'in_progress':
                return {
                    color: Colors.secondary,
                    bg: Colors.infoBg,
                    icon: 'car',
                    label: 'In Progress'
                };
            case 'pending':
            case 'alerted':
                return {
                    color: Colors.warning,
                    bg: Colors.warningBg,
                    icon: 'time',
                    label: 'Pending'
                };
            case 'cancelled':
                return {
                    color: Colors.gray500,
                    bg: Colors.gray100,
                    icon: 'close-circle',
                    label: 'Cancelled'
                };
            default:
                return {
                    color: Colors.gray500,
                    bg: Colors.gray100,
                    icon: 'help-circle',
                    label: 'Unknown'
                };
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) {
            return `${diffMins}m ago`;
        } else if (diffHours < 24) {
            return `${diffHours}h ago`;
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        }

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const severityConfig = getSeverityConfig(accident.severity);
    const statusConfig = getStatusConfig(accident.status);

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Severity Indicator Bar */}
            <View style={[styles.severityBar, { backgroundColor: severityConfig.color }]} />

            <View style={styles.cardContent}>
                {/* Header Row */}
                <View style={styles.header}>
                    <View style={styles.titleSection}>
                        <View style={[styles.severityIconContainer, { backgroundColor: severityConfig.bg }]}>
                            <Ionicons
                                name={severityConfig.icon}
                                size={20}
                                color={severityConfig.color}
                            />
                        </View>
                        <View>
                            <Text style={styles.title}>Emergency #{accident.id}</Text>
                            <View style={styles.severityLabelRow}>
                                <View style={[styles.severityDot, { backgroundColor: severityConfig.color }]} />
                                <Text style={[styles.severityLabel, { color: severityConfig.color }]}>
                                    {severityConfig.label} Priority
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                        <Ionicons name={statusConfig.icon} size={12} color={statusConfig.color} />
                        <Text style={[styles.statusText, { color: statusConfig.color }]}>
                            {statusConfig.label}
                        </Text>
                    </View>
                </View>

                {/* Location */}
                <View style={styles.locationRow}>
                    <View style={styles.locationIcon}>
                        <Ionicons name="location" size={16} color={Colors.primary} />
                    </View>
                    <Text style={styles.locationText} numberOfLines={2}>
                        {accident.location_address ||
                            `${accident.location_lat?.toFixed(4)}, ${accident.location_lng?.toFixed(4)}`}
                    </Text>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Ionicons name="time-outline" size={14} color={Colors.gray400} />
                            <Text style={styles.metaText}>{formatDate(accident.reported_at)}</Text>
                        </View>

                        {accident.distance_km && (
                            <View style={styles.metaItem}>
                                <Ionicons name="navigate" size={14} color={Colors.gray400} />
                                <Text style={styles.metaText}>{accident.distance_km} km</Text>
                            </View>
                        )}

                        {accident.eta_minutes && (
                            <View style={styles.metaItem}>
                                <Ionicons name="speedometer" size={14} color={Colors.gray400} />
                                <Text style={styles.metaText}>{accident.eta_minutes} min</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.arrowContainer}>
                        <Ionicons name="chevron-forward" size={20} color={Colors.gray300} />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        overflow: 'hidden',
        ...Shadows.medium,
    },
    severityBar: {
        width: 4,
    },
    cardContent: {
        flex: 1,
        padding: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    titleSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    severityIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    title: {
        fontSize: Typography.h6,
        fontWeight: Typography.fontSemiBold,
        color: Colors.gray800,
    },
    severityLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    severityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    severityLabel: {
        fontSize: Typography.caption,
        fontWeight: Typography.fontMedium,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.round,
        gap: 4,
    },
    statusText: {
        fontSize: Typography.caption,
        fontWeight: Typography.fontSemiBold,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.gray50,
        padding: Spacing.sm,
        borderRadius: BorderRadius.sm,
        marginBottom: Spacing.md,
    },
    locationIcon: {
        marginRight: Spacing.xs,
        marginTop: 2,
    },
    locationText: {
        flex: 1,
        fontSize: Typography.bodySmall,
        color: Colors.gray600,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.lg,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: Typography.caption,
        color: Colors.gray500,
    },
    arrowContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.gray50,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default AlertCard;
