import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Dimensions,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import { moderateScale, verticalScale } from '@src/utils/scalingUI';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - moderateScale(48)) / 2;

const CATEGORIES = ['All', 'Gods', 'Goddesses'];

const WALLPAPERS = [
  {
    id: '1',
    title: 'Lord Ganesha',
    category: 'Gods',
    source: require('@src/assets/wallpapers/ganesha.png'),
    tagline: 'Remover of Obstacles',
  },
  {
    id: '2',
    title: 'Lord Shiva',
    category: 'Gods',
    source: require('@src/assets/wallpapers/shiva.png'),
    tagline: 'The Cosmic Destroyer',
  },
  {
    id: '3',
    title: 'Lord Krishna',
    category: 'Gods',
    source: require('@src/assets/wallpapers/krishna.png'),
    tagline: 'Divine Love & Wisdom',
  },
  {
    id: '4',
    title: 'Lord Hanuman',
    category: 'Gods',
    source: require('@src/assets/wallpapers/hanuman.png'),
    tagline: 'Devotion & Strength',
  },
  {
    id: '5',
    title: 'Goddess Durga',
    category: 'Goddesses',
    source: require('@src/assets/wallpapers/durga.png'),
    tagline: 'Fierce Protective Mother',
  },
  {
    id: '6',
    title: 'Goddess Lakshmi',
    category: 'Goddesses',
    source: require('@src/assets/wallpapers/lakshmi.png'),
    tagline: 'Wealth & Prosperity',
  },
  {
    id: '7',
    title: 'Goddess Saraswati',
    category: 'Goddesses',
    source: require('@src/assets/wallpapers/saraswati.png'),
    tagline: 'Knowledge & Arts',
  },
  {
    id: '8',
    title: 'Lord Rama',
    category: 'Gods',
    source: require('@src/assets/wallpapers/rama.png'),
    tagline: 'Maryada Purushottam',
  },
  {
    id: '9',
    title: 'Lord Vishnu',
    category: 'Gods',
    source: require('@src/assets/wallpapers/vishnu.png'),
    tagline: 'Preserver of the Universe',
  },
  {
    id: '10',
    title: 'Lord Kartikeya',
    category: 'Gods',
    source: require('@src/assets/wallpapers/kartikeya.png'),
    tagline: 'The Divine Warrior',
  },
  {
    id: '11',
    title: 'Lord Venkateswara',
    category: 'Gods',
    source: require('@src/assets/wallpapers/venkateswara.png'),
    tagline: 'Lord of Tirumala',
  },
];

const WallpaperScreen = () => {
  const navigation = useNavigation<any>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const handleWallpaperPress = (item: (typeof WALLPAPERS)[0]) => {
    navigation.navigate('WallpaperPreview', {
      title: item.title,
      source: item.source,
    });
  };

  const filteredWallpapers = useMemo(() => {
    return WALLPAPERS.filter(item => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const renderItem = ({ item }: { item: (typeof WALLPAPERS)[0] }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={() => handleWallpaperPress(item)}
    >
      <Image source={item.source} style={styles.image} resizeMode="cover" />
      <View style={styles.cardOverlay}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardTagline} numberOfLines={1}>
          {item.tagline}
        </Text>
      </View>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryBadgeText}>{item.category}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBarCover style={styles.statusBar} />

      {/* Header section with rich spiritual typography */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Divine Wallpapers</Text>
        <Text style={styles.headerSubtitle}>
          Pure HD wallpapers of Gods & Goddesses
        </Text>
      </View>

      {/* Modern Search bar */}
      <View style={styles.searchContainer}>
        <Icon
          name="search"
          size={moderateScale(18)}
          color="#8E8E93"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search deities..."
          placeholderTextColor="#8E8E93"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon
              name="close-circle"
              size={moderateScale(18)}
              color="#8E8E93"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Category selector */}
      <View style={styles.categoryContainer}>
        {CATEGORIES.map(category => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredWallpapers.length > 0 ? (
        <FlatList
          data={filteredWallpapers}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Icon name="image-outline" size={moderateScale(48)} color="#3A3A4C" />
          <Text style={styles.emptyText}>No wallpapers found</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8E5DF', // Soft Greige/Sand
  },
  statusBar: {
    backgroundColor: '#E8E5DF',
  },
  header: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(8),
  },
  headerTitle: {
    fontSize: moderateScale(26),
    fontWeight: '800',
    color: '#B8860B', // Warm Ochre
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: moderateScale(13),
    color: '#4A4A4A', // Charcoal
    marginTop: verticalScale(2),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D8D2C2', // Soft Beige
    marginHorizontal: moderateScale(16),
    marginVertical: verticalScale(8),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(10),
    height: verticalScale(40),
  },
  searchIcon: {
    marginRight: moderateScale(8),
  },
  searchInput: {
    flex: 1,
    color: '#4A4A4A', // Charcoal
    fontSize: moderateScale(14),
    padding: 0,
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: moderateScale(16),
    marginVertical: verticalScale(8),
  },
  categoryButton: {
    paddingHorizontal: moderateScale(18),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(20),
    backgroundColor: '#D8D2C2', // Soft Beige
    marginRight: moderateScale(10),
    borderWidth: 1,
    borderColor: '#94A1C2', // Slate Blue
  },
  categoryButtonActive: {
    backgroundColor: '#B8860B', // Warm Ochre
    borderColor: '#B8860B',
  },
  categoryText: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: '#4A4A4A', // Charcoal
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: moderateScale(16),
    paddingBottom: verticalScale(32),
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: moderateScale(16),
  },
  card: {
    width: COLUMN_WIDTH,
    height: verticalScale(240), // Taller card for portrait mobile screen fit
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    backgroundColor: '#D8D2C2', // Soft Beige
    elevation: 6,
    shadowColor: '#4A4A4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: moderateScale(12),
    backgroundColor: 'rgba(0,0,0,0.6)', // Slightly darker for high text readability
    borderTopLeftRadius: moderateScale(8),
    borderTopRightRadius: moderateScale(8),
  },
  cardTitle: {
    color: '#DAA520', // Goldenrod
    fontSize: moderateScale(15),
    fontWeight: '700',
  },
  cardTagline: {
    color: '#E8E5DF', // Soft Greige
    fontSize: moderateScale(11),
    fontWeight: '500',
    marginTop: verticalScale(2),
  },
  categoryBadge: {
    position: 'absolute',
    top: moderateScale(10),
    right: moderateScale(10),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: moderateScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(8),
  },
  categoryBadgeText: {
    color: '#DAA520', // Goldenrod
    fontSize: moderateScale(10),
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: verticalScale(80),
  },
  emptyText: {
    color: '#4A4A4A', // Charcoal
    fontSize: moderateScale(15),
    fontWeight: '600',
    marginTop: verticalScale(12),
  },
});

export default WallpaperScreen;
