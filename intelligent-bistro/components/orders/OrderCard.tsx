import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Order } from '../../store/ordersStore';
import { OrderStatusBadge } from './OrderStatusBadge';
import { useCartStore } from '../../store/cartStore';

interface OrderCardProps {
  order: Order;
}

function OrderCardComponent({ order }: OrderCardProps) {
  const addItem = useCartStore(state => state.addItem);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getItemsSummary = useCallback(() => {
    const names = order.items.map(i => i.item.name);
    if (names.length <= 2) {
      return names.join(', ');
    }
    return `${names.slice(0, 2).join(', ')} +${names.length - 2} more`;
  }, [order.items]);

  const handleReorder = useCallback(() => {
    order.items.forEach(cartItem => {
      for (let i = 0; i < cartItem.quantity; i++) {
        addItem(cartItem.item);
      }
    });
  }, [order.items, addItem]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.orderId}>{order.id}</Text>
        <OrderStatusBadge status={order.status} />
      </View>

      <Text style={styles.items} numberOfLines={1}>
        {getItemsSummary()}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.date}>{formatDate(order.placedAt)}</Text>
        <Text style={styles.total}>${order.total.toFixed(2)}</Text>
      </View>

      <TouchableOpacity
        style={styles.reorderBtn}
        onPress={handleReorder}
        activeOpacity={0.7}
        accessibilityLabel="Reorder items"
        accessibilityRole="button"
      >
        <Ionicons name="refresh" size={16} color="#C8973A" />
        <Text style={styles.reorderText}>Reorder</Text>
      </TouchableOpacity>
    </View>
  );
}

export const OrderCard = memo(OrderCardComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderId: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '700',
  },
  items: {
    color: '#A1A1AA',
    fontSize: 13,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#27272A',
    marginBottom: 12,
  },
  date: {
    color: '#71717A',
    fontSize: 12,
  },
  total: {
    color: '#C8973A',
    fontSize: 16,
    fontWeight: '700',
  },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#27272A',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    minHeight: 48,
  },
  reorderText: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '600',
  },
});