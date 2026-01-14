import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import MenServicesScreen from '../Admin/MenServicesScreen';
import WomenServicesScreen from '../Admin/WomenServicesScreen';
import KidsServicesScreen from '../Admin/KidsServicesScreen';

const Tab = createMaterialTopTabNavigator();

const ServiceTabsNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#0B0B0B',
        },
        tabBarLabelStyle: {
          fontSize: 16,
          textTransform: 'none',
          fontWeight: '600',
        },
        tabBarActiveTintColor: '#FFF',
        tabBarInactiveTintColor: '#777',
        tabBarIndicatorStyle: {
          backgroundColor: '#F7C62F',
          height: 3,
          borderRadius: 2,
        },
      }}
    >
      <Tab.Screen name="Men" component={MenServicesScreen} />
      <Tab.Screen name="Women" component={WomenServicesScreen} />
      <Tab.Screen name="Kids" component={KidsServicesScreen} />
    </Tab.Navigator>
  );
};

export default ServiceTabsNavigator;
