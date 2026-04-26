import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../../features/home/screens/HomeScreen';
import WallpaperScreen from '../../features/wallpapers/screens/WallpaperScreen';
import RingtoneScreen from '../../features/ringtones/screens/RingtoneScreen';
import { moderateScale } from '@src/utils/scalingUI';

const Tab = createBottomTabNavigator();

const AppTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#E67E22',
        tabBarInactiveTintColor: '#95A5A6',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          height: moderateScale(60),
          paddingBottom: moderateScale(10),
          paddingTop: moderateScale(5),
        },
        tabBarLabelStyle: {
          fontSize: moderateScale(12),
          fontWeight: '600',
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name="Wallpapers"
        component={WallpaperScreen}
        options={{
          tabBarLabel: 'Wallpapers',
        }}
      />
      <Tab.Screen
        name="Ringtones"
        component={RingtoneScreen}
        options={{
          tabBarLabel: 'Ringtones',
        }}
      />
    </Tab.Navigator>
  );
};

export default AppTabs;
