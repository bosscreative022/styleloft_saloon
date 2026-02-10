import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ToastAndroid,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import client, { setAuthToken } from '../../../api/client';

const ReportsScreen = () => {
  const navigation = useNavigation<any>();

  const [allAppointments, setAllAppointments] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const filters = ['All', 'Today', 'Weekly', 'Monthly'];

  const [revenue, setRevenue] = useState(0);
  const [bookings, setBookings] = useState(0);
  // Added state for status counts
  const [completeCount, setCompleteCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [cancelCount, setCancelCount] = useState(0);
  const [topServices, setTopServices] = useState<any[]>([]);

  /* ================= LOAD REPORT DATA ================= */

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (allAppointments.length > 0) {
      applyFilter(activeFilter);
    }
  }, [activeFilter, allAppointments]);

  const loadAllData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) setAuthToken(token);

      const res = await client.get('admin/appointments/');
      const list = Array.isArray(res.data) ? res.data : [];

      setAllAppointments(list);
    } catch (e: any) {

    }
  };

  const applyFilter = (filterType: string) => {
    let filtered = [...allAppointments];
    const now = new Date();

    // Helper to clear time part for date comparison
    const clearTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const today = clearTime(now);

    if (filterType === 'Today') {
      const todayStr = now.toISOString().split('T')[0];
      filtered = filtered.filter((a: any) => a.appointment_date === todayStr);
    }
    else if (filterType === 'Weekly') {
      // Last 7 days
      const lastWeek = new Date(today);
      lastWeek.setDate(today.getDate() - 7);

      filtered = filtered.filter((a: any) => {
        const d = new Date(a.appointment_date);
        return d >= lastWeek && d <= today;
      });
    }
    else if (filterType === 'Monthly') {
      // Current Month
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      filtered = filtered.filter((a: any) => {
        const d = new Date(a.appointment_date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      });
    }
    // 'All' does not filter

    calculateStats(filtered);
  };

  const calculateStats = (list: any[]) => {
    // Revenue
    const totalRevenue = list.reduce(
      (sum: number, a: any) => sum + Number(a.grand_total || 0),
      0
    );
    setRevenue(totalRevenue);
    setBookings(list.length);

    // Status counts
    const completed = list.filter((x: any) => x.status?.toLowerCase() === 'completed' || x.status?.toLowerCase() === 'done').length;
    const pending = list.filter((x: any) => x.status?.toLowerCase() === 'pending' || x.status?.toLowerCase() === 'booked').length;
    const canceled = list.filter((x: any) => x.status?.toLowerCase() === 'canceled' || x.status?.toLowerCase() === 'cancelled').length;

    setCompleteCount(completed);
    setPendingCount(pending);
    setCancelCount(canceled);

    // Top Services
    const counts: any = {};
    list.forEach((ppt: any) => {
      if (Array.isArray(ppt.services)) {
        ppt.services.forEach((s: any) => {
          const name = s.service_name_snapshot || s.name || 'Service';
          if (!counts[name]) {
            counts[name] = {
              name,
              count: 0,
              category: s.category_name || s.category || 'General'
            };
          }
          counts[name].count += 1;
        });
      }
    });

    const sorted = Object.values(counts)
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 5);

    setTopServices(sorted);
  };

  /* ================= EXPORT REPORT ================= */

  /* ================= EXPORT REPORT ================= */

  const processForExport = (data: any[]) => {
    return data.map(item => {
      // Flatten services list to a string
      const servicesStr = Array.isArray(item.services)
        ? item.services.map((s: any) => s.service_name_snapshot || s.name).join(' | ')
        : '';

      return {
        'Date': item.appointment_date,
        'Time': item.appointment_time,
        'Customer Name': item.customer_name,
        'Phone': item.customer_phone,
        'Status': item.status,
        'Services': servicesStr,
        'Subtotal': item.sub_total,
        'Discount': item.discount,
        'Grand Total': item.grand_total,
        'Payment Mode': item.payment_mode || 'N/A'
      };
    });
  };

  const convertToCSV = (arr: any[]) => {
    if (!arr || arr.length === 0) return '';
    const keys = Object.keys(arr[0]);
    const header = keys.join(',') + '\n';
    const rows = arr.map(obj => {
      return keys.map(k => {
        let cell = obj[k] === null || obj[k] === undefined ? '' : obj[k];
        cell = String(cell).replace(/"/g, '""'); // Escape double quotes
        return `"${cell}"`;
      }).join(',');
    }).join('\n');
    return header + rows;
  };

  const handleExport = async () => {
    try {
      if (!allAppointments || allAppointments.length === 0) {
        Alert.alert('No Data', 'No records to export');
        return;
      }

      const cleanData = processForExport(allAppointments);
      const csv = convertToCSV(cleanData);

      // Use DownloadDirectoryPath for direct user access
      const fileName = `StyleLoft_Report_${new Date().toISOString().split('T')[0]}.csv`;
      const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;



      // Write file to Downloads folder
      await RNFS.writeFile(downloadPath, csv, 'utf8');

      // Verify file was written
      const fileExists = await RNFS.exists(downloadPath);
      if (!fileExists) {
        Alert.alert('Error', 'Failed to save export file.');
        return;
      }



      // Show Android Toast Notification
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          `✅ Report downloaded: ${fileName}`,
          ToastAndroid.LONG
        );
      }

      // Success Alert with file location
      Alert.alert(
        '✅ Export Successful!',
        `Report has been downloaded to:\n\n📁 Downloads/${fileName}\n\n${cleanData.length} appointments exported.\n\nOpen your Files app → Downloads to view the report.`,
        [
          {
            text: 'OK',
            style: 'default'
          }
        ]
      );

    } catch (e: any) {


      // Show error toast
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          '❌ Export failed',
          ToastAndroid.SHORT
        );
      }

      Alert.alert(
        'Export Failed',
        `Could not save file. Error: ${e?.message || 'Unknown error'}\n\nPlease check storage permissions.`
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Reports</Text>
          <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
            <Text style={styles.exportText}>Export All</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
          <View style={styles.filterRow}>
            {filters.map((f) => (
              <TouchableOpacity
                key={f}
                style={activeFilter === f ? styles.activeFilter : styles.filterBtn}
                onPress={() => setActiveFilter(f)}
              >
                <Text
                  style={
                    activeFilter === f ? styles.activeFilterText : styles.filterText
                  }
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <Text style={styles.filterInfo}>
          Filtering by:{' '}
          <Text style={styles.highlight}>{activeFilter}</Text>
        </Text>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>REVENUE</Text>
            <Text style={styles.statValue}>₹{revenue}</Text>
            <Text style={styles.statGrowth}>Live</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>BOOKINGS</Text>
            <Text style={styles.statValue}>{bookings}</Text>
            <Text style={styles.statGrowth}>Live</Text>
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
            <Text style={styles.chartValue}>₹{revenue}.00</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Live Data</Text>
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

        {/* Top Services (STATIC FOR NOW) */}
        <Text style={styles.sectionTitle}>Top Services</Text>

        <View style={styles.listCard}>
          {topServices.length === 0 ? (
            <Text style={{ color: '#555', textAlign: 'center', padding: 10 }}>
              No services booked today
            </Text>
          ) : (
            topServices.map((s: any, index: number) => (
              <ServiceItem
                key={index}
                name={s.name}
                category={s.category}
                count={String(s.count || s.total_count || 0)}
              />
            ))
          )}
        </View>

        {/* Booking Status */}
        <Text style={styles.sectionTitle}>Booking Status</Text>

        <View style={styles.statusCard}>
          <View style={styles.donut}>
            <Text style={styles.donutText}>Total{'\n'}Bookings{'\n'}{bookings}</Text>
          </View>

          <View style={styles.statusList}>
            <StatusRow label="Completed" value={String(completeCount)} color="#F7C62F" />
            <StatusRow label="Pending" value={String(pendingCount)} color="#555" />
            <StatusRow label="Canceled" value={String(cancelCount)} color="#E74C3C" />
          </View>
        </View>

        <TouchableOpacity style={styles.exportFullBtn} onPress={handleExport}>
          <Text style={styles.exportFullText}>Export Full Report</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const ServiceItem = ({ name, category, count }: any) => (
  <View style={styles.serviceRow}>
    <View style={{ flex: 1 }}>
      <Text style={styles.serviceName}>{name}</Text>
      <Text style={styles.serviceCategory}>{category}</Text>
    </View>
    <Text style={styles.bookingCount}>
      {count}
      {'\n'}Bookings
    </Text>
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
