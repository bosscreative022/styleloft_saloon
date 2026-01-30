import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { setAuthToken } from '../../../api/client';

const AdminDashboardScreen = () => {
  const navigation = useNavigation<any>();

  const [errorMsg, setErrorMsg] = useState('');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState('--');
  const [todayRevenue, setTodayRevenue] = useState('--');
  const [todayBookings, setTodayBookings] = useState('--');
  const [activeCoupons, setActiveCoupons] = useState('--');
  const [refreshing, setRefreshing] = useState(false);

  // 🔑 employee_code -> full_name
  const [employeeMap, setEmployeeMap] = useState<Record<string, string>>({});

  /* ---------------- DASHBOARD ---------------- */

  const loadDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) setAuthToken(token);

      const res = await client.get('admin/appointments/');
      const list = res.data || [];

      const sorted = [...list].sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      setAppointments(sorted);

      const revenue = list.reduce(
        (sum: number, a: any) => sum + Number(a.grand_total || 0),
        0
      );

      setTodayRevenue(`₹${revenue}`);
      setTodayBookings(String(list.length));
    } catch (e: any) {
      setErrorMsg(e?.response?.data?.detail || 'Unable to connect to server');
    }
  };

  /* ---------------- EMPLOYEES ---------------- */

  const loadUsers = async () => {
    try {
      const res = await client.get('list/employees/');
      const list = res.data?.data || [];

      setTotalUsers(String(list.length));

      const map: Record<string, string> = {};
      list.forEach((e: any) => {
        if (e.employee_code && e.full_name) {
          map[e.employee_code] = e.full_name;
        }
      });

      setEmployeeMap(map);
    } catch {
      setTotalUsers('--');
    }
  };

  /* ---------------- COUPONS ---------------- */

  const loadCoupons = async () => {
    try {
      const res = await client.get('list/promo-codes/');
      const list = Array.isArray(res.data) ? res.data : [];

      const active = list.filter((c: any) => c.is_active === true);
      setActiveCoupons(String(active.length));
    } catch {
      setActiveCoupons('--');
    }
  };

  /* ---------------- LOAD ALL ---------------- */

  const loadAll = async () => {
    await Promise.all([loadDashboard(), loadUsers(), loadCoupons()]);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const formatTime = (t: string) =>
    new Date(`1970-01-01T${t}`).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#D4AF37"
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.admin}>SALON ADMIN</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>

        {errorMsg !== '' && <Text style={styles.error}>{errorMsg}</Text>}

        <View style={styles.welcome}>
          <View style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.name}>Admin</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <StatCard title="TOTAL USERS" value={totalUsers} onPress={() => navigation.navigate('ManageUsersScreen')} />
          <StatCard title="TODAY'S REVENUE" value={todayRevenue} onPress={() => navigation.navigate('ReportsScreen')} />
          <StatCard title="TOTAL BOOKINGS" value={todayBookings} onPress={() => navigation.navigate('BookingsScreen')} />
          <StatCard title="ACTIVE COUPONS" value={activeCoupons} onPress={() => navigation.navigate('ManageCouponsScreen')} />
        </View>

        <Text style={styles.section}>Recent Appointments</Text>

        {appointments.length === 0 && errorMsg === '' && (
          <Text style={styles.empty}>No appointments found</Text>
        )}

        {appointments.map((a: any, i: number) => {
          const servicesText = Array.isArray(a.services)
            ? a.services
                .map((s: any) => s.service_name_snapshot)
                .filter(Boolean)
                .join(', ')
            : 'Services';

          const employeeName =
            employeeMap[a.employee_id] || a.employee_id || 'Staff';

          return (
            <Appointment
              key={i}
              name={a.customer_name || 'Guest'}
              service={`${servicesText}\nStaff: ${employeeName}`}
              time={a.appointment_time ? formatTime(a.appointment_time) : '--'}
              status={a.status?.toUpperCase() || 'CONFIRMED'}
              color="#D4AF37"
            />
          );
        })}

        <Text style={styles.section}>Quick Actions</Text>

        <View style={styles.actions}>
          <Action label="Add Services" icon="＋" onPress={() => navigation.navigate('ServiceSetting')} />
          <Action label="Add Staff" icon="👤+" onPress={() => navigation.navigate('ManageUsersScreen')} />
          <Action label="New Coupon" icon="🏷" onPress={() => navigation.navigate('ManageCouponsScreen')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminDashboardScreen;

/* ---------------- COMPONENTS ---------------- */

const StatCard = ({ title, value, onPress }: any) => {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity style={{ width: '48%' }} onPress={onPress}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardValue}>{value}</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const Appointment = ({ name, service, time, status, color }: any) => (
  <TouchableOpacity style={styles.appointment}>
    <View style={styles.avatarSmall} />
    <View style={{ flex: 1 }}>
      <Text style={styles.appName}>{name}</Text>
      <Text style={styles.appService}>{service}</Text>
    </View>
    <View style={{ alignItems: 'flex-end' }}>
      <Text style={[styles.time, { color }]}>{time}</Text>
      <Text style={[styles.status, { color }]}>{status}</Text>
    </View>
  </TouchableOpacity>
);

const Action = ({ label, icon, onPress }: any) => (
  <TouchableOpacity style={styles.action} onPress={onPress}>
    <Text style={styles.actionIcon}>{icon}</Text>
    <Text style={styles.actionText}>{label}</Text>
  </TouchableOpacity>
);

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0B' },
  header: { padding: 16 },
  admin: { color: '#777', fontSize: 12 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700' },
  error: { color: 'red', textAlign: 'center', marginTop: 10 },
  welcome: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#333', marginRight: 12, borderWidth: 2, borderColor: '#D4AF37' },
  welcomeText: { color: '#aaa', fontSize: 13 },
  name: { color: '#fff', fontSize: 18, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12 },
  card: { backgroundColor: '#151515', borderRadius: 20, padding: 16 },
  cardTitle: { color: '#888', fontSize: 12 },
  cardValue: { color: '#fff', fontSize: 24, fontWeight: '700' },
  section: { color: '#fff', fontSize: 20, fontWeight: '600', marginHorizontal: 16, marginTop: 28 },
  empty: { color: '#777', textAlign: 'center', marginTop: 20 },
  appointment: { marginHorizontal: 16, marginTop: 12, backgroundColor: '#151515', borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center' },
  avatarSmall: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#333', marginRight: 12 },
  appName: { color: '#fff', fontWeight: '600' },
  appService: { color: '#aaa', fontSize: 13 },
  time: { fontWeight: '600' },
  status: { fontSize: 12 },
  actions: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 12, gap: 12 },
  action: { flex: 1, backgroundColor: '#151515', borderRadius: 20, paddingVertical: 22, alignItems: 'center' },
  actionIcon: { color: '#D4AF37', fontSize: 22, marginBottom: 6 },
  actionText: { color: '#fff', fontSize: 13 },
});
