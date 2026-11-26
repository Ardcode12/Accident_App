import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const AlertCard = ({ accident, onPress }) => {
    const styles = createStyles();
    const getSeverityConfig = (severity) => {
        switch (severity) {
            case 'critical':
                return {
                    color: Colors.error,
                    bg: Colors.errorBg,
                    icon: 'alert-circle',
                    label: 'Critical',
                };
            case 'high':
                return {
                    color: '#FB923C',
                    bg: 'rgba(251, 146, 60, 0.12)',
                    icon: 'warning',
                    label: 'High',
                };
            case 'medium':
                return {
                    color: Colors.warning,
                    bg: Colors.warningBg,
                    icon: 'information-circle',
                    label: 'Medium',
                };
            case 'low':
                return {
                    color: Colors.success,
                    bg: Colors.successBg,
                    icon: 'checkmark-circle',
                    label: 'Low',
                };
            default:
                return {
                    color: Colors.textMuted,
                    bg: Colors.glass,
                    icon: 'help-circle',
                    label: 'Unknown',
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
                    label: 'Completed',
                };
            case 'accepted':
            case 'in_progress':
                return {
                    color: Colors.secondary,
                    bg: Colors.secondaryMuted,
                    icon: 'car',
                    label: 'In Progress',
                };
            case 'pending':
            case 'alerted':
                return {
                    color: Colors.warning,
                    bg: Colors.warningBg,
                    icon: 'time',
                    label: 'Pending',
                };
            case 'cancelled':
                return {
                    color: Colors.textMuted,
                    bg: Colors.glass,
                    icon: 'close-circle',
                    label: 'Cancelled',
                };
            default:
                return {
                    color: Colors.textMuted,
                    bg: Colors.glass,
                    icon: 'help-circle',
                    label: 'Unknown',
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

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const severityConfig = getSeverityConfig(accident.severity);
    const statusConfig = getStatusConfig(accident.status);

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
            {/* Side accent */}
            <View style={[styles.sideAccent, { backgroundColor: severityConfig.color }]} />

            <View style={styles.cardContent}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.titleRow}>
                        <View style={[styles.severityIcon, { backgroundColor: severityConfig.bg }]}>
                            <Ionicons name={severityConfig.icon} size={18} color={severityConfig.color} />
                        </View>
                        <View style={styles.titleInfo}>
                            <Text style={styles.title}>Emergency #{accident.id}</Text>
                            <View style={styles.severityRow}>
                                <View style={[styles.severityDot, { backgroundColor: severityConfig.color }]} />
                                <Text style={[styles.severityLabel, { color: severityConfig.color }]}>
                                    {severityConfig.label} Priority
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                        <Ionicons name={statusConfig.icon} size={12} color={statusConfig.color} />
                        <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
                    </View>
                </View>

                {/* Location */}
                <View style={styles.locationBox}>
                    <Ionicons name="location" size={16} color={Colors.textMuted} style={styles.locationIcon} />
                    <Text style={styles.locationText} numberOfLines={2}>
                        {accident.location_address ||
                            `${accident.location_lat?.toFixed(4)}, ${accident.location_lng?.toFixed(4)}`}
                    </Text>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
                            <Text style={styles.metaText}>{formatDate(accident.reported_at)}</Text>
                        </View>

                        {accident.distance_km && (
                            <View style={styles.metaItem}>
                                <Ionicons name="navigate" size={14} color={Colors.textMuted} />
                                <Text style={styles.metaText}>{accident.distance_km} km</Text>
                            </View>
                        )}

                        {accident.eta_minutes && (
                            <View style={styles.metaItem}>
                                <Ionicons name="speedometer" size={14} color={Colors.textMuted} />
                                <Text style={styles.metaText}>{accident.eta_minutes} min</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.arrowBtn}>
                        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const createStyles = () => StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    sideAccent: {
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
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    severityIcon: {
        width: 38,
        height: 38,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    titleInfo: {
        flex: 1,
    },
    title: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
    },
    severityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    severityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    severityLabel: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontMedium,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        gap: 4,
    },
    statusText: {
        fontSize: Typography.caption,
        fontFamily: Typography.fontSemiBold,
    },
    locationBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.glass,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    locationIcon: {
        marginRight: Spacing.sm,
        marginTop: 2,
    },
    locationText: {
        flex: 1,
        fontSize: Typography.bodySmall,
        fontFamily: Typography.fontRegular,
        color: Colors.textSecondary,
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
        fontFamily: Typography.fontRegular,
        color: Colors.textMuted,
    },
    arrowBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: Colors.glass,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default AlertCard;
