import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface LogoProps {
  showTagline?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export function Logo({ showTagline = true, size = 'medium' }: LogoProps) {
  const dimensions = getDimensions(size);

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, dimensions.icon]}>
        <Text style={[styles.icon, dimensions.iconText]}>🍽️</Text>
      </View>
      <Text style={[styles.title, dimensions.title]}>Intelligent Bistro</Text>
      {showTagline && (
        <Text style={styles.tagline}>Your AI-powered dining experience</Text>
      )}
    </View>
  );
}

const getDimensions = (size: 'small' | 'medium' | 'large') => {
  switch (size) {
    case 'small':
      return {
        icon: { width: 50, height: 50 },
        iconText: { fontSize: 24 },
        title: { fontSize: 20 },
      };
    case 'large':
      return {
        icon: { width: 100, height: 100 },
        iconText: { fontSize: 48 },
        title: { fontSize: 36 },
      };
    case 'medium':
    default:
      return {
        icon: { width: 80, height: 80 },
        iconText: { fontSize: 36 },
        title: { fontSize: 28 },
      };
  }
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconContainer: {
    borderWidth: 3,
    borderColor: '#C8973A',
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    textAlign: 'center',
  },
  title: {
    color: '#C8973A',
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagline: {
    color: '#9E9E9E',
    fontSize: 14,
    textAlign: 'center',
  },
});