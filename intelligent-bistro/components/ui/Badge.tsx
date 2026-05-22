import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BadgeProps {
  count: number;
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

export function Badge({ count, size = 'medium', color = '#C8973A' }: BadgeProps) {
  if (count <= 0) return null;

  const dimensions = getDimensions(size);

  return (
    <View style={[styles.badge, { backgroundColor: color }, dimensions]}>
      <Text style={[styles.text, getTextStyle(size)]}>
        {count > 99 ? '99+' : count}
      </Text>
    </View>
  );
}

const getDimensions = (size: string) => {
  switch (size) {
    case 'small':
      return { width: 16, height: 16, borderRadius: 8 };
    case 'large':
      return { width: 24, height: 24, borderRadius: 12 };
    default:
      return { width: 20, height: 20, borderRadius: 10 };
  }
};

const getTextStyle = (size: string) => {
  switch (size) {
    case 'small':
      return { fontSize: 10 };
    case 'large':
      return { fontSize: 14 };
    default:
      return { fontSize: 12 };
  }
};

const styles = StyleSheet.create({
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#0F0F14',
    fontWeight: '700',
  },
});