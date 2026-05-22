import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: '#27272A',
          opacity,
        },
        style,
      ]}
    />
  );
}

// Skeleton for menu item card
export function MenuItemSkeleton() {
  return (
    <View style={styles.menuItem}>
      <Skeleton width={80} height={80} borderRadius={12} />
      <View style={styles.menuItemContent}>
        <Skeleton width="70%" height={16} style={{ marginBottom: 8 }} />
        <Skeleton width="90%" height={12} style={{ marginBottom: 8 }} />
        <View style={styles.menuItemFooter}>
          <Skeleton width={60} height={16} />
          <Skeleton width={80} height={32} borderRadius={20} />
        </View>
      </View>
    </View>
  );
}

// Skeleton for order card
export function OrderCardSkeleton() {
  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Skeleton width={100} height={16} />
        <Skeleton width={70} height={22} borderRadius={12} />
      </View>
      <Skeleton width="80%" height={12} style={{ marginBottom: 12 }} />
      <View style={styles.orderFooter}>
        <Skeleton width={120} height={12} />
        <Skeleton width={60} height={18} />
      </View>
    </View>
  );
}

// Skeleton for cart item
export function CartItemSkeleton() {
  return (
    <View style={styles.cartItem}>
      <Skeleton width={64} height={64} borderRadius={12} />
      <View style={styles.cartItemContent}>
        <Skeleton width="60%" height={16} style={{ marginBottom: 8 }} />
        <Skeleton width="40%" height={12} style={{ marginBottom: 8 }} />
        <Skeleton width={80} height={16} />
      </View>
      <View style={styles.cartItemActions}>
        <Skeleton width={80} height={32} borderRadius={8} />
      </View>
    </View>
  );
}

// Full screen loading
export function LoadingScreen() {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.loadingContainer}>
      <Animated.Text style={[styles.loadingText, { opacity }]}>
        Loading...
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: 'row',
    backgroundColor: '#18181B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  menuItemContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  menuItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  orderCard: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#27272A',
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#18181B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
    alignItems: 'center',
  },
  cartItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  cartItemActions: {
    alignItems: 'flex-end',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#09090B',
  },
  loadingText: {
    color: '#71717A',
    fontSize: 16,
  },
});