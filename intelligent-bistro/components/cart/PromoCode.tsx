import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { validatePromoCode } from '../../store/ordersStore';

interface PromoCodeProps {
  subtotal: number;
  onApplyPromo: (discount: number, code: string) => void;
}

export function PromoCode({ subtotal, onApplyPromo }: PromoCodeProps) {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleApply = () => {
    if (!code.trim()) {
      setMessage('Please enter a promo code');
      setIsSuccess(false);
      return;
    }

    const result = validatePromoCode(code, subtotal);
    setMessage(result.message);
    setIsSuccess(result.valid);

    if (result.valid) {
      onApplyPromo(result.discount, code.toUpperCase());
    }
  };

  const handleClear = () => {
    setCode('');
    setMessage('');
    setIsSuccess(false);
    onApplyPromo(0, '');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => {}}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="pricetag-outline" size={20} color="#C8973A" />
          <Text style={styles.headerText}>Have a promo code?</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={code}
          onChangeText={setCode}
          placeholder="Enter code"
          placeholderTextColor="#52525B"
          autoCapitalize="characters"
          autoCorrect={false}
        />

        {code.length > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Ionicons name="close-circle" size={20} color="#71717A" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.applyBtn, !code.trim() && styles.applyBtnDisabled]}
          onPress={handleApply}
          disabled={!code.trim()}
        >
          <Text style={styles.applyBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {message ? (
        <Text style={[styles.message, isSuccess && styles.successMessage]}>
          {message}
        </Text>
      ) : null}

      <View style={styles.hints}>
        <Text style={styles.hintText}>Try: BISTRO10 (10% off) or WELCOME20 (20% off)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerText: {
    color: '#A1A1AA',
    fontSize: 14,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#27272A',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#3F3F46',
  },
  clearBtn: {
    padding: 4,
  },
  applyBtn: {
    backgroundColor: '#C8973A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  applyBtnDisabled: {
    backgroundColor: '#52525B',
  },
  applyBtnText: {
    color: '#09090B',
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    marginTop: 10,
    fontSize: 13,
    color: '#EF4444',
  },
  successMessage: {
    color: '#22C55E',
  },
  hints: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#27272A',
  },
  hintText: {
    color: '#52525B',
    fontSize: 11,
    textAlign: 'center',
  },
});