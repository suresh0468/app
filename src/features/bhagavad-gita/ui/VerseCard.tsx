import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Verse } from '../model/types';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';

import { BodyText, LabelText } from '@src/shared/ui/typography';
interface VerseCardProps {
  verse: Verse;
  onPress?: () => void;
}

const VerseCard: React.FC<VerseCardProps> = ({ verse, onPress }) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <LabelText size="md" colorVariant="secondary" style={styles.verseLabel}>
          VERSE {verse.id}
        </LabelText>
      </View>
      <View style={styles.content}>
        <BodyText size="md" colorVariant="onSurface" style={styles.verseText}>
          {verse.text}
        </BodyText>
      </View>
      <View style={styles.footer}>
        <BodyText size="md" colorVariant="onSurface" style={styles.arrow}>
          ›
        </BodyText>
      </View>
    </TouchableOpacity>
  );
};

const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surfaceContainer.medium, // Soft Beige
      borderRadius: moderateScale(8),
      padding: moderateScale(16),
      marginHorizontal: scale(16),
      marginBottom: verticalScale(16),
      shadowColor: theme.colors.onSurface, // Charcoal
      shadowOffset: { width: 0, height: verticalScale(1) },
      shadowOpacity: 0.1,
      shadowRadius: moderateScale(2),
      elevation: 2,
      borderWidth: 1,
      borderColor: theme.colors.outline, // Slate Blue
    },
    header: {
      marginBottom: verticalScale(12),
    },
    verseLabel: {
      fontSize: moderateScale(10),
      fontWeight: 'bold',
      color: theme.colors.primary, // Warm Ochre
      letterSpacing: 0.5,
    },
    content: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: verticalScale(8),
    },
    verseText: {
      fontSize: moderateScale(18),
      fontWeight: '500',
      color: theme.colors.onSurface, // Charcoal
      textAlign: 'center',
      lineHeight: verticalScale(28),
    },
    footer: {
      alignItems: 'flex-end',
      marginTop: verticalScale(8),
    },
    arrow: {
      fontSize: moderateScale(20),
      color: theme.colors.onSurface, // Charcoal
    },
  });

export default VerseCard;
