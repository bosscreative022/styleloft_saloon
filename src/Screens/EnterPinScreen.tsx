import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { adminLogin } from '../../api/auth';
import { employeeLogin } from '../../api/employee';
import { setAuthToken } from '../../api/client';

const PIN_LENGTH = 6;
const { width } = Dimensions.get('window');
const BOX_SIZE = width / 9;

const EnterPinScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { role, barberName, employee_code } = route.params || {};

  const [pin, setPin] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const scaleAnim = useRef(
    Array.from({ length: PIN_LENGTH }, () => new Animated.Value(1)),
  ).current;

  /* Animate boxes */
  useEffect(() => {
    if (pin.length > 0 && pin.length <= PIN_LENGTH) {
      Animated.sequence([
        Animated.timing(scaleAnim[pin.length - 1], {
          toValue: 1.15,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim[pin.length - 1], {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [pin]);

  /* Auto login when PIN complete */
  useEffect(() => {
    if (pin.length !== PIN_LENGTH || loading) return;

    const login = async () => {
      const enteredPin = pin.join('');
      setLoading(true);

      try {
        if (role === 'admin') {
          const res = await adminLogin('admin@gmail.com', enteredPin);
          console.log('ADMIN LOGIN RESPONSE:', res.data);

          await AsyncStorage.setItem('token', res.data.access);
          setAuthToken(res.data.access);
          navigation.replace('AdminDashboard');
        } else {
          const res = await employeeLogin(employee_code, enteredPin);
          console.log('EMPLOYEE LOGIN RESPONSE:', res.data);

          await AsyncStorage.setItem('token', res.data.access);
          setAuthToken(res.data.access);
          navigation.replace('ChooseCategory', { barberName });
        }
      } catch (e: any) {
        console.log('LOGIN ERROR:', e?.response || e);
        Alert.alert('Invalid PIN');
        setPin([]);
      } finally {
        setLoading(false);
      }
    };

    login();
  }, [pin]);

  const onKeyPress = (value: string) => {
    if (!loading && pin.length < PIN_LENGTH) {
      setPin(prev => [...prev, value]);
    }
  };

  const onDelete = () => {
    if (!loading) {
      setPin(prev => prev.slice(0, -1));
    }
  };

  const renderPinBoxes = () =>
    Array.from({ length: PIN_LENGTH }).map((_, i) => (
      <Animated.View
        key={i}
        style={[
          styles.pinBox,
          i === pin.length && styles.activeBox,
          { transform: [{ scale: scaleAnim[i] }] },
        ]}
      >
        <Text style={styles.pinText}>{pin[i] ? '•' : ''}</Text>
      </Animated.View>
    ));

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Enter PIN</Text>
      <Text style={styles.subtitle}>Enter your 6-digit secure PIN</Text>

      <View style={styles.pinRow}>{renderPinBoxes()}</View>

      <View style={styles.keypad}>
        {[1,2,3,4,5,6,7,8,9].map(n => (
          <TouchableOpacity
            key={n}
            style={styles.key}
            onPress={() => onKeyPress(String(n))}
            disabled={loading}
          >
            <Text style={styles.keyText}>{n}</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.key} />

        <TouchableOpacity
          style={styles.key}
          onPress={() => onKeyPress('0')}
          disabled={loading}
        >
          <Text style={styles.keyText}>0</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.key}
          onPress={onDelete}
          disabled={loading}
        >
          <Text style={styles.keyText}>⌫</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default EnterPinScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  title: {
    marginTop: 24,
    fontSize: 36,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
  },
  pinRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40,
  },
  pinBox: {
    width: BOX_SIZE,
    height: BOX_SIZE,
    marginHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeBox: {
    borderColor: '#D4AF37',
  },
  pinText: {
    fontSize: 28,
    color: '#D4AF37',
  },
  keypad: {
    marginTop: 40,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  key: {
    width: '30%',
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  keyText: {
    fontSize: 28,
    color: '#fff',
  },
});
