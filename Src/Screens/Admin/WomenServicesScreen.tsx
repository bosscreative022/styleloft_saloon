import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import client from '../../../api/client';
import { launchImageLibrary } from 'react-native-image-picker';

const MEDIA_BASE_URL = 'https://somer-drainable-armand.ngrok-free.dev';

/* ================= SCREEN ================= */

const WomenServicesScreen = () => {
  const [services, setServices] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [image, setImage] = useState<any>(null);

  const [form, setForm] = useState({
    title: '',
    price: '',
    duration: '',
    desc: '',
  });

  /* ================= IMAGE URL ================= */

  const getImageUrl = (image?: string) => {
    if (!image) return undefined;

    let clean = image.replace(/"/g, '').replace(/%22/g, '').trim();
    if (!clean.startsWith('/media')) clean = `/media${clean}`;

    return `${MEDIA_BASE_URL}${clean}`;
  };

  /* ================= FETCH ================= */

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await client.get('employee/services/?root=women');
      const raw = res.data || [];

      const flat = raw.flatMap((cat: any) =>
        (cat.services || []).map((s: any) => ({
          id: String(s.id),
          title: s.name,
          price: `₹${s.price}`,
          duration: '20 mins',
          desc: cat.category_name,
          image: s.image,
        }))
      );

      setServices(flat);
    } catch (e) {
      console.log('LOAD WOMEN SERVICES ERROR', e);
    }
  };

  /* ================= IMAGE PICKER ================= */

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, res => {
      if (res.assets?.length) {
        setImage(res.assets[0]);
      }
    });
  };

  /* ================= MODAL ================= */

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ title: '', price: '', duration: '', desc: '' });
    setImage(null);
    setModalVisible(true);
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

  /* ================= SAVE ================= */

  const saveService = async () => {
    if (!form.title || !form.price) return;

    try {
      const formData = new FormData();
      formData.append('name', form.title);
      formData.append('base_price', form.price);
      formData.append('category', 'women');
      formData.append('is_active', 'true');

      if (image) {
        formData.append('image', {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || 'service.jpg',
        } as any);
      }

      if (editingItem) {
        await client.patch(
          `admin/services/${editingItem.id}/`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      } else {
        await client.post(
          `admin/services/`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      }

      setModalVisible(false);
      setEditingItem(null);
      setImage(null);
      loadServices();
    } catch (e: any) {
      console.log('SAVE ERROR', e?.response?.data || e);
    }
  };

  /* ================= DELETE ================= */

  const deleteService = async (id: string) => {
    try {
      await client.patch(`admin/services/${id}/soft-delete/`);
      loadServices();
    } catch (e) {
      console.log('DELETE ERROR', e);
    }
  };

  /* ================= UI ================= */

  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.servicesCount}>
          SERVICES LIST ({services.length})
        </Text>

        {services.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardRow}>

              {/* IMAGE */}
              <View style={styles.iconBox}>
                <Image
                  source={{ uri: getImageUrl(item.image) }}
                  style={styles.serviceImage}
                  resizeMode="cover"
                />
              </View>

              {/* DETAILS */}
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSub}>
                  {item.duration} · {item.desc}
                </Text>
              </View>

              {/* PRICE + ACTIONS */}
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

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Text style={styles.fabPlus}>+</Text>
      </TouchableOpacity>

      {/* ================= POPUP ================= */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Service' : 'Add Service'}
            </Text>

            {/* IMAGE FIELD */}
            <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
              {image ? (
                <Image source={{ uri: image.uri }} style={styles.preview} />
              ) : (
                <Text style={styles.imageText}>Upload Image</Text>
              )}
            </TouchableOpacity>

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

export default WomenServicesScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0B0B' },
  container: { padding: 16 },
  servicesCount: { color: '#777', marginBottom: 16 },

  card: {
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center' },

  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#2A2A2A',
    marginRight: 12,
    overflow: 'hidden',
  },
  serviceImage: { width: '100%', height: '100%' },

  cardTitle: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cardSub: { color: '#777', fontSize: 12, marginTop: 4 },

  rightColumn: { alignItems: 'flex-end' },
  price: { color: '#F7C62F', fontWeight: '700' },

  actions: { flexDirection: 'row', gap: 12, marginTop: 6 },
  action: { color: '#777', fontSize: 16 },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F7C62F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPlus: { color: '#000', fontSize: 32 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '90%',
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { color: '#FFF', fontSize: 18, marginBottom: 16 },

  imageBox: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  imageText: { color: '#F7C62F', fontWeight: '600' },
  preview: { width: '100%', height: '100%', borderRadius: 12 },

  input: {
    backgroundColor: '#1F1F1F',
    borderRadius: 12,
    padding: 14,
    color: '#FFF',
    marginBottom: 12,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancel: { color: '#777' },
  save: { color: '#F7C62F', fontWeight: '600' },
});
