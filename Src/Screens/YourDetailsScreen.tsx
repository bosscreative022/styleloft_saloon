import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import client, { setAuthToken } from '../../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

const YourDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    selectedServices = [],
    serviceIds = [],
    totalAmount = 0,
    barberName = '',
  } = route.params || {};

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [coupon, setCoupon] = useState('');
  const [showCoupon, setShowCoupon] = useState(false);

  const slideAnim = useRef(new Animated.Value(90)).current;

  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const getCurrentTime = () => new Date().toTimeString().split(' ')[0];

  const openCoupon = () => {
    setShowCoupon(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 260,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const submitBooking = async (couponCode?: string, discount?: number) => {
    const token = await AsyncStorage.getItem('token');
    setAuthToken(token || undefined);

    if (!name || !phone) {
      Alert.alert('Please enter name and phone');
      return;
    }

    const payload = {
      customer_name: name,
      customer_phone: phone.startsWith('+91') ? phone : `+91${phone}`,
      appointment_date: getTodayDate(),
      appointment_time: getCurrentTime(),
      services: serviceIds,
      notes,
      coupon_code: couponCode || null,
    };

    try {
      const res = await client.post('employee/appointments/', payload);

      const finalDiscount = discount || 0;
      const finalTotal = Math.max(totalAmount - finalDiscount, 0);

      navigation.navigate('BillSummary', {
        services: selectedServices,
        barberName,
        bookingDate: getTodayDate(),
        bookingTime: getCurrentTime(),
        subtotal: totalAmount,
        discount: finalDiscount,
        totalPayable: finalTotal,
        couponCode: couponCode || '',
        customerName: name,
        customerPhone: phone,
        notes,
        appointmentResponse: res.data,
      });
    } catch (e: any) {
      console.log('BOOKING ERROR:', e?.response || e);
      Alert.alert(
        'Booking failed',
        e?.response?.data?.detail ||
        e?.response?.data?.message ||
        'Server rejected booking'
      );
    }
  };

  // CONTINUE → without coupon
  const handleContinue = () => {
    submitBooking();
  };

  // APPLY → validate coupon via backend
  const handleApplyCoupon = async () => {
    if (!coupon.trim()) {
      Alert.alert('Enter coupon code');
      return;
    }

    try {
      const res = await client.get(
        `https://somer-drainable-armand.ngrok-free.dev/api/v1/promos/validate/?code=${coupon.trim()}`
      );

      const discount = Number(res.data?.discount || 0);

      submitBooking(coupon.trim(), discount);
    } catch (e: any) {
      Alert.alert(
        'Invalid Coupon',
        e?.response?.data?.detail ||
        e?.response?.data?.message ||
        'Coupon not valid'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>GUEST DETAILS</Text>
        </View>

        <Text style={styles.sectionTitle}>Contact Info</Text>

        <Text style={styles.label}>FULL NAME</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} />

        <Text style={styles.label}>PHONE NUMBER</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <Text style={styles.sectionTitle}>Booking Summary</Text>

        <View style={styles.summaryCard}>
          <View style={styles.salonHeader}>
            <Image
              source={require('../../Assets/saloonimage.jpeg')}
              style={styles.salonAvatar}
            />
            <View>
              <Text style={styles.salonName}>Salon</Text>
              <Text style={styles.locationText}>Stylist: {barberName}</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <Text style={styles.detailTitle}>
            {selectedServices.map((s: any) => s.name).join(' & ')}
          </Text>
          <Text style={styles.detailSub}>
            {selectedServices.length * 30} mins · ₹{totalAmount}
          </Text>
          <Text style={styles.detailSub}>
            {getTodayDate()} · {getCurrentTime()}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Special Requests</Text>
        <TextInput value={notes} onChangeText={setNotes} multiline style={styles.notes} />
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalAmount}>₹{totalAmount}</Text>
        </View>

        <TouchableOpacity style={styles.payButton} onPress={handleContinue}>
          <Text style={styles.payText}>CONTINUE</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={openCoupon} style={{ alignSelf: 'center', marginBottom: 8 }}>
        <Text style={{ color: '#D4AF37' }}>Have a coupon?</Text>
      </TouchableOpacity>

      {showCoupon && (
        <Animated.View style={[styles.couponBar, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.couponRow}>
            <View style={styles.couponInputBox}>
              <TextInput value={coupon} onChangeText={setCoupon} placeholder="Coupon" />
            </View>
            <TouchableOpacity style={styles.applyButton} onPress={handleApplyCoupon}>
              <Text style={styles.applyText}>APPLY</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

export default YourDetailsScreen;

/* STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  back: { color: '#fff', fontSize: 24 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 18 },
  sectionTitle: { color: '#fff', fontSize: 20, margin: 16 },
  label: { color: '#D4AF37', marginHorizontal: 16, marginBottom: 6, fontSize: 12 },
  input: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 16 },
  summaryCard: { margin: 16, padding: 16, borderRadius: 22, backgroundColor: '#121212' },
  salonHeader: { flexDirection: 'row', alignItems: 'center' },
  salonAvatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  salonName: { color: '#fff', fontSize: 16 },
  locationText: { color: '#aaa', fontSize: 13 },
  cardDivider: { height: 1, backgroundColor: '#1f1f1f', marginVertical: 14 },
  detailTitle: { color: '#fff', fontSize: 14 },
  detailSub: { color: '#aaa', fontSize: 13, marginTop: 4 },
  notes: { margin: 16, backgroundColor: '#111', borderRadius: 14, padding: 16, color: '#fff', height: 100 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  totalLabel: { color: '#777', fontSize: 12 },
  totalAmount: { color: '#fff', fontSize: 22, fontWeight: '700' },
  payButton: { backgroundColor: '#D4AF37', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  payText: { fontWeight: '700', color: '#000', fontSize: 16 },
  couponBar: { backgroundColor: '#000', padding: 16, borderTopWidth: 1, borderColor: '#222' },
  couponRow: { flexDirection: 'row' },
  couponInputBox: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  applyButton: { marginLeft: 10, backgroundColor: '#111', padding: 14, borderRadius: 12 },
  applyText: { color: '#fff' },
});
