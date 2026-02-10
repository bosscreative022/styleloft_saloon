import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';

import client from '../../api/client';
import { Alert } from 'react-native';

const BillSummaryScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    services = [],
    subtotal = 0,
    discount = 0,
    totalPayable = 0,
    couponCode = '',
    barberName = '',
    bookingDate = '',
    bookingTime = '',
    customerName = '',
    customerPhone = '',
    notes = '',
    bookingPayload = null,
  } = route.params || {};

  const handleDone = async () => {
    if (!bookingPayload) {
      // Fallback if no payload (e.g. legacy nav), just go back
      navigation.navigate('Profiles');
      return;
    }

    try {
      await client.post('employee/appointments/', bookingPayload);
      // On success, navigate to Profile Select (Profiles)
      Alert.alert('Success', 'Bill generated successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Profiles') },
      ]);
    } catch (e: any) {
      Alert.alert(
        'Bill Failed',
        e?.response?.data?.detail ||
        e?.response?.data?.message ||
        'Could not complete bill',
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>BILL SUMMARY</Text>

        <Text style={styles.text}>Customer: {customerName}</Text>
        <Text style={styles.text}>Phone: {customerPhone}</Text>
        <Text style={styles.text}>Stylist: {barberName}</Text>
        <Text style={styles.text}>{bookingDate} {bookingTime}</Text>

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

      <TouchableOpacity style={styles.doneBtn} onPress={handleDone}>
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
  section: {
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#D4AF37',
    marginBottom: 8,
    fontWeight: '600',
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
  totalText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  doneButton: {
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

});
