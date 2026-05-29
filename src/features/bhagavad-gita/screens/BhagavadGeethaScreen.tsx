import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { CHAPTERS } from '../data/chapters';
import ChapterCard from '../components/ChapterCard';
import { verticalScale, moderateScale } from '@src/utils/scalingUI';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import NavBarCover from '@src/components/layout/NavBarCover';

const BhagavadGeethaScreen = () => {
  return (
    <>
      <View style={styles.container}>
        <StatusBarCover style={styles.statusBar} />
        <View style={styles.topBar}>
          <Text style={styles.topBarTitle}>శ్రీమద్భగవద్గీత</Text>
        </View>

        <FlatList
          data={CHAPTERS}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => <ChapterCard chapter={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
        <NavBarCover />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8E5DF', // Soft Greige
  },
  statusBar: {
    backgroundColor: '#D8D2C2', // Soft Beige
  },
  topBar: {
    height: verticalScale(56),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D8D2C2', // Soft Beige
    borderBottomWidth: 1,
    borderBottomColor: '#94A1C2', // Slate Blue
  },
  topBarTitle: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#B8860B', // Warm Ochre
  },
  headerContainer: {
    padding: moderateScale(16),
  },
  listContent: {
    paddingBottom: verticalScale(24),
  },
});

export default BhagavadGeethaScreen;
