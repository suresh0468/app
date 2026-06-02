import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Verse } from '../model/types';
import { scale, verticalScale, moderateScale } from '@src/shared/lib/ui-scaling';

interface VerseCardProps {
  verse: Verse;
  onPress?: () => void;
}

const VerseCard: React.FC<VerseCardProps> = ({ verse, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.verseLabel}>VERSE {verse.id}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.verseText}>{verse.text}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.arrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#D8D2C2', // Soft Beige
    borderRadius: moderateScale(8),
    padding: moderateScale(16),
    marginHorizontal: scale(16),
    marginBottom: verticalScale(16),
    shadowColor: '#4A4A4A', // Charcoal
    shadowOffset: { width: 0, height: verticalScale(1) },
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(2),
    elevation: 2,
    borderWidth: 1,
    borderColor: '#94A1C2', // Slate Blue
  },
  header: {
    marginBottom: verticalScale(12),
  },
  verseLabel: {
    fontSize: moderateScale(10),
    fontWeight: 'bold',
    color: '#B8860B', // Warm Ochre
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
    color: '#4A4A4A', // Charcoal
    textAlign: 'center',
    lineHeight: verticalScale(28),
  },
  footer: {
    alignItems: 'flex-end',
    marginTop: verticalScale(8),
  },
  arrow: {
    fontSize: moderateScale(20),
    color: '#4A4A4A', // Charcoal
  },
});

export default VerseCard;
