import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
}: ButtonProps) {
  const handlePress = async () => {
    if (loading || disabled) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const buttonStyle = getButtonStyle(variant, disabled || loading);
  const textStyle = getTextStyle(variant, disabled || loading);

  return (
    <TouchableOpacity
      style={[styles.button, buttonStyle, style]}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#0F0F1A' : '#C8973A'} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={[styles.text, textStyle]}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const getButtonStyle = (variant: ButtonVariant, disabled: boolean): ViewStyle => {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: disabled ? '#6B5E2F' : '#C8973A',
        borderWidth: 0,
      };
    case 'secondary':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: disabled ? '#6B5E2F' : '#C8973A',
      };
    case 'ghost':
      return {
        backgroundColor: 'transparent',
        borderWidth: 0,
      };
  }
};

const getTextStyle = (variant: ButtonVariant, disabled: boolean): TextStyle => {
  switch (variant) {
    case 'primary':
      return {
        color: disabled ? '#9E9E9E' : '#0F0F1A',
      };
    case 'secondary':
    case 'ghost':
      return {
        color: disabled ? '#6B6B6B' : '#C8973A',
      };
  }
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});