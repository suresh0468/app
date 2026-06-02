import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BhagavadGeethaScreen,
  ChapterVersesScreen,
  VerseDetailScreen,
} from '../../screens/bhagavad-gita';

const Stack = createNativeStackNavigator();

const BhagavadGeethaNavigation = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="GhagavadGeethaMain"
        component={BhagavadGeethaScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ChapterVerses"
        component={ChapterVersesScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="VerseDetail"
        component={VerseDetailScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default BhagavadGeethaNavigation;
