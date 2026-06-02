import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppTabs from './AppTabs';
import BhagavadGeethaStack from './BhagavadGeethaStack';
import { WallpaperPreviewScreen } from '../../screens/wallpapers';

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
      <Stack.Screen name="BhagavadGita" component={BhagavadGeethaStack} />
      <Stack.Screen
        name="WallpaperPreview"
        component={WallpaperPreviewScreen}
      />
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
