import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ProfileHeaderProps {
  name: string;
  email: string;
  avatar?: string;
  onAvatarPress: () => void;
}

export function ProfileHeader({ name, email, avatar, onAvatarPress }: ProfileHeaderProps) {
  const getInitials = (n: string) => {
    return n
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.avatarContainer} onPress={onAvatarPress}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{getInitials(name || 'U')}</Text>
            </View>
          )}
          <View style={styles.cameraButton}>
            <Ionicons name="camera" size={12} color="#09090B" />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.name}>{name || 'Guest User'}</Text>
      <Text style={styles.email}>{email || 'No email'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  header: {
    marginBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#C8973A',
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#18181B',
    borderWidth: 3,
    borderColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#C8973A',
    fontSize: 32,
    fontWeight: '700',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#09090B',
  },
  name: {
    color: '#FAFAFA',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  email: {
    color: '#71717A',
    fontSize: 13,
  },
});