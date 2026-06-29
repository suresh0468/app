import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Chapter, Verse } from '@src/features/bhagavad-gita';
import {
  ChaptersScreen,
  ChapterVersesScreen,
  VerseDetailScreen,
} from '../../screens/bhagavad-gita';

export type BhagavadGitaStackParamList = {
  ChaptersScreen: undefined;
  ChapterVerses: { chapter: Chapter };
  VerseDetail: { verse: Verse };
};

const Stack = createNativeStackNavigator<BhagavadGitaStackParamList>();

const BhagavadGeethaNavigation = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ChaptersScreen"
        component={ChaptersScreen}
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
