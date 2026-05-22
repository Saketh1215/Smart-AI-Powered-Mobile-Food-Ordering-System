import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Animated,
  TextInput,
  FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { MenuItem } from '../../data/menuData';
import { menuItems, categories, getMenuItemsByCategory } from '../../data/menuData';
import { MenuCard } from '../../components/menu/MenuCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SIDE_PADDING = 16;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - SIDE_PADDING * 2 - CARD_GAP) / 2;

// Banner images
const BANNER_IMAGES = [
  require('../../assets/images/Login-banner-1.png'),
  require('../../assets/images/Login-banner-2.png'),
];

export default function MenuScreen() {
  const router = useRouter();
  const { addItem, getTotalItems } = useCartStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [currentBanner, setCurrentBanner] = useState(0);
  const toastAnim = new Animated.Value(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const cartCount = getTotalItems();
  const user = useAuthStore((state) => state.user);
  const userName = user?.name || 'Guest';

  // Auto-scroll banners
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % BANNER_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const showToast = useCallback(() => {
    setToastVisible(true);
    toastAnim.setValue(0);
    Animated.timing(toastAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setToastVisible(false));
    }, 1500);
  }, [toastAnim]);

  const getFilteredItems = () => {
    let items = selectedCategory === 'all'
      ? menuItems
      : getMenuItemsByCategory(selectedCategory);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    }
    return items;
  };

  const filteredItems = getFilteredItems();

  const renderItem = useCallback(({ item, index }: { item: MenuItem; index: number }) => {
    const isLeft = index % 2 === 0;
    return (
      <View style={[styles.cardWrapper, isLeft ? styles.leftCard : styles.rightCard]}>
        <MenuCard item={item} onShowToast={showToast} />
      </View>
    );
  }, [showToast]);

  const keyExtractor = useCallback((item: MenuItem) => item.id, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with 10% top spacing */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>Hello {userName.split(' ')[0]}</Text>
          </View>

          {/* Search Icon Only */}
          <TouchableOpacity
            style={[styles.searchWrapper, searchFocused && styles.searchWrapperActive]}
            onPress={() => setSearchFocused(true)}
          >
            {!searchFocused && (
              <Ionicons name="search" size={20} color="#71717A" />
            )}
            {searchFocused && (
              <>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search dishes..."
                  placeholderTextColor="#71717A"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                  onBlur={() => {
                    if (!searchQuery) setSearchFocused(false);
                  }}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    style={styles.clearBtn}
                    onPress={() => setSearchQuery('')}
                  >
                    <Ionicons name="close-circle" size={18} color="#71717A" />
                  </TouchableOpacity>
                )}
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Banner Carousel */}
        {selectedCategory === 'all' && !searchQuery && (
          <View style={styles.bannerCarousel}>
            <Animated.ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                { useNativeDriver: false }
              )}
              scrollEventThrottle={16}
            >
              {BANNER_IMAGES.map((img, index) => (
                <View key={index} style={styles.bannerSlide}>
                  <Image
                    source={img}
                    style={styles.bannerImage}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
              ))}
            </Animated.ScrollView>
            {/* Dots Indicator */}
            <View style={styles.dotsContainer}>
              {BANNER_IMAGES.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    currentBanner === index && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>
        )}

        {/* Categories - Always Visible */}
        <View style={styles.categoriesSection}>
          <Text style={styles.categoriesTitle}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryContent}
          >
                        {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryPill, selectedCategory === cat.id && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={styles.categoryEmoji}>{cat.icon}</Text>
                <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>
              {selectedCategory === 'all' ? 'Popular Items' : categories.find(c => c.id === selectedCategory)?.name}
            </Text>
            {selectedCategory !== 'all' && (
              <TouchableOpacity onPress={() => setSelectedCategory('all')}>
                <Ionicons name="close-circle" size={18} color="#71717A" />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.sectionCount}>{filteredItems.length} items</Text>
        </View>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={56} color="#3F3F46" />
            <Text style={styles.emptyTitle}>No dishes found</Text>
            <Text style={styles.emptyText}>
              {searchQuery ? `No results for "${searchQuery}"` : 'Try a different category'}
            </Text>
            {searchQuery && (
              <TouchableOpacity
                style={styles.clearSearchBtn}
                onPress={() => setSearchQuery('')}
              >
                <Text style={styles.clearSearchText}>Clear Search</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}
          />
        )}
      </View>

      {/* Toast */}
      {toastVisible && (
        <Animated.View style={[styles.toast, { opacity: toastAnim }]}>
          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
          <Text style={styles.toastText}>Added to cart</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  header: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: '10%',
    paddingBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    color: '#71717A',
    fontSize: 13,
    marginBottom: 4,
  },
  userName: {
    color: '#FAFAFA',
    fontSize: 22,
    fontWeight: '700',
  },
  // Search styles
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#27272A',
    height: 44,
    width: 44,
    justifyContent: 'center',
  },
  searchWrapperActive: {
    width: '45%',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FAFAFA',
    fontSize: 14,
    height: 44,
  },
  clearBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  // Banner Carousel
  bannerCarousel: {
    marginHorizontal: SIDE_PADDING,
    marginBottom: 16,
  },
  bannerSlide: {
    width: SCREEN_WIDTH - SIDE_PADDING * 2,
    height: 150,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3F3F46',
  },
  dotActive: {
    backgroundColor: '#C8973A',
    width: 20,
  },
  // Categories
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesTitle: {
    color: '#71717A',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: SIDE_PADDING,
    marginBottom: 10,
  },
  categoryContent: {
    paddingHorizontal: SIDE_PADDING,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#27272A',
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: '#C8973A',
    borderColor: '#C8973A',
  },
  categoryEmoji: {
    fontSize: 14,
  },
  categoryText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#09090B',
  },
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIDE_PADDING,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FAFAFA',
    fontSize: 17,
    fontWeight: '600',
  },
  sectionCount: {
    color: '#71717A',
    fontSize: 13,
  },
  // Grid
  gridContainer: {
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: 100,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: CARD_GAP,
  },
  leftCard: {
    marginRight: CARD_GAP / 2,
  },
  rightCard: {
    marginLeft: CARD_GAP / 2,
  },
  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 4,
  },
  emptyText: {
    color: '#71717A',
    fontSize: 14,
    textAlign: 'center',
  },
  clearSearchBtn: {
    marginTop: 16,
    backgroundColor: '#27272A',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  clearSearchText: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '600',
  },
  // Toast
  toast: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    backgroundColor: '#22C55E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});