import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { setAuthToken } from '../../../api/client';

/* ================= HELPERS ================= */

// Check if date is in current month
const isThisMonth = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();

  return (
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
};

// INR formatter
const formatINR = (amount: number, fixed = false) => {
  const value = fixed ? amount.toFixed(2) : Math.round(amount).toString();
  return `₹${Number(value).toLocaleString('en-IN')}`;
};

/* ================= SCREEN ================= */

const ReportsScreen = () => {
  const navigation = useNavigation<any>();

  const [revenue, setRevenue] = useState(0);
  const [bookings, setBookings] = useState(0);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) setAuthToken(token);

      const res = await client.get('admin/appointments/');
      const list = res.data || [];

      // THIS MONTH DATA
      const monthlyAppointments = list.filter((a: any) =>
        isThisMonth(a.created_at)
      );

      const totalRevenue = monthlyAppointments.reduce(
        (sum: number, a: any) => sum + Number(a.grand_total || 0),
        0
      );

      setRevenue(totalRevenue);
      setBookings(monthlyAppointments.length);
    } catch (err) {
      console.log('Reports error:', err);
    }
  };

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

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>REVENUE</Text>
            <Text style={styles.statValue}>
              {formatINR(revenue)}
            </Text>
            <Text style={styles.statGrowth}>This month</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>BOOKINGS</Text>
            <Text style={styles.statValue}>{bookings}</Text>
            <Text style={styles.statGrowth}>This month</Text>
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
            <Text style={styles.chartValue}>
              {formatINR(revenue, true)}
            </Text>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>This month</Text>
            </View>
          </View>

          {/* Graph placeholder */}
          <View style={styles.graphPlaceholder}>
            <View style={styles.weekRow}>
              <Text style={styles.week}>W1</Text>
              <Text style={styles.week}>W2</Text>
              <Text style={styles.weekActive}>W3</Text>
              <Text style={styles.week}>W4</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.exportFullBtn}>
          <Text style={styles.exportFullText}>Export Full Report</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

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
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#161616',
    padding: 16,
    borderRadius: 16,
  },
  statLabel: {
    color: '#AAA',
  },
  statValue: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
  },
  statGrowth: {
    color: '#2ECC71',
    marginTop: 6,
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
