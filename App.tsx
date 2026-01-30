import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
<<<<<<< HEAD
import AppNavigator from "./src/Screens/Navigation/AppNavigator";
=======
import AppNavigator from './Src/Screens/Navigation/AppNavigator';
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
