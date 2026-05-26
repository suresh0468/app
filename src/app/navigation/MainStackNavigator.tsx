import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppTabs from './AppTabs';
import BhagavadGeethaNavigation from '../../features/bhagavad-gita/navigation/BhagavadGeethaNavigation';
import WallpaperPreviewScreen from '../../features/wallpapers/screens/WallpaperPreviewScreen';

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
      <Stack.Screen name="BhagavadGita" component={BhagavadGeethaNavigation} />
      <Stack.Screen
        name="WallpaperPreview"
        component={WallpaperPreviewScreen}
        options={{
          animation: 'fade',
        }}
      />
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
