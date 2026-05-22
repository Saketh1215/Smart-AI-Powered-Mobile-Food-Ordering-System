import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CartSummaryProps {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
}

const FREE_DELIVERY_THRESHOLD = 500;

export function CartSummary({ subtotal, discount, deliveryFee, tax, total }: CartSummaryProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Summary</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Subtotal</Text>
        <Text style={styles.value}>${subtotal.toFixed(2)}</Text>
      </View>

      {discount > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>Discount (Promo)</Text>
          <Text style={[styles.value, styles.discountValue]}>
            -${discount.toFixed(2)}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Delivery Fee</Text>
        <Text style={[styles.value, deliveryFee === 0 && styles.freeValue]}>
          {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Taxes (5%)</Text>
        <Text style={styles.value}>${tax.toFixed(2)}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
      </View>

      {subtotal < FREE_DELIVERY_THRESHOLD && (
        <View style={styles.pillContainer}>
          <Text style={styles.pillText}>
            Add ${(FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2)} more for free delivery
          </Text>
        </View>
      )}

      {subtotal >= FREE_DELIVERY_THRESHOLD && (
        <View style={[styles.pillContainer, styles.freePillContainer]}>
          <Text style={styles.freePillText}>Free delivery applied!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 18,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  title: {
    color: '#FAFAFA',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    color: '#A1A1AA',
    fontSize: 14,
  },
  value: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '600',
  },
  discountValue: {
    color: '#22C55E',
  },
  freeValue: {
    color: '#22C55E',
  },
  divider: {
    height: 1,
    backgroundColor: '#27272A',
    marginVertical: 14,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '700',
  },
  totalValue: {
    color: '#C8973A',
    fontSize: 24,
    fontWeight: '700',
  },
  pillContainer: {
    backgroundColor: '#27272A',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 16,
    alignItems: 'center',
  },
  pillText: {
    color: '#A1A1AA',
    fontSize: 13,
    textAlign: 'center',
  },
  freePillContainer: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  freePillText: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});