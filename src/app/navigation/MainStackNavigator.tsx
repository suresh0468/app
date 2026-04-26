import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppTabs from './AppTabs';
import GhagavadGeethaNavigation from '../../features/bhagavad-gita/navigation/GhagavadGeethaNavigation';

const Stack = createNativeStackNavigator();

const MainStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="AppTabs"
    >
      <Stack.Screen name="AppTabs" component={AppTabs} />
      <Stack.Screen name="BhagavadGita" component={GhagavadGeethaNavigation} />
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
