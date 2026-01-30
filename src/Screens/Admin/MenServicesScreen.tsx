import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Image
} from 'react-native';
import client from '../../../api/client';
import { launchImageLibrary } from 'react-native-image-picker';

const MenServicesScreen = () => {
  const [services, setServices] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [image, setImage] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const BASE_URL = 'https://snappier-reapply-kieth.ngrok-free.dev';
  const [form, setForm] = useState({
    title: '',
    price: '',
    duration: '',
    desc: '',
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    const res = await client.get('employee/services/?root=men');
    const raw = res.data || [];
    const flat = raw.flatMap((cat: any) =>
      (cat.services || []).map((s: any) => ({
        id: String(s.id),
        title: s.name,
        price: `₹${s.price}`,
        duration: '30 mins',
        desc: cat.category_name,
        category_id: cat.category_id,
        image: s.image ? `${BASE_URL}${s.image}` : null,
      }))

    );
    setServices(flat);
  };

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, res => {
      if (res.didCancel || res.errorCode) return;
      const asset = res.assets?.[0];
      if (asset) setImage(asset);
    });
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      price: item.price.replace('₹', ''),
      duration: item.duration.replace(' mins', ''),
      desc: item.desc,
    });
    setImage(null);
    setModalVisible(true);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ title: '', price: '', duration: '', desc: '' });
    setImage(null);
    setModalVisible(true);
  };

  /* ================= SAVE ================= */

  const saveService = async () => {
    try {
      if (!form.title || !form.price) return;

      if (!editingItem && !image) {
        Alert.alert('Please upload an image');
        return;
      }

      setSaving(true);

      const categoryId =
        editingItem?.category_id || services[0]?.category_id;
      if (!categoryId) return;

      let serviceId = editingItem?.id;

      // ---- CREATE (JSON only) ----
      if (!editingItem) {
        const res = await client.post(`admin/services/`, {
          name: form.title,
          base_price: Number(form.price),
          category: categoryId,
        });
        serviceId = res.data.id;
      }

      // ---- UPDATE JSON (no image) ----
      if (editingItem && !image) {
        await client.patch(`admin/services/${editingItem.id}/`, {
          name: form.title,
          base_price: Number(form.price),
          category: categoryId,
        });
        serviceId = editingItem.id;
      }

      // ---- IMAGE UPLOAD (multipart PATCH) ----
      if (image && serviceId) {
        let fixedUri = image.uri;
        if (!fixedUri.startsWith('file://')) {
          fixedUri = 'file://' + fixedUri;
        }

        const fd = new FormData();
        fd.append('name', form.title);
        fd.append('base_price', String(form.price));
        fd.append('category', String(categoryId));
        fd.append('image', {
          uri: fixedUri,
          name: 'service.jpg',
          type: 'image/jpeg',
        } as any);

        await client.patch(
          `admin/services/${serviceId}/`,
          fd,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      }

      setModalVisible(false);
      setEditingItem(null);
      setImage(null);
      setForm({ title: '', price: '', duration: '', desc: '' });
      await loadServices();
    } catch (e: any) {
      console.log('SAVE ERROR →', e?.response?.data || e.message || e);
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (id: string) => {
    await client.patch(`admin/services/${id}/soft-delete/`);
    await loadServices();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0B0B' }}>
      <ScrollView style={styles.container}>
        <Text style={styles.servicesCount}>
          SERVICES LIST ({services.length})
        </Text>

        {services.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconBox}>
                {item.image && (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.iconImage}
                  />
                )}
              </View>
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

            <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
              <Text style={styles.imageText}>
                {image ? 'Change Image' : 'Upload Image *'}
              </Text>
            </TouchableOpacity>

            <TextInput
              placeholder="Service Name"
              style={styles.input}
              value={form.title}
              onChangeText={t => setForm({ ...form, title: t })}
            />
            <TextInput
              placeholder="Price"
              keyboardType="numeric"
              style={styles.input}
              value={form.price}
              onChangeText={t => setForm({ ...form, price: t })}
            />
            <TextInput
              placeholder="Duration (mins)"
              keyboardType="numeric"
              style={styles.input}
              value={form.duration}
              onChangeText={t => setForm({ ...form, duration: t })}
            />
            <TextInput
              placeholder="Description"
              style={styles.input}
              value={form.desc}
              onChangeText={t => setForm({ ...form, desc: t })}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveService} disabled={saving}>
                <Text style={styles.save}>
                  {saving ? 'Saving...' : editingItem ? 'Update' : 'Create'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MenServicesScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16 },
  servicesCount: { color: '#777', marginVertical: 16 },
  card: { backgroundColor: '#161616', borderRadius: 16, padding: 16, marginBottom: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#2A2A2A', marginRight: 12 },
  cardTitle: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cardSub: { color: '#777', fontSize: 12, marginTop: 4 },
  rightColumn: { alignItems: 'flex-end' },
  price: { color: '#F7C62F', fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 6 },
  action: { color: '#777', fontSize: 16 },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 64, height: 64, borderRadius: 32, backgroundColor: '#F7C62F', alignItems: 'center', justifyContent: 'center' },
  fabPlus: { color: '#000', fontSize: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalCard: { width: '90%', backgroundColor: '#161616', borderRadius: 16, padding: 20 },
  modalTitle: { color: '#FFF', fontSize: 18, marginBottom: 16 },
  input: { backgroundColor: '#1F1F1F', borderRadius: 12, padding: 14, color: '#FFF', marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
  cancel: { color: '#777' },
  save: { color: '#F7C62F', fontWeight: '600' },
  imageBox: { height: 120, borderRadius: 12, borderWidth: 1, borderColor: '#444', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  imageText: { color: '#F7C62F', fontWeight: '600' },
});
