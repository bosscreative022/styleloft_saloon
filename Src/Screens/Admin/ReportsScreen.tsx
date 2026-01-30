import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const ReportsScreen = () => {
    const navigation = useNavigation<any>();
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Reports</Text>
                    <TouchableOpacity style={styles.exportBtn}>
                        <Text style={styles.exportText}>Export</Text>
                    </TouchableOpacity>
                </View>

                {/* Filters */}
                <View style={styles.filterRow}>
                    <TouchableOpacity style={styles.activeFilter}>
                        <Text style={styles.activeFilterText}>This Month</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.filterBtn}>
                        <Text style={styles.filterText}>Category</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.filterBtn}
                        onPress={() => navigation.navigate('ServiceSetting')}
                    >
                        <Text style={styles.filterText}>Service</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.filterInfo}>
                    Filtering by: <Text style={styles.highlight}>Oct 1 - Oct 31, 2023</Text>
                </Text>

                {/* Stats Cards */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>REVENUE</Text>
                        <Text style={styles.statValue}>$12,450</Text>
                        <Text style={styles.statGrowth}>+12%</Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>BOOKINGS</Text>
                        <Text style={styles.statValue}>142</Text>
                        <Text style={styles.statGrowth}>+5%</Text>
                    </View>
                </View>

                {/* Revenue Overview */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Revenue Overview</Text>
                    <Text style={styles.link}>Details</Text>
                </View>

                <View style={styles.chartCard}>
                    <Text style={styles.chartLabel}>Total Income</Text>
                    <View style={styles.chartHeader}>
                        <Text style={styles.chartValue}>$12,450.00</Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>+8.5% vs last mo</Text>
                        </View>
                    </View>

                    {/* Graph Placeholder */}
                    <View style={styles.graphPlaceholder}>
                        <View style={styles.weekRow}>
                            <Text style={styles.week}>W1</Text>
                            <Text style={styles.week}>W2</Text>
                            <Text style={styles.weekActive}>W3</Text>
                            <Text style={styles.week}>W4</Text>
                        </View>
                    </View>
                </View>

                {/* Top Services */}
                <Text style={styles.sectionTitle}>Top Services</Text>

                <View style={styles.listCard}>
                    <ServiceItem rank="1" name="Balayage" category="Coloring Category" count="45" />
                    <ServiceItem rank="2" name="Men’s Cut" category="Haircut Category" count="32" />
                    <ServiceItem rank="3" name="Gel Manicure" category="Nails Category" count="28" />
                </View>

                {/* Booking Status */}
                <Text style={styles.sectionTitle}>Booking Status</Text>

                <View style={styles.statusCard}>
                    <View style={styles.donut}>
                        <Text style={styles.donutText}>Total{'\n'}142</Text>
                    </View>

                    <View style={styles.statusList}>
                        <StatusRow label="Completed" value="106" color="#F7C62F" />
                        <StatusRow label="Pending" value="22" color="#555" />
                        <StatusRow label="Canceled" value="14" color="#E74C3C" />
                    </View>
                </View>

                {/* Export Button */}
                <TouchableOpacity style={styles.exportFullBtn}>
                    <Text style={styles.exportFullText}>Export Full Report</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
};

const ServiceItem = ({ rank, name, category, count }: any) => (
    <View style={styles.serviceRow}>
     

        <View style={{ flex: 1 }}>
            <Text style={styles.serviceName}>{name}</Text>
            <Text style={styles.serviceCategory}>{category}</Text>
        </View>

        <Text style={styles.bookingCount}>{count}{"\n"}Bookings</Text>
    </View>
);

const StatusRow = ({ label, value, color }: any) => (
    <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.statusLabel}>{label}</Text>
        <Text style={styles.statusValue}>{value}</Text>
    </View>
);

export default ReportsScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0B',
        paddingHorizontal: 16,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 16,
    },

    title: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: '700',
    },

    exportBtn: {
        backgroundColor: '#1E1E1E',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
    },

    exportText: {
        color: '#F7C62F',
        fontWeight: '600',
    },

    filterRow: {
        flexDirection: 'row',
        gap: 10,
    },

    activeFilter: {
        backgroundColor: '#F7C62F',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
    },

    activeFilterText: {
        color: '#000',
        fontWeight: '600',
    },

    filterBtn: {
        backgroundColor: '#1E1E1E',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
    },

    filterText: {
        color: '#FFF',
    },

    filterInfo: {
        color: '#AAA',
        marginVertical: 12,
    },

    highlight: {
        color: '#F7C62F',
    },

    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },

    statCard: {
        flex: 1,
        backgroundColor: '#161616',
        padding: 16,
        borderRadius: 16,
    },

    statLabel: {
        color: '#AAA',
        marginBottom: 8,
    },

    statValue: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: '700',
    },

    statGrowth: {
        color: '#2ECC71',
        marginTop: 4,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 16,
    },

    sectionTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '700',
        marginVertical: 12,
    },

    link: {
        color: '#F7C62F',
    },

    chartCard: {
        backgroundColor: '#161616',
        padding: 16,
        borderRadius: 16,
    },

    chartLabel: {
        color: '#AAA',
    },

    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    chartValue: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: '700',
    },

    badge: {
        backgroundColor: '#123F2A',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },

    badgeText: {
        color: '#2ECC71',
        fontSize: 12,
    },

    graphPlaceholder: {
        height: 160,
        marginTop: 16,
        justifyContent: 'flex-end',
    },

    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    week: {
        color: '#666',
    },

    weekActive: {
        color: '#FFF',
        fontWeight: '700',
    },

    listCard: {
        backgroundColor: '#161616',
        borderRadius: 16,
        padding: 16,
    },

    serviceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },

    rankBox: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: '#2A2A2A',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },

    rank: {
        color: '#F7C62F',
        fontWeight: '700',
    },

    serviceName: {
        color: '#FFF',
        fontWeight: '600',
    },

    serviceCategory: {
        color: '#777',
        fontSize: 12,
    },

    bookingCount: {
        color: '#FFF',
        textAlign: 'right',
    },

    statusCard: {
        backgroundColor: '#161616',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
    },

    donut: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 10,
        borderColor: '#F7C62F',
        alignItems: 'center',
        justifyContent: 'center',
    },

    donutText: {
        color: '#FFF',
        textAlign: 'center',
        fontWeight: '700',
    },

    statusList: {
        marginLeft: 16,
        flex: 1,
        justifyContent: 'center',
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },

    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },

    statusLabel: {
        color: '#AAA',
        flex: 1,
    },

    statusValue: {
        color: '#FFF',
    },

    exportFullBtn: {
        backgroundColor: '#F7C62F',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginVertical: 24,
    },

    exportFullText: {
        color: '#000',
        fontWeight: '700',
        fontSize: 16,
    },
});
