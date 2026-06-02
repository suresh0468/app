import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useListChaptersQuery } from '../store/api/chaptersApi';
import ChapterCard from '../components/ChapterCard';
import { verticalScale, moderateScale } from '@src/utils/scalingUI';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import NavBarCover from '@src/components/layout/NavBarCover';

const BhagavadGeethaScreen = () => {
  const {
    data: chapters,
    isLoading,
    isError,
    error,
    refetch,
  } = useListChaptersQuery({ page_id: 1, page_size: 18 });
  console.log('chapters', chapters);
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBarCover style={styles.statusBar} />
        <ActivityIndicator size="large" color="#B8860B" />
      </View>
    );
  }

  if (isError) {
    console.error('error getting chapters', error);
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBarCover style={styles.statusBar} />
        <Text style={styles.errorText}>Failed to load chapters</Text>
        <Text style={styles.retryText} onPress={refetch}>
          Tap to retry
        </Text>
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        <StatusBarCover style={styles.statusBar} />
        <View style={styles.topBar}>
          <Text style={styles.topBarTitle}>శ్రీమద్భగవద్గీత</Text>
        </View>

        <FlatList
          data={chapters}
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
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
  errorText: {
    fontSize: moderateScale(16),
    color: '#4A4A4A',
    marginBottom: verticalScale(8),
  },
  retryText: {
    fontSize: moderateScale(14),
    color: '#B8860B',
    fontWeight: '600',
  },
});

export default BhagavadGeethaScreen;
