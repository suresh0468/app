import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBarCover } from '@src/shared/ui/layout';
import { moderateScale, verticalScale } from '@src/shared/lib/ui-scaling';

import { TitleText, BodyText } from '@src/shared/ui/typography';
const RingtoneScreen = () => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />
      <View style={styles.topBar}>
        <TitleText size="lg" colorVariant="primary" style={styles.topBarTitle}>
          Ringtones
        </TitleText>
      </View>
      <View style={styles.content}>
        <BodyText size="md" colorVariant="onSurface" style={styles.text}>
          Ringtones coming soon...
        </BodyText>
      </View>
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
      backgroundColor: theme.colors.onSecondary, // Soft Beige
    },
    topBar: {
      height: verticalScale(56),
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.onSecondary, // Soft Beige
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.onSecondary, // Slate Blue
    },
    topBarTitle: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: theme.colors.primary, // Warm Ochre
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    text: {
      fontSize: moderateScale(18),
      color: theme.colors.onSurface, // Charcoal
    },
  });

export default RingtoneScreen;
