import React, { memo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { CartItem } from '../../store/cartStore';

interface CartItemCardProps {
  cartItem: CartItem;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

function CartItemCardComponent({ cartItem, onUpdateQuantity, onRemove }: CartItemCardProps) {
  const { item, quantity } = cartItem;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const handleRemove = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onRemove(item.id);
    });
  }, [slideAnim, opacityAnim, onRemove, item.id]);

  const incrementQuantity = useCallback(() => {
    onUpdateQuantity(item.id, quantity + 1);
  }, [onUpdateQuantity, item.id, quantity]);

  const decrementQuantity = useCallback(() => {
    if (quantity <= 1) {
      handleRemove();
    } else {
      onUpdateQuantity(item.id, quantity - 1);
    }
  }, [quantity, handleRemove, onUpdateQuantity, item.id]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateX: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      {/* Image */}
      <Image
        source={{ uri: item.image }}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />

      {/* Info Section */}
      <View style={styles.infoContainer}>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.category} numberOfLines={1}>
            {item.category}
          </Text>
          <Text style={styles.price}>
            ${(item.price * quantity).toFixed(2)}
          </Text>
        </View>

        {/* Actions Row */}
        <View style={styles.actionsRow}>
          <View style={styles.quantityControl}>
            <TouchableOpacity
              style={styles.qtyButton}
              onPress={decrementQuantity}
              accessibilityLabel={quantity === 1 ? "Remove item" : "Decrease quantity"}
              accessibilityRole="button"
            >
              <Ionicons
                name={quantity === 1 ? 'trash-outline' : 'remove'}
                size={16}
                color={quantity === 1 ? '#EF4444' : '#C8973A'}
              />
            </TouchableOpacity>

            <Text style={styles.quantity}>{quantity}</Text>

            <TouchableOpacity
              style={styles.qtyButton}
              onPress={incrementQuantity}
              accessibilityLabel="Increase quantity"
              accessibilityRole="button"
            >
              <Ionicons name="add" size={16} color="#C8973A" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleRemove}
            accessibilityLabel="Delete item"
            accessibilityRole="button"
          >
            <Ionicons name="trash" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

export const CartItemCard = memo(CartItemCardComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
    alignItems: 'center',
  },
  image: {
    width: 75,
    height: 75,
    borderRadius: 12,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 14,
  },
  info: {
    marginBottom: 10,
  },
  name: {
    color: '#FAFAFA',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  category: {
    color: '#71717A',
    fontSize: 13,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  price: {
    color: '#C8973A',
    fontSize: 17,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27272A',
    borderRadius: 10,
    paddingHorizontal: 6,
  },
  qtyButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 12,
    minWidth: 36,
    textAlign: 'center',
  },
  deleteButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 10,
    marginLeft: 12,
  },
});