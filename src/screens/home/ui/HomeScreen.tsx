import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBarCover } from '@src/shared/ui/layout';
import {
  moderateScale,
  scale,
  verticalScale,
} from '@src/shared/lib/ui-scaling';
import { useNavigation } from '@react-navigation/native';

import { TitleText } from '@src/shared/ui/typography';
const HomeScreen = () => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const navigation = useNavigation<any>();

  const features = [
    {
      id: 'geet',
      title: 'Bhagavad Gita',
      subtitle: 'The Song of God',
      route: 'BhagavadGita',
    },
    {
      id: 'ramayana',
      title: 'Ramayana',
      subtitle: 'Coming Soon',
      image: null,
      disabled: true,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />
      <View style={styles.topBar}>
        <TitleText size="lg" colorVariant="primary" style={styles.topBarTitle}>
          Home
        </TitleText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {features.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, item.disabled && styles.disabledCard]}
            onPress={() => !item.disabled && navigation.navigate(item.route)}
            activeOpacity={0.7}
            disabled={item.disabled}
          >
            <View style={styles.cardContent}>
              <View style={styles.textContainer}>
                <TitleText
                  size="md"
                  colorVariant="primary"
                  style={styles.cardTitle}
                >
                  {item.title}
                </TitleText>
                <TitleText
                  size="md"
                  colorVariant="primary"
                  style={styles.cardSubtitle}
                >
                  {item.subtitle}
                </TitleText>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
      backgroundColor: theme.colors.surface, // Soft Beige
    },
    topBar: {
      height: verticalScale(56),
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surface, // Soft Beige
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.surface, // Slate Blue
    },
    topBarTitle: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: theme.colors.primary, // Warm Ochre
    },
    scrollContent: {
      padding: moderateScale(16),
    },
    card: {
      backgroundColor: theme.colors.surface, // Soft Beige
      borderRadius: moderateScale(12),
      marginBottom: verticalScale(16),
      padding: moderateScale(16),
      shadowColor: theme.colors.onSurface, // Charcoal
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    disabledCard: {
      opacity: 0.6,
    },
    cardContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    textContainer: {
      flex: 1,
    },
    cardTitle: {
      fontSize: moderateScale(18),
      fontWeight: 'bold',
      color: theme.colors.onSurface, // Charcoal
    },
    cardSubtitle: {
      fontSize: moderateScale(14),
      color: theme.colors.primary, // Warm Ochre
      marginTop: verticalScale(4),
    },
    cardImage: {
      width: scale(60),
      height: scale(60),
      borderRadius: moderateScale(8),
      marginLeft: scale(16),
    },
  });

export default HomeScreen;
