import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  VerseCard,
  useListVersesByChapterQuery,
} from '@src/features/bhagavad-gita';
import {
  verticalScale,
  moderateScale,
  scale,
} from '@src/shared/lib/ui-scaling';
import { StatusBarCover } from '@src/shared/ui/layout';

import { BhagavadGitaStackParamList } from '@src/app/navigation/BhagavadGeethaStack';

import { TitleText, BodyText } from '@src/shared/ui/typography';
type NavigationProp = NativeStackNavigationProp<BhagavadGitaStackParamList>;

type ChapterVersesRouteProp = RouteProp<
  BhagavadGitaStackParamList,
  'ChapterVerses'
>;

const ChapterVersesScreen = () => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ChapterVersesRouteProp>();
  const { chapter } = route.params;

  const {
    data: verses = [],
    isLoading,
    isError,
    refetch,
  } = useListVersesByChapterQuery(chapter.id);

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={[styles.container, styles.centered]}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (isError) {
      return (
        <View style={[styles.container, styles.centered]}>
          <BodyText size="md" colorVariant="primary" style={styles.errorText}>
            Failed to load verses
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
      <FlatList
        data={verses}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <VerseCard
            verse={item}
            onPress={() => {
              navigation.navigate('VerseDetail', {
                verse: item,
              });
            }}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon
            name="arrow-back"
            size={moderateScale(24)}
            color={theme.colors.onSurface}
          />
        </TouchableOpacity>
        <TitleText
          size="md"
          colorVariant="primary"
          numberOfLines={1}
          style={styles.headerTitle}
        >
          {chapter.title}
        </TitleText>
        <View style={styles.placeholder} />
      </View>

      {renderContent()}
    </View>
  );
};

const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface, // Soft Greige
    },
    statusBar: {
      backgroundColor: 'transparent',
    },
    header: {
      height: verticalScale(56),
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface, // Soft Beige
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.surface, // Slate Blue
      paddingHorizontal: scale(16),
    },
    backButton: {
      padding: moderateScale(4),
    },
    backArrow: {
      fontSize: moderateScale(24),
      color: theme.colors.primary, // Warm Ochre
    },
    headerTitle: {
      flex: 1,
      fontSize: moderateScale(18),
      fontWeight: 'bold',
      color: theme.colors.primary, // Warm Ochre
      textAlign: 'center',
    },
    placeholder: {
      width: moderateScale(32),
    },
    listContent: {
      paddingVertical: verticalScale(16),
    },
    centered: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorText: {
      fontSize: moderateScale(16),
      color: '#555555',
      marginBottom: verticalScale(8),
    },
    retryText: {
      fontSize: moderateScale(16),
      color: theme.colors.primary, // Warm Ochre
      textDecorationLine: 'underline',
    },
  });

export default ChapterVersesScreen;
