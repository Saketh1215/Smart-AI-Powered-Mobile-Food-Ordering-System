import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem } from '../../data/menuData';
import { useCartStore } from '../../store/cartStore';

interface MenuCardProps {
  item: MenuItem;
  onShowToast: () => void;
}

function MenuCardComponent({ item, onShowToast }: MenuCardProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find(ci => ci.item.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const getTagStyle = (tag: string) => {
    const styles: { [key: string]: { bg: string; icon: string } } = {
      bestseller: { bg: '#C8973A', icon: 'star' },
      spicy: { bg: '#EF4444', icon: 'flame' },
      veg: { bg: '#22C55E', icon: 'leaf' },
      popular: { bg: '#8B5CF6', icon: 'trending-up' },
      healthy: { bg: '#06B6D4', icon: 'fitness' },
      fresh: { bg: '#10B981', icon: 'sunny' },
    };
    return styles[tag] || { bg: '#52525B', icon: 'star' };
  };

  const tagStyle = getTagStyle(item.tags[0] || 'popular');

  const handleAdd = useCallback(() => {
    addItem(item);
    onShowToast();
  }, [item, addItem, onShowToast]);

  const handleDecrement = useCallback(() => {
    if (quantity <= 1) {
      updateQuantity(item.id, 0);
    } else {
      updateQuantity(item.id, quantity - 1);
    }
  }, [item.id, quantity, updateQuantity]);

  const handleIncrement = useCallback(() => {
    updateQuantity(item.id, quantity + 1);
  }, [item.id, quantity, updateQuantity]);

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          contentFit="cover"
          transition={200}
        />
        <View style={[styles.tagBadge, { backgroundColor: tagStyle.bg }]}>
          <Ionicons name={tagStyle.icon as any} size={10} color="#FFFFFF" />
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={11} color="#C8973A" />
              <Text style={styles.rating}>{item.rating}</Text>
            </View>
          </View>

          {quantity > 0 ? (
            <View style={styles.qtyControl}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={handleDecrement}
                accessibilityLabel="Decrease quantity"
              >
                <Ionicons name={quantity === 1 ? 'trash-outline' : 'remove'} size={12} color="#C8973A" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={handleIncrement}
                accessibilityLabel="Increase quantity"
              >
                <Ionicons name="add" size={12} color="#C8973A" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={handleAdd}
              accessibilityLabel={`Add ${item.name} to cart`}
            >
              <Ionicons name="add" size={16} color="#09090B" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

export const MenuCard = memo(MenuCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#18181B',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  imageContainer: {
    height: 95,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 10,
  },
  cardTitle: {
    color: '#FAFAFA',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 3,
  },
  cardDesc: {
    color: '#71717A',
    fontSize: 10,
    marginBottom: 8,
    lineHeight: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '700',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rating: {
    color: '#71717A',
    fontSize: 10,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27272A',
    borderRadius: 8,
    paddingHorizontal: 2,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    color: '#FAFAFA',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 6,
    minWidth: 22,
    textAlign: 'center',
  },
});