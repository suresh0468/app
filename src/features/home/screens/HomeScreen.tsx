import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import { moderateScale, scale, verticalScale } from '@src/utils/scalingUI';
import { useNavigation } from '@react-navigation/native';

const HomeScreen = () => {
  const navigation = useNavigation<any>();

  const features = [
    {
      id: 'geet',
      title: 'Bhagavad Gita',
      subtitle: 'The Song of God',
      image: require('@src/assets/chapter_1.png'), // Using existing asset for now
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
        <Text style={styles.topBarTitle}>Home</Text>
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
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
              </View>
              {item.image && (
                <Image source={item.image} style={styles.cardImage} />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  scrollContent: {
    padding: moderateScale(16),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(16),
    padding: moderateScale(16),
    shadowColor: '#000',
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
    color: '#333',
  },
  cardSubtitle: {
    fontSize: moderateScale(14),
    color: '#E67E22',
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
