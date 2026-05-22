import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OrderStatus } from '../../store/ordersStore';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  confirmed: {
    label: 'Confirmed',
    color: '#3B82F6',
    bgColor: '#1E3A5F',
  },
  preparing: {
    label: 'Preparing',
    color: '#F97316',
    bgColor: '#5C2D0E',
  },
  out_for_delivery: {
    label: 'On the way',
    color: '#A855F7',
    bgColor: '#4A1F6B',
  },
  delivered: {
    label: 'Delivered',
    color: '#22C55E',
    bgColor: '#1A4A1F',
  },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bgColor }]}>
      <Text style={[styles.text, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});