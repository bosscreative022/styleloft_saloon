import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';

type Props = {
  item: {
    id: string;
    name: string;
    price: string;
    image: any;
  };
  selected: boolean;
  onPress: () => void;
};

const ServiceCard = ({ item, selected, onPress }: Props) => {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image
        source={item.image}
        style={styles.image}
        resizeMode="cover"
        defaultSource={require('../../../Assets/men.jpg')}
        onError={e => {
          console.log('IMAGE FAILED:', item.image);
          console.log('ERROR:', e.nativeEvent.error);
        }}
      />

      <View style={styles.overlay} />

      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>{item.price}</Text>

      {selected && (
        <View style={styles.checkCircle}>
          <Text style={styles.check}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ServiceCard;

const styles = StyleSheet.create({
  card: {
    width: '48%',
    height: 190,
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#222',
    backgroundColor: '#111',
  },
  selected: { borderColor: '#D4AF37', borderWidth: 2 },
  image: { width: '100%', height: '100%', position: 'absolute' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  name: {
    position: 'absolute',
    bottom: 32,
    left: 12,
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  price: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    fontSize: 14,
    color: '#ccc',
  },
  checkCircle: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  check: { color: '#000', fontWeight: '700' },
});
