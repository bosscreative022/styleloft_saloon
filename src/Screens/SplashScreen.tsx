import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import logo from '../../Assets/logo.png';

const SplashScreen = () => {
  const navigation = useNavigation<any>();

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start animation
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after 5 seconds
    const timer = setTimeout(() => {
      navigation.replace('Profiles');
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#000000']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.logoWrapper,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <View style={styles.logoCircle}>
          <Image source={logo} style={styles.logoImage} />
        </View>

        <Text style={styles.title}>Styleloft</Text>
        <Text style={styles.subtitle}>BOOK YOUR STYLE</Text>
      </Animated.View>

      <View style={styles.bottomBar} />
    </View>
  );
};

export default SplashScreen;



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoWrapper: {
    alignItems: 'center',
  },

  logoCircle: {
    height: 96,
    width: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: '#B38728',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    shadowColor: '#B38728',
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },

  logoImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },

  title: {
    marginTop: 20,
    fontSize: 36,
    fontWeight: '800',
    color: '#D4AF37',
    letterSpacing: 0.5,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 12,
    color: '#888',
    letterSpacing: 2,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 40,
    width: 60,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#B38728',
    opacity: 0.6,
  },
});
