import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MenuItem } from '../../data/menuData';
import { useCartStore } from '../../store/cartStore';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart?: (item: MenuItem) => void;
}

function MenuItemCardComponent({ item, onAddToCart }: MenuItemCardProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find(ci => ci.item.id === item.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAdd = useCallback(() => {
    addItem(item);
    onAddToCart?.(item);
  }, [item, addItem, onAddToCart]);

  const handleIncrement = useCallback(() => {
    updateQuantity(item.id, quantityInCart + 1);
  }, [item.id, quantityInCart, updateQuantity]);

  const handleDecrement = useCallback(() => {
    if (quantityInCart <= 1) {
      updateQuantity(item.id, 0);
    } else {
      updateQuantity(item.id, quantityInCart - 1);
    }
  }, [item.id, quantityInCart, updateQuantity]);

  const getTagColor = (tag: string) => {
    switch (tag) {
      case 'bestseller': return { bg: '#C8973A', text: '⭐' };
      case 'spicy': return { bg: '#EF4444', text: '🌶️' };
      case 'veg': return { bg: '#22C55E', text: '🥬' };
      case 'healthy': return { bg: '#06B6D4', text: '💪' };
      case 'popular': return { bg: '#8B5CF6', text: '🔥' };
      default: return { bg: '#6B7280', text: '✨' };
    }
  };

  return (
    <View style={styles.card}>
      {/* Image with expo-image for lazy loading */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
        />
        {/* Tag */}
        {item.tags[0] && (
          <View style={[styles.tag, { backgroundColor: getTagColor(item.tags[0]).bg }]}>
            <Text style={styles.tagText}>{getTagColor(item.tags[0]).text}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

        <View style={styles.footer}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            <Text style={styles.rating}>★ {item.rating}</Text>
          </View>

          {quantityInCart > 0 ? (
            <View style={styles.quantityControl}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={handleDecrement}
                accessibilityLabel="Decrease quantity"
                accessibilityRole="button"
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantityInCart}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={handleIncrement}
                accessibilityLabel="Increase quantity"
                accessibilityRole="button"
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={handleAdd}
              accessibilityLabel={`Add ${item.name} to cart`}
              accessibilityRole="button"
            >
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

export const MenuItemCard = memo(MenuItemCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 120,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tag: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
  },
  content: {
    padding: 12,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    color: '#6B7280',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    color: '#C8973A',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  rating: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  addBtnText: {
    color: '#0F0F14',
    fontSize: 20,
    fontWeight: '600',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252535',
    borderRadius: 12,
    paddingHorizontal: 4,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  qtyBtnText: {
    color: '#C8973A',
    fontSize: 18,
    fontWeight: '600',
  },
  qtyText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 8,
    minWidth: 32,
    textAlign: 'center',
  },
});