import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import { moderateScale, verticalScale } from '@src/utils/scalingUI';

const RingtoneScreen = () => {
  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Ringtones</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.text}>Ringtones coming soon...</Text>
      </View>
    </View>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: moderateScale(18),
    color: '#4A4A4A', // Charcoal
  },
});

export default RingtoneScreen;
