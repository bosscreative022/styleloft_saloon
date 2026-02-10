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

  const loadDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) setAuthToken(token);

      const res = await client.get('admin/appointments/');

      // 🔍 FULL RESPONSE


      // 🔍 ONLY DATA


      const list = res.data || [];

      // 🔍 EACH APPOINTMENT (optional but useful)
      list.forEach((item: any, index: number) => {

      });

      const sorted = [...list].sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      setAppointments(sorted);

      // Filter for today's revenue
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const todayStr = `${yyyy}-${mm}-${dd}`;

      const todayList = list.filter((a: any) => a.appointment_date === todayStr);

      const revenue = todayList.reduce(
        (sum: number, a: any) => sum + Number(a.grand_total || 0),
        0
      );

      setTodayRevenue(`₹${revenue}`);
      setTodayBookings(String(todayList.length));
    } catch (e: any) {

      const msg = e?.response?.data?.detail || 'Unable to connect to server';
      setErrorMsg(msg);
    }
  };


  const loadUsers = async () => {
    try {
      const res = await client.get('list/employees/');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setTotalUsers(String(list.length));
    } catch {
      setTotalUsers('--');
    }
  };

  // FIXED: count only active coupons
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

  const loadAll = async () => {
    await Promise.all([loadDashboard(), loadUsers(), loadCoupons()]);
  };

  /* ANIMATION */
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
    loadAll();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Splash' }],
    });
  };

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
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.admin}>SALON ADMIN</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>LOGOUT</Text>
        </TouchableOpacity>
      </View>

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
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {errorMsg !== '' && <Text style={styles.error}>{errorMsg}</Text>}

          <View style={styles.welcome}>
            <View style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.name}>Admin</Text>
            </View>
          </View>

          <View style={styles.grid}>
            <StatCard
              title="TOTAL USERS"
              value={totalUsers}
              onPress={() => navigation.navigate('ManageUsersScreen')}
            />
            <StatCard
              title="TODAY'S REVENUE"
              value={todayRevenue}
              onPress={() => navigation.navigate('ReportsScreen')}
            />
            <StatCard
              title="TOTAL BOOKINGS"
              value={todayBookings}
              onPress={() => navigation.navigate('BookingsScreen')}
            />
            <StatCard
              title="ACTIVE COUPONS"
              value={activeCoupons}
              onPress={() => navigation.navigate('ManageCouponsScreen')}
            />
          </View>

          {/* MOVED: Quick Actions BEFORE Recent Appointments */}
          <Text style={styles.section}>Quick Actions</Text>

          <View style={styles.actions}>
            <Action
              label="Add Services"
              icon="＋"
              onPress={() => navigation.navigate('ServiceSetting')}
            />
            <Action
              label="Add Staff"
              icon="👤+"
              onPress={() => navigation.navigate('ManageUsersScreen')}
            />
            <Action
              label="New Coupon"
              icon="🏷"
              onPress={() => navigation.navigate('ManageCouponsScreen')}
            />
          </View>

          <Text style={styles.section}>Recent Appointments</Text>

          {appointments.length === 0 && errorMsg === '' && (
            <Text style={styles.empty}>No appointments found</Text>
          )}

          {appointments.map((a: any, i: number) => (
            <Appointment
              key={i}
              name={a.customer_name || 'Guest'}
              phone={a.customer_phone}
              service={
                Array.isArray(a.services)
                  ? a.services
                    .map((s: any) => s.service_name_snapshot)
                    .join(', ')
                  : 'Services'
              }
              time={
                a.appointment_time ? formatTime(a.appointment_time) : '--'
              }
              amount={a.grand_total}
              status={a.status?.toUpperCase()}
              color="#D4AF37"
            />
          ))}


          <View style={{ height: 40 }} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminDashboardScreen;

/* COMPONENTS */

const StatCard = ({ title, value, onPress }: any) => {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      style={{ width: '48%' }}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardValue}>{value}</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const Appointment = ({
  name,
  phone,
  service,
  time,
  amount,
  status,
  color,
}: any) => (
  <TouchableOpacity style={styles.appointment}>
    <View style={styles.avatarSmall} />

    <View style={{ flex: 1 }}>
      <Text style={styles.appName}>{name}</Text>

      {phone && (
        <Text style={styles.appService}>{phone}</Text>
      )}

      <Text style={styles.appService}>{service}</Text>
    </View>

    <View style={{ alignItems: 'flex-end' }}>
      <Text style={[styles.time, { color }]}>{time}</Text>

      <Text style={styles.time}>₹{amount}</Text>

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

/* STYLES */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0B' },
  headerRow: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  admin: { color: '#777', fontSize: 12 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700' },
  logoutBtn: {
    backgroundColor: '#333',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444',
  },
  logoutText: { color: '#D4AF37', fontWeight: '700', fontSize: 12 },
  error: { color: 'red', textAlign: 'center', marginTop: 10 },
  welcome: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#333',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#D4AF37',
  },
  welcomeText: { color: '#aaa', fontSize: 13 },
  name: { color: '#fff', fontSize: 18, fontWeight: '600' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  card: { backgroundColor: '#151515', borderRadius: 20, padding: 16 },
  cardTitle: { color: '#888', fontSize: 12 },
  cardValue: { color: '#fff', fontSize: 24, fontWeight: '700' },
  section: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginHorizontal: 16,
    marginTop: 28,
  },
  empty: { color: '#777', textAlign: 'center', marginTop: 20 },
  appointment: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#151515',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
    marginRight: 12,
  },
  appName: { color: '#fff', fontWeight: '600' },
  appService: { color: '#aaa', fontSize: 13 },
  time: { fontWeight: '600', color: '#D4AF37' },
  status: { fontSize: 12 },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 12,
  },
  action: {
    flex: 1,
    backgroundColor: '#151515',
    borderRadius: 20,
    paddingVertical: 22,
    alignItems: 'center',
  },
  actionIcon: { color: '#D4AF37', fontSize: 22, marginBottom: 6 },
  actionText: { color: '#fff', fontSize: 13 },
});
