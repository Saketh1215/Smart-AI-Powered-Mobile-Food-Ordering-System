import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export function EmptyCart() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.emoji}>🛒</Text>
      </View>

      <Text style={styles.title}>Your cart is empty</Text>

      <Text style={styles.subtitle}>
        Looks like you haven't added anything yet
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/(app)/menu')}
        activeOpacity={0.8}
      >
        <Ionicons name="restaurant-outline" size={20} color="#09090B" />
        <Text style={styles.buttonText}>Browse Menu</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#18181B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 56,
  },
  title: {
    color: '#FAFAFA',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#71717A',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C8973A',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: '#09090B',
    fontSize: 16,
    fontWeight: '700',
  },
});