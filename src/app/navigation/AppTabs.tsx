import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { moderateScale } from '@src/shared/lib/ui-scaling';
import Icon from 'react-native-vector-icons/Ionicons';
import { HomeScreen } from '@src/screens/home';
import { WallpaperScreen } from '@src/screens/wallpapers';
import { RingtoneScreen } from '@src/screens/ringtones';

export type AppTabsParamList = {
  Home: undefined;
  Wallpapers: undefined;
  Ringtones: undefined;
};

const Tab = createBottomTabNavigator<AppTabsParamList>();

const HomeIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="home" color={color} size={size} />
);

const WallpaperIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="image" color={color} size={size} />
);

const RingtoneIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="musical-notes" color={color} size={size} />
);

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
          tabBarIcon: HomeIcon,
        }}
      />
      <Tab.Screen
        name="Wallpapers"
        component={WallpaperScreen}
        options={{
          tabBarLabel: 'Wallpapers',
          tabBarIcon: WallpaperIcon,
        }}
      />
      <Tab.Screen
        name="Ringtones"
        component={RingtoneScreen}
        options={{
          tabBarLabel: 'Ringtones',
          tabBarIcon: RingtoneIcon,
        }}
      />
    </Tab.Navigator>
  );
};

export default AppTabs;
