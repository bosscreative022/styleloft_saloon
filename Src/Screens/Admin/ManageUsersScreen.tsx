import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Animated,
  KeyboardAvoidingView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import client from '../../../api/client';
import { useNavigation } from '@react-navigation/native';

const ROLES = ['Admin', 'Manager', 'Stylist', 'Barber', 'Receptionist'];

const ManageUsersScreen = () => {
  const navigation = useNavigation<any>();
  const slideAnim = useRef(new Animated.Value(400)).current;

  const [showModal, setShowModal] = useState(false);
  const [showRoles, setShowRoles] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const [employeeCode, setEmployeeCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [pin, setPin] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Select Role');

  const [users, setUsers] = useState<any[]>([]);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await client.get('list/employees/');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setUsers(list);
    } catch {
      Alert.alert('Failed to load employees');
    }
  };

  const openModal = () => {
    setShowModal(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 400,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowModal(false);
      setShowRoles(false);
    });
  };

  /* ✅ FIXED CREATE USER */
  const createUser = async () => {
    if (!employeeCode || !fullName || !pin || role === 'Select Role') {
      Alert.alert('Please fill all required fields');
      return;
    }
    const exists = users.some(
      (u: any) =>
        (u.employee_code && String(u.employee_code) === String(employeeCode)) ||
        (u.employeeCode && String(u.employeeCode) === String(employeeCode)),
    );

    if (exists) {
      Alert.alert('Error', 'Employee already present');
      return;
    }

    const payload = {
      employee_code: employeeCode,
      full_name: fullName,
      pin,
      phone,
      email,
      role,
    };

    try {
      await client.post('admin/employees/', payload);

      // ✅ CRITICAL FIX
      await loadEmployees();   // <-- refetch from server

      setEmployeeCode('');
      setFullName('');
      setPin('');
      setPhone('');
      setEmail('');
      setRole('Select Role');

      closeModal();
    } catch (e: any) {
      Alert.alert(
        'Create Failed',
        JSON.stringify(e?.response?.data || 'Unknown error'),
      );
    }
  };


  const filteredUsers = useMemo(() => {
    let list = users;

    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(u =>
        u.full_name?.toLowerCase().includes(q),
      );
    }

    if (!showAll) list = list.slice(0, 5);
    return list;
  }, [searchText, users, showAll]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.navigate('AdminDashboard')}>
            <Text style={styles.back}>{'‹'}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Manage Users</Text>
        </View>

        {/* SEARCH */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              placeholder="Search by name"
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.createBtn} onPress={openModal}>
          <Text style={styles.createIcon}>＋</Text>
          <Text style={styles.createText}>Create New User</Text>
        </TouchableOpacity>

        <View style={styles.usersHeader}>
          <Text style={styles.section}>All Users</Text>
          <TouchableOpacity onPress={() => setShowAll(p => !p)}>
            <Text style={styles.viewAll}>
              {showAll ? 'Show Less' : 'View All'}
            </Text>
          </TouchableOpacity>
        </View>

        {filteredUsers.length === 0 ? (
          <Text style={styles.empty}>No users found</Text>
        ) : (
          filteredUsers.map(u => (
            <UserCard
              key={u.id}     // ← MUST be backend id
              name={u.full_name}
              role={u.role}
              contact={u.phone}
              status={u.status || 'ACTIVE'}
            />
          ))
        )}
      </ScrollView>

      {/* MODAL */}
      <Modal transparent visible={showModal}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="height">
          <Pressable style={styles.overlay} onPress={closeModal} />
          <Animated.View
            style={[styles.modal, { transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.modalTitle}>Create User</Text>

            <TextInput style={styles.modalInput} placeholder="Employee Code" placeholderTextColor="#777" value={employeeCode} onChangeText={setEmployeeCode} />
            <TextInput style={styles.modalInput} placeholder="Full Name" placeholderTextColor="#777" value={fullName} onChangeText={setFullName} />
            <TextInput style={styles.modalInput} placeholder="PIN" placeholderTextColor="#777" keyboardType="numeric" value={pin} onChangeText={setPin} />
            <TextInput style={styles.modalInput} placeholder="Phone" placeholderTextColor="#777" value={phone} onChangeText={setPhone} />
            <TextInput style={styles.modalInput} placeholder="Email" placeholderTextColor="#777" value={email} onChangeText={setEmail} />

            <TouchableOpacity style={styles.modalInput} onPress={() => setShowRoles(p => !p)}>
              <Text style={{ color: '#000' }}>{role}</Text>
            </TouchableOpacity>

            {showRoles && (
              <View style={styles.roleBox}>
                {ROLES.map(r => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => {
                      setRole(r);
                      setShowRoles(false);
                    }}
                  >
                    <Text style={styles.roleItem}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity style={styles.submitBtn} onPress={createUser}>
              <Text style={styles.submitText}>Create User</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default ManageUsersScreen;

/* USER CARD */
const UserCard = ({ name, role, contact, status }: any) => (
  <View style={styles.userCard}>
    <View style={styles.userRow}>
      <View style={styles.userAvatar} />
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{name}</Text>
        <Text style={styles.userRole}>{role}</Text>
        <Text style={styles.userContact}>{contact}</Text>
      </View>
      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>{status}</Text>
      </View>
    </View>
  </View>
);

/* STYLES — UNCHANGED */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { padding: 16, flexDirection: 'row', alignItems: 'center' },
  back: { color: '#fff', fontSize: 28, marginRight: 10 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700' },

  searchRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10 },
  searchBox: { flex: 1, backgroundColor: '#151515', borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 48 },
  searchIcon: { color: '#777', marginRight: 6 },
  searchInput: { color: '#fff', flex: 1 },

  createBtn: { margin: 16, backgroundColor: '#D4AF37', borderRadius: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16 },
  createIcon: { fontSize: 20, marginRight: 6 },
  createText: { fontWeight: '700', fontSize: 16 },

  usersHeader: { marginTop: 24, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' },
  section: { color: '#fff', fontSize: 20, fontWeight: '600' },
  viewAll: { color: '#D4AF37' },
  empty: { color: '#777', textAlign: 'center', marginTop: 20 },

  userCard: { marginHorizontal: 16, marginTop: 14, backgroundColor: '#151515', borderRadius: 22, padding: 16 },
  userRow: { flexDirection: 'row', alignItems: 'center' },
  userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#333', marginRight: 12 },
  userName: { color: '#fff', fontWeight: '600', fontSize: 16 },
  userRole: { color: '#aaa', fontSize: 13 },
  userContact: { color: '#777', fontSize: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  statusText: { color: '#4CAF50', fontSize: 12 },

  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  modal: { position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#111', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalTitle: { color: '#D4AF37', fontSize: 20, fontWeight: '700', marginBottom: 16 },
  modalInput: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, color: '#000' },
  roleBox: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 12 },
  roleItem: { padding: 12, color: '#000' },
  submitBtn: { backgroundColor: '#D4AF37', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  submitText: { fontWeight: '700', fontSize: 16 },
});
