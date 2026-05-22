import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface CategoryPillProps {
  name: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

export function CategoryPill({ name, icon, isActive, onPress }: CategoryPillProps) {
  if (isActive) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <LinearGradient
          colors={['#C8973A', '#E6C15A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.pill}
        >
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.textActive}>{name}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Animated.View style={styles.pillInactive}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.textInactive}>{name}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
  },
  pillInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252535',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
  },
  icon: {
    fontSize: 14,
    marginRight: 6,
  },
  textActive: {
    color: '#0F0F14',
    fontSize: 13,
    fontWeight: '600',
  },
  textInactive: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '500',
  },
});