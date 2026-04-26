import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import { moderateScale, verticalScale } from '@src/utils/scalingUI';

const WallpaperScreen = () => {
  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Wallpapers</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.text}>Wallpapers coming soon...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  statusBar: {
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    height: verticalScale(56),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  topBarTitle: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#E67E22',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: moderateScale(18),
    color: '#666',
  },
});

export default WallpaperScreen;
