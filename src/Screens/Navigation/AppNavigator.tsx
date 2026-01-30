import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../SplashScreen';
import ProfileSelectScreen from '../ProfileSelectScreen';
import EnterPinScreen from '../EnterPinScreen';
import ChooseCategoryScreen from '../ChooseCategoryScreen';
import SelectServicesScreen from '../SelectServicesScreen';
import YourDetailsScreen from '../YourDetailsScreen';
import BillSummaryScreen from '../BillSummaryScreen';
import AdminDashboardScreen from '../Admin/AdminDashboardScreen';
import ManageUsersScreen from '../Admin/ManageUsersScreen';
import ReportScreen from "../Admin/ReportsScreen";
import ServiceSettingsScreen from '../Admin/ServiceSettingsScreen';
import ManageCouponsScreen from '../Admin/ManageCouponsScreen';





const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Profiles" component={ProfileSelectScreen} />
      <Stack.Screen name="EnterPin" component={EnterPinScreen} />
      <Stack.Screen name="ChooseCategory" component={ChooseCategoryScreen} />
      <Stack.Screen name="SelectServices" component={SelectServicesScreen} />
      <Stack.Screen name="YourDetails" component={YourDetailsScreen} />
      <Stack.Screen name="BillSummary" component={BillSummaryScreen} />
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen}/>
      <Stack.Screen name="ManageUsersScreen" component={ManageUsersScreen} />
      <Stack.Screen name="ReportsScreen" component={ReportScreen}/>
      <Stack.Screen name="ServiceSetting" component={ServiceSettingsScreen} />
      <Stack.Screen name="ManageCouponsScreen" component={ManageCouponsScreen}/>
    </Stack.Navigator>
  );
};


export default AppNavigator;
