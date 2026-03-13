import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EMERGENCY_CONTACTS = [
    {
        id: '1',
        name: 'Emergency Services',
        number: '112',
        icon: 'alert-circle',
        color: '#DC2626',
        description: 'National Emergency Number',
    },
    {
        id: '2',
        name: 'Ambulance',
        number: '108',
        icon: 'medical',
        color: '#22C55E',
        description: 'Medical Emergency',
    },
    {
        id: '3',
        name: 'Police',
        number: '100',
        icon: 'shield',
        color: '#3B82F6',
        description: 'Law Enforcement',
    },
    {
        id: '4',
        name: 'Fire Department',
        number: '101',
        icon: 'flame',
        color: '#F97316',
        description: 'Fire Emergency',
    },
    {
        id: '5',
        name: 'Women Helpline',
        number: '1091',
        icon: 'woman',
        color: '#EC4899',
        description: 'Women Safety',
    },
    {
        id: '6',
        name: 'Road Accident',
        number: '1073',
        icon: 'car',
        color: '#6366F1',
        description: 'Highway Helpline',
    },
];

const EmergencyContactsScreen = () => {
    const callNumber = (number) => {
        Linking.openURL(`tel:${number}`);
    };

    return (
        <ScrollView style={styles.container}>
            {/* Header Info */}
            <View style={styles.headerCard}>
                <View style={styles.headerIcon}>
                    <Ionicons name="call" size={30} color="#DC2626" />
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
                    >
                        <View style={[styles.contactIcon, { backgroundColor: `${contact.color}15` }]}>
                            <Ionicons name={contact.icon} size={26} color={contact.color} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactName}>{contact.name}</Text>
                            <Text style={styles.contactDesc}>{contact.description}</Text>
                        </View>
                        <View style={styles.callButton}>
                            <Text style={[styles.contactNumber, { color: contact.color }]}>
                                {contact.number}
                            </Text>
                            <Ionicons name="call" size={20} color={contact.color} />
                        </View>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
                <View style={styles.infoCard}>
                    <Ionicons name="information-circle" size={22} color="#3B82F6" />
                    <Text style={styles.infoText}>
                        These are standard Indian emergency numbers. The numbers may vary based on your location.
                    </Text>
                </View>
            </View>

            <View style={{ height: 30 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    headerCard: {
        backgroundColor: '#fff',
        margin: 20,
        marginBottom: 10,
        padding: 25,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FEF2F2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    headerDesc: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        lineHeight: 20,
    },
    contactsList: {
        padding: 20,
        paddingTop: 10,
    },
    contactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    contactIcon: {
        width: 52,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    contactInfo: {
        flex: 1,
        marginLeft: 15,
    },
    contactName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 3,
    },
    contactDesc: {
        fontSize: 13,
        color: '#666',
    },
    callButton: {
        alignItems: 'center',
        gap: 5,
    },
    contactNumber: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoSection: {
        paddingHorizontal: 20,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#EFF6FF',
        borderRadius: 12,
        padding: 15,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: '#3B82F6',
        lineHeight: 18,
    },
});

export default EmergencyContactsScreen;
