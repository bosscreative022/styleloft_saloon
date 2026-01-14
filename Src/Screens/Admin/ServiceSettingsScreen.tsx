import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ServiceTabsNavigator from './ServiceTabsNavigator';
import { useNavigation } from '@react-navigation/native';

const ServiceSettingsScreen = () => {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
         <TouchableOpacity onPress={() => navigation.navigate('AdminDashboard')}>
          <Text style={styles.back}>{'‹'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service Settings</Text>
        <TouchableOpacity style={styles.headerAdd}>
        </TouchableOpacity>
      </View>

      {/* TOP TABS */}
      <ServiceTabsNavigator />

    </SafeAreaView>
  );
};

export default ServiceSettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginVertical: 16,
  },
  back: { color: '#FFF', fontSize: 28 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  headerAdd: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2A220A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { color: '#F7C62F', fontSize: 22, fontWeight: '700' },
});
