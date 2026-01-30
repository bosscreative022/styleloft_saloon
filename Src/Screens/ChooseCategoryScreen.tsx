import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { setAuthToken } from '../../api/client';

const STATIC = [
  { key: 'men', label: 'Men', img: require('../../Assets/meninsaloon.jpg') },
  { key: 'women', label: 'Women', img: require('../../Assets/womeninsaloon.jpg') },
  { key: 'kids', label: 'Kids', img: require('../../Assets/kidinsaloon.jpg') },
];

const ChooseCategoryScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [categories, setCategories] = useState<any[]>(STATIC);
  const [selected, setSelected] = useState<string | null>(null);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const load = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) setAuthToken(token);

        const res = await client.get('categories/root/');
        console.log('CATEGORY RESPONSE:', res.data);

        if (Array.isArray(res.data)) {
          // merge backend labels into static images
          const merged = STATIC.map(s => {
            const apiItem = res.data.find((a: any) => a.key === s.key);
            return apiItem ? { ...s, label: apiItem.label } : s;
          });
          setCategories(merged);
        }
      } catch (e: any) {
        console.log('Category API failed, using static only');
      }
    };
    load();
  }, []);

  const onSelect = (key: string) => {
    setSelected(key);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    Animated.timing(checkAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHOOSE CATEGORY</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {categories.map(item => {
          const isSelected = selected === item.key;
          return (
            <TouchableOpacity key={item.key} onPress={() => onSelect(item.key)}>
              <Animated.View
                style={[
                  styles.card,
                  isSelected && styles.selectedCard,
                  { transform: [{ scale: isSelected ? scaleAnim : 1 }] },
                ]}
              >
                <Image source={item.img} style={styles.image} />
                <View style={styles.overlay} />
                <Text style={[styles.label, isSelected && styles.selectedLabel]}>
                  {item.label}
                </Text>
                {isSelected && (
                  <Animated.View style={styles.checkCircle}>
                    <Text style={styles.check}>✓</Text>
                  </Animated.View>
                )}
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        disabled={!selected}
        style={[styles.nextButton, !selected && styles.nextDisabled]}
        onPress={() => {
          const obj = categories.find(c => c.key === selected);
          navigation.navigate('SelectServices', {
            categoryKey: obj?.key,
            categoryLabel: obj?.label,
            barberName: route.params?.barberName,
          });
        }}
      >
        <Text style={styles.nextText}>NEXT</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default ChooseCategoryScreen;

/* STYLES SAME AS BEFORE */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 16 },
  back: { color: '#fff', fontSize: 24 },
  headerTitle: { color: '#fff', fontSize: 16, letterSpacing: 2 },

  card: { height: 170, borderRadius: 18, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#222' },
  selectedCard: { borderColor: '#D4AF37', borderWidth: 2 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  label: { position: 'absolute', bottom: 16, left: 16, color: '#fff', fontSize: 22, fontWeight: '600' },
  selectedLabel: { color: '#D4AF37' },
  checkCircle: { position: 'absolute', right: 16, bottom: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: '#D4AF37', justifyContent: 'center', alignItems: 'center' },
  check: { fontSize: 20, color: '#000', fontWeight: '700' },

  nextButton: { marginTop: 10, marginBottom: 20, backgroundColor: '#D4AF37', height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  nextDisabled: { opacity: 0.4 },
  nextText: { fontSize: 18, fontWeight: '700', color: '#000', letterSpacing: 1 },
});
