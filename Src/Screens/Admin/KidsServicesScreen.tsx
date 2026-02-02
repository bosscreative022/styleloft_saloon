import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
} from 'react-native';
import client from '../../../api/client';

/* ================= SCREEN ================= */

const KidsServicesScreen = () => {
  const [services, setServices] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [form, setForm] = useState({
    title: '',
    price: '',
    duration: '',
    desc: '',
    available: true,
  });

  /* ================= FETCH ================= */

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await client.get('employee/services/?root=kids');
      const raw = res.data || [];

      const flat = raw.flatMap((cat: any) =>
        (cat.services || []).map((s: any) => ({
          id: String(s.id),
          title: s.name,
          price: `₹${s.price}`,
          duration: '20 mins',
          desc: cat.category_name,
          category_id: cat.category_id,
          available: true,
        }))
      );

      setServices(flat);
    } catch (e: any) {
      console.log('FETCH ERROR STATUS →', e?.response?.status);
      console.log('FETCH ERROR DATA →', e?.response?.data);
      console.log('FETCH FULL ERROR →', e);
    }
  };

  /* ================= ACTIONS ================= */

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      price: item.price.replace('₹', ''),
      duration: item.duration.replace(' mins', ''),
      desc: item.desc,
      available: item.available,
    });
    setModalVisible(true);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      title: '',
      price: '',
      duration: '',
      desc: '',
      available: true,
    });
    setModalVisible(true);
  };

  const saveService = async () => {
    try {
      if (!form.title || !form.price) return;

      if (editingItem) {
        const formData = new FormData();
        formData.append('name', form.title);
        formData.append('base_price', form.price);
        formData.append('is_active', 'true');

        try {
          await client.patch(`admin/services/${editingItem.id}/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch {
          await client.patch(`employee/services/${editingItem.id}/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      } else {
        const categoryId = services[0]?.category_id;
        if (!categoryId) return;

        const formData = new FormData();
        formData.append('name', form.title);
        formData.append('base_price', form.price);
        formData.append('category', String(categoryId));
        formData.append('is_active', 'true');

        await client.post(`admin/services/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setModalVisible(false);
      setEditingItem(null);
      await loadServices();
    } catch (e: any) {
      console.log('SAVE STATUS →', e?.response?.status);
      console.log('SAVE DATA →', e?.response?.data);
      console.log('SAVE FULL ERROR →', e);
    }
  };

  // FIXED: soft delete uses PATCH
  const deleteService = async (id: string) => {
    try {
      await client.patch(`admin/services/${id}/soft-delete/`, {});
      await loadServices();
    } catch (e) {
      console.log('DELETE ERROR', e);
    }
  };



  /* ================= UI ================= */

  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.servicesHeader}>
          <Text style={styles.servicesCount}>
            SERVICES LIST ({services.length})
          </Text>
        </View>

        {services.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconBox} />

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSub}>
                  {item.duration} · {item.desc}
                </Text>
              </View>

              <View style={styles.rightColumn}>
                <Text style={styles.price}>{item.price}</Text>

                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => openEditModal(item)}>
                    <Text style={styles.action}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteService(item.id)}>
                    <Text style={styles.action}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

          </View>
        ))}

        <View style={{ height: 120 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Text style={styles.fabPlus}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Service' : 'Add Service'}
            </Text>

            <TextInput
              placeholder="Service Name"
              placeholderTextColor="#666"
              style={styles.input}
              value={form.title}
              onChangeText={t => setForm({ ...form, title: t })}
            />

            <TextInput
              placeholder="Price"
              placeholderTextColor="#666"
              keyboardType="numeric"
              style={styles.input}
              value={form.price}
              onChangeText={t => setForm({ ...form, price: t })}
            />

            <TextInput
              placeholder="Duration (mins)"
              placeholderTextColor="#666"
              keyboardType="numeric"
              style={styles.input}
              value={form.duration}
              onChangeText={t => setForm({ ...form, duration: t })}
            />

            <TextInput
              placeholder="Description"
              placeholderTextColor="#666"
              style={styles.input}
              value={form.desc}
              onChangeText={t => setForm({ ...form, desc: t })}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveService}>
                <Text style={styles.save}>
                  {editingItem ? 'Update' : 'Create'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default KidsServicesScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0B0B' },
  container: { paddingHorizontal: 16 },
  servicesHeader: { marginVertical: 16 },
  servicesCount: { color: '#777', fontSize: 13 },
  card: { backgroundColor: '#161616', borderRadius: 16, padding: 16, marginBottom: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#2A2A2A', marginRight: 12 },
  cardTitle: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cardSub: { color: '#777', fontSize: 12, marginTop: 4 },
  rightColumn: { alignItems: 'flex-end' },
  price: { color: '#F7C62F', fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 6 },
  action: { color: '#777', fontSize: 16 },
  cardFooter: { marginTop: 16, flexDirection: 'row', alignItems: 'center' },
  availability: { color: '#F7C62F', marginLeft: 8 },
  unavailable: { color: '#777' },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 64, height: 64, borderRadius: 32, backgroundColor: '#F7C62F', alignItems: 'center', justifyContent: 'center', elevation: 10 },
  fabPlus: { color: '#000', fontSize: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalCard: { width: '90%', backgroundColor: '#161616', borderRadius: 16, padding: 20 },
  modalTitle: { color: '#FFF', fontSize: 18, marginBottom: 16 },
  input: { backgroundColor: '#1F1F1F', borderRadius: 12, padding: 14, color: '#FFF', marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
  cancel: { color: '#777' },
  save: { color: '#F7C62F', fontWeight: '600' },
});
