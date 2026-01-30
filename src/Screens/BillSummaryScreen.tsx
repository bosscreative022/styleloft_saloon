import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../api/client';

/* ================= HELPERS ================= */

const getTodayDate = () => new Date().toISOString().split('T')[0];

const getCurrentTime = () =>
  new Date().toTimeString().split(' ')[0].slice(0, 5); // HH:mm

/* ================= SCREEN ================= */

const BillSummaryScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    services = [],
    serviceIds = [],
    subtotal = 0,
    discount = 0,
    totalPayable = 0,
    couponCode = '',
    barberName = '',
    customerName = '',
    customerPhone = '',
    notes = '',
  } = route.params || {};

  /* ================= SUBMIT ================= */

  const sendAppointmentToServer = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        Alert.alert('Session expired', 'Please login again');
        return;
      }

      if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
        Alert.alert('Booking error', 'No services selected');
        return;
      }

      const payload = {
        customer_name: customerName,
        customer_phone: customerPhone,
        appointment_date: getTodayDate(),
        appointment_time: getCurrentTime(),
        services: serviceIds.map(Number),
        notes: notes || null,
        coupon_code: couponCode || null,
      };

      console.log('FINAL BOOKING PAYLOAD →', payload);

      await client.post('employee/appointments/', payload);

      Alert.alert('Booking Confirmed', 'Appointment created successfully');
      navigation.popToTop();
    } catch (e: any) {
      console.log('FINAL BOOKING ERROR →', e?.response?.data || e.message);

      Alert.alert(
        'Booking failed',
        e?.response?.data?.detail ||
          e?.response?.data?.message ||
          'Unable to complete booking'
      );
    }
  };

  /* ================= UI ================= */

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>BILL SUMMARY</Text>

        <Text style={styles.text}>Customer: {customerName}</Text>
        <Text style={styles.text}>Phone: {customerPhone}</Text>
        <Text style={styles.text}>Stylist: {barberName}</Text>
        <Text style={styles.text}>
          {getTodayDate()} {getCurrentTime()}
        </Text>

        {services.map((s: any) => (
          <View key={s.id} style={styles.row}>
            <Text style={styles.text}>{s.name}</Text>
            <Text style={styles.text}>₹{s.price}</Text>
          </View>
        ))}

        <View style={styles.row}>
          <Text style={styles.text}>Subtotal</Text>
          <Text style={styles.text}>₹{subtotal}</Text>
        </View>

        {couponCode ? (
          <View style={styles.row}>
            <Text style={styles.text}>Coupon ({couponCode})</Text>
            <Text style={styles.text}>- ₹{discount}</Text>
          </View>
        ) : null}

        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.total}>Total</Text>
          <Text style={styles.total}>₹{totalPayable}</Text>
        </View>

        {notes ? <Text style={styles.text}>Notes: {notes}</Text> : null}
      </ScrollView>

      <TouchableOpacity style={styles.doneBtn} onPress={sendAppointmentToServer}>
        <Text style={styles.doneText}>DONE</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default BillSummaryScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 16,
  },
  title: {
    color: '#D4AF37',
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  text: {
    color: '#fff',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalRow: {
    marginTop: 10,
    borderTopWidth: 1,
    borderColor: '#333',
    paddingTop: 10,
  },
  total: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  doneBtn: {
    backgroundColor: '#D4AF37',
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  doneText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
});
