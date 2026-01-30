import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEmployees } from '../../api/employee';
import { setAuthToken } from '../../api/client';
import { adminLogin } from '../../api/auth';

const ProfileSelectScreen = () => {
  const navigation = useNavigation<any>();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAdmin, setShowAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');

  const loadEmployees = async () => {
    console.log('LOAD EMPLOYEES START');
    try {
      setLoading(true);

      setAuthToken(undefined);

      console.log('REQUEST → list/employees/');
      const res = await getEmployees();
      console.log('RESPONSE:', res.data);

      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setProfiles(list);
      setLoading(false);
    } catch (e: any) {
      console.log('NETWORK / AUTH ERROR:', e?.response || e);
      setLoading(false);
      Alert.alert(
        'Error',
        e?.response?.status === 401
          ? 'This API does not accept your token'
          : 'Cannot reach server'
      );
    }
  };


  useFocusEffect(
    useCallback(() => {
      loadEmployees();
    }, [])
  );

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.profileItem}
      onLongPress={() =>
        navigation.navigate('EnterPin', {
          employee_code: item.employee_code,
          barberName: item.full_name,
          role: 'user',
        })
      }
    >
      <Image source={require('../../Assets/men.jpg')} style={styles.avatar} />
      <Text style={styles.profileName}>{item.full_name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <TouchableOpacity style={styles.logoBox} onLongPress={() => setShowAdmin(true)}>
        <Image source={require('../../Assets/logo.png')} style={styles.logo} />
      </TouchableOpacity>

      <Text style={styles.title}>Who is booking?</Text>
      <Text style={styles.subtitle}>SELECT PROFILE</Text>

      {loading ? (
        <Text style={styles.info}>Connecting to server…</Text>
      ) : profiles.length === 0 ? (
        <Text style={styles.info}>No employees found</Text>
      ) : null}

      <FlatList
        data={profiles}
        numColumns={2}
        keyExtractor={(item) => String(item.employee_code)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />

      {/* ADMIN LOGIN */}
      <Modal visible={showAdmin} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Admin Login</Text>

            <TextInput
              value={adminEmail}
              onChangeText={setAdminEmail}
              placeholder="Email ID"
              placeholderTextColor="#999"
              style={styles.input}
            />

            <TextInput
              value={adminPass}
              onChangeText={setAdminPass}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry
              style={styles.input}
            />

            <View style={styles.row}>
              <TouchableOpacity onPress={() => setShowAdmin(false)}>
                <Text style={styles.cancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={async () => {
                  try {
                    const res = await adminLogin(adminEmail, adminPass);
                    const token = res.data.access || res.data.token;
                    await AsyncStorage.setItem('token', token);
                    setAuthToken(token);
                    setShowAdmin(false);
                    navigation.replace('AdminDashboard');
                  } catch (e: any) {
                    Alert.alert(
                      e?.response?.data?.detail ||
                      e?.response?.data?.message ||
                      'Admin login failed'
                    );
                  }
                }}
              >
                <Text style={styles.ok}>LOGIN</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileSelectScreen;

/* STYLES */
const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: '#000', paddingHorizontal: 24 },
  logoBox: { alignSelf: 'center', marginTop: 12 },
  logo: { width: 70, height: 70, borderRadius: 35 },
  title: { marginTop: 20, fontSize: 34, fontWeight: '500', color: '#D4AF37', textAlign: 'center' },
  subtitle: { marginTop: 10, fontSize: 12, letterSpacing: 2, color: '#777', textAlign: 'center' },
  info: { color: '#777', textAlign: 'center', marginTop: 40 },
  profileItem: { alignItems: 'center', marginBottom: 40, width: '48%',marginTop:20 },
  avatar: { width: 120, height: 120, borderRadius: 60 },
  profileName: { marginTop: 12, fontSize: 18, color: '#aaa' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: '80%', backgroundColor: '#111', borderRadius: 16, padding: 20 },
  modalTitle: { color: '#D4AF37', fontSize: 18, textAlign: 'center', marginBottom: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, color: '#000', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  cancel: { color: '#777', fontSize: 16 },
  ok: { color: '#D4AF37', fontSize: 16, fontWeight: '600' },
});
