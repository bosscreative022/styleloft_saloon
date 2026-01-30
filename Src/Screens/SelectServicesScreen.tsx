import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import client from '../../api/client';
import ServiceCard from '../../Src/Screens/SelectServicesScreen/ServiceCard'; // keep file in same folder

const SelectServicesScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { categoryKey, categoryLabel, barberName } = route.params || {};

  const [services, setServices] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      try {
        console.log('CATEGORY KEY:', categoryKey);

        const res = await client.get(
          `employee/services/?root=${categoryKey}`,
        );

        console.log('RAW SERVICE RESPONSE:', res.data);

        let flat: any[] = [];

        if (Array.isArray(res.data)) {
          res.data.forEach((group: any) => {
            if (Array.isArray(group.services)) {
              group.services.forEach((srv: any) => {
                flat.push({
                  ...srv,
                  category_name: group.category_name,
                });
              });
            }
          });
        }

        console.log('FLATTENED SERVICES:', flat);
        setServices(flat);
      } catch (e: any) {
        console.log('SERVICE LOAD ERROR:', e?.response || e);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    if (categoryKey) loadServices();
    else setLoading(false);
  }, [categoryKey]);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{categoryLabel || 'Select Services'}</Text>

      {loading && <Text style={styles.info}>Loading services…</Text>}

      {!loading && services.length === 0 && (
        <Text style={styles.info}>No services found</Text>
      )}

      <FlatList
        data={services}
        numColumns={2}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <ServiceCard
            item={{
              id: item.id,
              name: item.name,
              price: `₹${item.price}`,
              image: require('../../Assets/men.jpg'), // static image
            }}
            selected={selectedIds.includes(item.id)}
            onPress={() => toggleSelect(item.id)}
          />
        )}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        disabled={selectedIds.length === 0}
        style={[
          styles.nextButton,
          selectedIds.length === 0 && styles.disabled,
        ]}
        onPress={() =>
          navigation.navigate('YourDetails', {
            selectedServices: services.filter(s =>
              selectedIds.includes(s.id),
            ),
            serviceIds: selectedIds,
            totalAmount: services
              .filter(s => selectedIds.includes(s.id))
              .reduce((sum, s) => sum + s.price, 0),
            bookingDate: '2026-01-08',
            bookingTime: '18:30:00',
            barberName,
          })
        }

      >
        <Text style={styles.nextText}>NEXT</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default SelectServicesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingHorizontal: 16,
  },
  title: {
    marginVertical: 16,
    fontSize: 22,
    color: '#D4AF37',
    textAlign: 'center',
  },
  info: {
    color: '#777',
    textAlign: 'center',
    marginTop: 30,
  },
  nextButton: {
    marginVertical: 20,
    backgroundColor: '#D4AF37',
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  nextText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
});
