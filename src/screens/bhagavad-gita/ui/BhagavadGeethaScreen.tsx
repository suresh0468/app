import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useListChaptersQuery, ChapterCard } from '@src/features/bhagavad-gita';
import { verticalScale, moderateScale } from '@src/shared/lib/ui-scaling';
import { StatusBarCover, NavBarCover } from '@src/shared/ui/layout';

import { TitleText, BodyText } from '@src/shared/ui/typography';
const BhagavadGeethaScreen = () => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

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
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (isError) {
    console.error('error getting chapters', error);
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBarCover style={styles.statusBar} />
        <BodyText size="md" colorVariant="primary" style={styles.errorText}>
          Failed to load chapters
        </BodyText>
        <BodyText
          size="md"
          colorVariant="primary"
          style={styles.retryText}
          onPress={refetch}
        >
          Tap to retry
        </BodyText>
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        <StatusBarCover style={styles.statusBar} />
        <View style={styles.topBar}>
          <TitleText
            size="lg"
            colorVariant="primary"
            style={styles.topBarTitle}
          >
            శ్రీమద్భగవద్గీత
          </TitleText>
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

const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface, // Soft Greige
    },
    centered: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    statusBar: {
      backgroundColor: theme.colors.surfaceContainer.medium, // Soft Beige
    },
    topBar: {
      height: verticalScale(56),
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceContainer.medium, // Soft Beige
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outline, // Slate Blue
    },
    topBarTitle: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: theme.colors.primary, // Warm Ochre
    },
    headerContainer: {
      padding: moderateScale(16),
    },
    listContent: {
      paddingBottom: verticalScale(24),
    },
    errorText: {
      fontSize: moderateScale(16),
      color: theme.colors.onSurface,
      marginBottom: verticalScale(8),
    },
    retryText: {
      fontSize: moderateScale(14),
      color: theme.colors.primary,
      fontWeight: '600',
    },
  });

export default BhagavadGeethaScreen;
