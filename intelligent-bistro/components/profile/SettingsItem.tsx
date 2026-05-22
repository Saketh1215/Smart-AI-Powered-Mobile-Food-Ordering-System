import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SettingsItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  showChevron?: boolean;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  danger?: boolean;
  iconColor?: string;
  value?: string;
}

export function SettingsItem({
  icon,
  label,
  onPress,
  showChevron = true,
  isToggle = false,
  toggleValue = false,
  onToggle,
  danger = false,
  iconColor = '#C8973A',
  value,
}: SettingsItemProps) {
  const handleToggle = () => {
    if (onToggle) {
      onToggle(!toggleValue);
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={isToggle ? handleToggle : onPress}
      activeOpacity={isToggle ? 0.7 : 0.8}
      disabled={isToggle && !onToggle}
    >
      <View style={styles.left}>
        <View style={[styles.iconContainer, danger && styles.dangerIconBg]}>
          <Ionicons name={icon as any} size={20} color={danger ? '#EF4444' : iconColor} />
        </View>
        <Text style={[styles.label, danger && styles.dangerText]}>{label}</Text>
      </View>

      <View style={styles.right}>
        {isToggle ? (
          <View style={[styles.toggle, toggleValue && styles.toggleActive]}>
            <View style={[styles.toggleThumb, toggleValue && styles.toggleThumbActive]} />
          </View>
        ) : value ? (
          <View style={styles.valueContainer}>
            <Text style={styles.valueText}>{value}</Text>
            <Ionicons name="chevron-forward" size={16} color="#52525B" />
          </View>
        ) : showChevron ? (
          <Ionicons name="chevron-forward" size={18} color="#52525B" />
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(200, 151, 58, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dangerIconBg: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  label: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '500',
  },
  dangerText: {
    color: '#EF4444',
  },
  right: {
    marginLeft: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  valueText: {
    color: '#71717A',
    fontSize: 13,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3F3F46',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: '#C8973A',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
});