import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ImageSourcePropType } from 'react-native';
import AppTabs from './AppTabs';
import BhagavadGeethaStack from './BhagavadGeethaStack';
import { WallpaperPreviewScreen } from '../../screens/wallpapers';

export type MainStackParamList = {
  AppTabs: undefined;
  BhagavadGita: undefined;
  WallpaperPreview: {
    title: string;
    source: ImageSourcePropType;
  };
};

const Stack = createNativeStackNavigator<MainStackParamList>();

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
