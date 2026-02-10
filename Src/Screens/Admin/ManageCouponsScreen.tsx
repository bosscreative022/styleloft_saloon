import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Pressable,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../../api/client';
import { useNavigation } from '@react-navigation/native';



const SLIDER_WIDTH = 280;
const MAX_PERCENT = 99;

const ManageCouponsScreen = () => {
  const navigation = useNavigation<any>();
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(25);
  const [active, setActive] = useState(true);



  const [coupons, setCoupons] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  /* ========= LOAD FROM API ========= */

  const loadCoupons = async () => {
    try {
      const res = await client.get('list/promo-codes/');
      const list = Array.isArray(res.data) ? res.data : [];
      const formatted = list.map((c: any) => ({
        id: c.id,
        code: c.code,
        discount: c.discount,
        isActive: c.is_active,
      }));
      setCoupons(formatted);
      await AsyncStorage.setItem('COUPONS', JSON.stringify(formatted));
    } catch {
      const data = await AsyncStorage.getItem('COUPONS');
      if (data) setCoupons(JSON.parse(data));
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCoupons();
    setRefreshing(false);
  };

  /* ========= SLIDER ========= */

  const updateFromX = (x: number) => {
    const clamped = Math.max(0, Math.min(x, SLIDER_WIDTH));
    const percent = Math.round((clamped / SLIDER_WIDTH) * MAX_PERCENT);
    setDiscount(percent);
  };

  const thumbLeft = (discount / MAX_PERCENT) * SLIDER_WIDTH;

  /* ========= CREATE ========= */

  const handleCreateCoupon = async () => {
    if (!couponCode) {
      Alert.alert('Please enter coupon code');
      return;
    }

    const payload = {
      code: couponCode,
      discount,
      is_active: active,
    };

    try {
      await client.post('promo-codes/', payload);
      await loadCoupons();

      setCouponCode('');
      setDiscount(25);
      setActive(true);

      Alert.alert('Success', 'Coupon created successfully');
    } catch (e: any) {
      Alert.alert('Failed', JSON.stringify(e?.response?.data) || 'Error');
    }
  };

  /* ========= ACTIVATE / DEACTIVATE ========= */

  const toggleCouponStatus = async (coupon: any) => {
    try {
      const payload = {
        is_active: !coupon.isActive,
      };

      await client.patch(`promo-codes/${coupon.id}/`, payload);
      await loadCoupons();
    } catch (e: any) {

      Alert.alert('Error', 'Failed to update coupon status');
    }
  };

  /* ========= DELETE ========= */

  const deleteCoupon = async (id: number) => {
    try {
      await client.delete(`promo-codes/${id}/`);
      await loadCoupons();
    } catch (e: any) {

      Alert.alert('Error', 'Failed to delete coupon');
    }
  };

  const onCouponLongPress = (coupon: any) => {
    Alert.alert(coupon.code, 'Choose an action', [
      {
        text: coupon.isActive ? 'Deactivate' : 'Activate',
        onPress: () => toggleCouponStatus(coupon),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCoupon(coupon.id),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  /* ========= UI ========= */

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#F7C62F"
          />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.navigate('AdminDashboard')}>
            <Text style={styles.back}>{'‹'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create New Coupon</Text>
        </View>

        <Text style={styles.label}>Coupon Code</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={couponCode}
            onChangeText={setCouponCode}
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.discountHeader}>
            <Text style={styles.cardTitle}>Discount Percentage</Text>
            <Text style={styles.discountValue}>{discount}%</Text>
          </View>

          <Pressable onPress={e => updateFromX(e.nativeEvent.locationX)}>
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: thumbLeft }]} />
              <View style={[styles.sliderThumb, { left: thumbLeft }]} />
            </View>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View>
              <Text style={styles.cardTitle}>Active Status</Text>
              <Text style={styles.statusSub}>Coupon is live for clients</Text>
            </View>
            <Switch
              value={active}
              onValueChange={setActive}
              trackColor={{ false: '#333', true: '#F7C62F' }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        <Text style={styles.section}>RECENTLY CREATED</Text>
        <View style={styles.listCard}>
          {coupons.map(c => (
            <TouchableOpacity
              key={c.id}
              style={styles.listRow}
              onLongPress={() => onCouponLongPress(c)}
            >
              <View style={styles.iconGold}>
                <Text style={styles.icon}>✂</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.listTitle}>{c.code}</Text>
                <Text style={styles.listSub}>
                  {c.discount}% off
                </Text>
              </View>
              <View style={c.isActive ? styles.activeBadge : styles.disabledBadge}>
                <Text style={c.isActive ? styles.activeText : styles.disabledText}>
                  {c.isActive ? 'Active' : 'Disabled'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.cta} onPress={handleCreateCoupon}>
          <Text style={styles.ctaText}>Create Coupon</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ManageCouponsScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0B', paddingHorizontal: 16 },
  label: { color: '#FFF', marginTop: 20, marginBottom: 8 },
  inputRow: { backgroundColor: '#FFF', borderRadius: 12 },
  input: { padding: 14, color: '#000' },
  card: { backgroundColor: '#161616', borderRadius: 16, padding: 16, marginTop: 20 },
  cardTitle: { color: '#FFF', fontWeight: '600' },
  discountHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  discountValue: { color: '#F7C62F', fontSize: 18, fontWeight: '700' },
  sliderTrack: { height: 4, backgroundColor: '#333', borderRadius: 2, marginVertical: 20, width: SLIDER_WIDTH },
  sliderFill: { height: 4, backgroundColor: '#F7C62F' },
  sliderThumb: { position: 'absolute', top: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: '#F7C62F' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusSub: { color: '#777' },
  section: { color: '#777', marginVertical: 20 },
  listCard: { backgroundColor: '#161616', borderRadius: 16, padding: 16 },
  listRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconGold: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#2A220A', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { color: '#F7C62F' },
  listTitle: { color: '#FFF', fontWeight: '600' },
  listSub: { color: '#777', fontSize: 12 },
  activeBadge: { backgroundColor: '#123F2A', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  activeText: { color: '#2ECC71', fontWeight: '600' },
  disabledBadge: { backgroundColor: '#2A2A2A', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  disabledText: { color: '#777' },
  cta: { backgroundColor: '#F7C62F', paddingVertical: 18, borderRadius: 16, alignItems: 'center', marginVertical: 32 },
  ctaText: { color: '#000', fontSize: 18, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 8 },
  back: { color: '#FFF', fontSize: 28, marginRight: 10 },
  headerTitle: { color: '#FFF', fontSize: 26, fontWeight: '700' },
});
