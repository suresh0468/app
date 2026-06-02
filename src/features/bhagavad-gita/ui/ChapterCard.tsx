import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { Chapter } from '../model/types';
import { scale, verticalScale, moderateScale } from '@src/shared/lib/ui-scaling';
import { useNavigation } from '@react-navigation/native';

interface ChapterCardProps {
  chapter: Chapter;
  onPress?: () => void;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter, onPress }) => {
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
        <Text style={styles.numberText}>{chapter.id}</Text>
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.titleSanskrit}>{chapter.title}</Text>
        <Text style={styles.titleEnglish}>{chapter.subtitle}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {chapter.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#D8D2C2', // Soft Beige
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginHorizontal: scale(16),
    marginBottom: verticalScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#4A4A4A', // Charcoal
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
    color: '#4A4A4A', // Charcoal
  },
  contentContainer: {
    flex: 1,
  },
  titleSanskrit: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#4A4A4A', // Charcoal
    marginBottom: verticalScale(2),
  },
  titleEnglish: {
    fontSize: moderateScale(14),
    color: '#B8860B', // Warm Ochre
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  description: {
    fontSize: moderateScale(13),
    color: '#4A4A4A', // Charcoal
    lineHeight: verticalScale(18),
  },
});

export default ChapterCard;
