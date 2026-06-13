import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { Chapter } from '../model/types';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import { useNavigation } from '@react-navigation/native';

import { TitleText, BodyText } from '@src/shared/ui/typography';
interface ChapterCardProps {
  chapter: Chapter;
  onPress?: () => void;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter, onPress }) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation<any>();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigation.navigate('ChapterVerses', { chapter });
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <ImageBackground
        source={chapter.image}
        resizeMode="cover"
        style={[styles.imageBackground, StyleSheet.absoluteFill]}
      />
      <View style={styles.numberContainer}>
        <BodyText size="md" colorVariant="onSurface" style={styles.numberText}>
          {chapter.id}
        </BodyText>
      </View>
      <View style={styles.contentContainer}>
        <TitleText
          size="md"
          colorVariant="primary"
          style={styles.titleSanskrit}
        >
          {chapter.title}
        </TitleText>
        <TitleText size="md" colorVariant="primary" style={styles.titleEnglish}>
          {chapter.subtitle}
        </TitleText>
        <BodyText
          size="md"
          colorVariant="onSurface"
          style={styles.description}
          numberOfLines={2}
        >
          {chapter.description}
        </BodyText>
      </View>
    </TouchableOpacity>
  );
};

const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surfaceContainer.medium, // Soft Beige
      borderRadius: moderateScale(12),
      padding: moderateScale(16),
      marginHorizontal: scale(16),
      marginBottom: verticalScale(16),
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: theme.colors.onSurface, // Charcoal
      shadowOffset: { width: 0, height: verticalScale(2) },
      shadowOpacity: 0.1,
      shadowRadius: moderateScale(4),
      elevation: 3,
      overflow: 'hidden',
    },
    imageBackground: {
      position: 'absolute',
      opacity: 0.5,
    },
    numberContainer: {
      width: scale(48),
      height: scale(48),
      borderRadius: scale(24),
      backgroundColor: '#E0AC9D', // Dusty Rose
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: scale(16),
    },
    numberText: {
      fontSize: moderateScale(18),
      fontWeight: 'bold',
      color: theme.colors.onSurface, // Charcoal
    },
    contentContainer: {
      flex: 1,
    },
    titleSanskrit: {
      fontSize: moderateScale(18),
      fontWeight: 'bold',
      color: theme.colors.onSurface, // Charcoal
      marginBottom: verticalScale(2),
    },
    titleEnglish: {
      fontSize: moderateScale(14),
      color: theme.colors.primary, // Warm Ochre
      fontWeight: '600',
      marginBottom: verticalScale(4),
    },
    description: {
      fontSize: moderateScale(13),
      color: theme.colors.onSurface, // Charcoal
      lineHeight: verticalScale(18),
    },
  });

export default ChapterCard;
