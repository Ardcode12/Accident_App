import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
    StatusBar,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Gradients, Shadows, Typography, Spacing, BorderRadius } from '../theme';

const EMERGENCY_CONTACTS = [
    {
        id: '1',
        name: 'Emergency Services',
        number: '112',
        icon: 'alert-circle',
        color: Colors.error,
        gradient: Gradients.error,
        description: 'National Emergency Number',
    },
    {
        id: '2',
        name: 'Ambulance',
        number: '108',
        icon: 'medical',
        color: Colors.success,
        gradient: Gradients.success,
        description: 'Medical Emergency',
    },
    {
        id: '3',
        name: 'Police',
        number: '100',
        icon: 'shield',
        color: Colors.info,
        gradient: ['#60A5FA', '#3B82F6'],
        description: 'Law Enforcement',
    },
    {
        id: '4',
        name: 'Fire Department',
        number: '101',
        icon: 'flame',
        color: '#FB923C',
        gradient: ['#FB923C', '#F97316'],
        description: 'Fire Emergency',
    },
    {
        id: '5',
        name: 'Women Helpline',
        number: '1091',
        icon: 'woman',
        color: '#EC4899',
        gradient: ['#EC4899', '#DB2777'],
        description: 'Women Safety',
    },
    {
        id: '6',
        name: 'Road Accident',
        number: '1073',
        icon: 'car',
        color: Colors.accent,
        gradient: Gradients.accent,
        description: 'Highway Helpline',
    },
];

const EmergencyContactsScreen = () => {
    const styles = createStyles();
    const callNumber = (number) => {
        Linking.openURL(`tel:${number}`);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle={Colors.bg === '#0A0A0A' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header Info */}
                <View style={styles.headerCard}>
                    <View style={styles.headerIconWrapper}>
                        <LinearGradient colors={Gradients.primary} style={styles.headerIcon}>
                            <Ionicons name="call" size={28} color={Colors.white} />
                        </LinearGradient>
                    </View>
                    <Text style={styles.headerTitle}>Emergency Contacts</Text>
                    <Text style={styles.headerDesc}>
                        Quick access to emergency services. Tap to call immediately.
                    </Text>
                </View>

                {/* Emergency Contacts List */}
                <View style={styles.contactsList}>
                    {EMERGENCY_CONTACTS.map((contact) => (
                        <TouchableOpacity
                            key={contact.id}
                            style={styles.contactCard}
                            onPress={() => callNumber(contact.number)}
                            activeOpacity={0.8}
                        >
                            {/* Side accent */}
                            <View style={[styles.sideAccent, { backgroundColor: contact.color }]} />

                            <View style={styles.contactContent}>
                                <View style={[styles.contactIcon, { backgroundColor: `${contact.color}18` }]}>
                                    <Ionicons name={contact.icon} size={24} color={contact.color} />
                                </View>
                                <View style={styles.contactInfo}>
                                    <Text style={styles.contactName}>{contact.name}</Text>
                                    <Text style={styles.contactDesc}>{contact.description}</Text>
                                </View>
                                <View style={styles.callButton}>
                                    <Text style={[styles.contactNumber, { color: contact.color }]}>
                                        {contact.number}
                                    </Text>
                                    <View style={[styles.callIconBg, { backgroundColor: `${contact.color}18` }]}>
                                        <Ionicons name="call" size={16} color={contact.color} />
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Info Section */}
                <View style={styles.infoSection}>
                    <View style={styles.infoCard}>
                        <Ionicons name="information-circle" size={20} color={Colors.info} />
                        <Text style={styles.infoText}>
                            These are standard Indian emergency numbers. The numbers may vary based on your location.
                        </Text>
                    </View>
                </View>

                <View style={{ height: Spacing.huge }} />
            </ScrollView>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    headerCard: {
        backgroundColor: Colors.bgCard,
        margin: Spacing.xl,
        marginBottom: Spacing.md,
        padding: Spacing.xxl,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.borderCard,
    },
    headerIconWrapper: {
        marginBottom: Spacing.lg,
    },
    headerIcon: {
        width: 60,
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        ...Shadows.glow,
    },
    headerTitle: {
        fontSize: Typography.h4,
        fontFamily: Typography.fontBold,
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    headerDesc: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
    contactsList: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.sm,
    },
    contactCard: {
        flexDirection: 'row',
        backgroundColor: Colors.bgCard,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.borderCard,
    },
    sideAccent: {
        width: 4,
    },
    contactContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    contactIcon: {
        width: 50,
        height: 50,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    contactInfo: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    contactName: {
        fontSize: Typography.h6,
        fontFamily: Typography.fontSemiBold,
        color: Colors.text,
        marginBottom: 3,
    },
    contactDesc: {
        fontSize: Typography.bodySmall,
        color: Colors.textMuted,
    },
    callButton: {
        alignItems: 'center',
        gap: Spacing.xs,
    },
    contactNumber: {
        fontSize: Typography.h5,
        fontFamily: Typography.fontBold,
    },
    callIconBg: {
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoSection: {
        paddingHorizontal: Spacing.xl,
        marginTop: Spacing.sm,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.infoBg,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        gap: Spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(96, 165, 250, 0.2)',
    },
    infoText: {
        flex: 1,
        fontSize: Typography.bodySmall,
        color: Colors.info,
        lineHeight: 18,
    },
});

export default EmergencyContactsScreen;
