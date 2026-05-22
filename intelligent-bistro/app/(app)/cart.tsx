import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../store/cartStore';
import { useOrdersStore } from '../../store/ordersStore';
import { CartItemCard } from '../../components/cart/CartItemCard';
import { CartSummary } from '../../components/cart/CartSummary';
import { EmptyCart } from '../../components/cart/EmptyCart';
import { PromoCode } from '../../components/cart/PromoCode';

const DELIVERY_FEE = 49;
const TAX_RATE = 0.05;
const FREE_DELIVERY_THRESHOLD = 500;

export default function CartScreen() {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    removeItem,
    getTotalPrice,
    getTotalItems,
    clearCart,
  } = useCartStore();

  const { placeOrder } = useOrdersStore();

  const [showPromo, setShowPromo] = useState(true);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Calculations
  const subtotal = getTotalPrice();
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const afterDiscount = subtotal - promoDiscount;
  const tax = Math.round(afterDiscount * TAX_RATE);
  const total = afterDiscount + deliveryFee + tax;
  const itemCount = getTotalItems();

  // Reset promo state when cart becomes empty
  useEffect(() => {
    if (items.length === 0) {
      setPromoDiscount(0);
      setPromoCode('');
    }
  }, [items.length]);

  const handleApplyPromo = (discount: number, code: string) => {
    setPromoDiscount(discount);
    setPromoCode(code);
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearCart,
        },
      ]
    );
  };

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Address Required', 'Please enter your delivery address');
      return;
    }

    setIsPlacingOrder(true);

    try {
      await placeOrder(items, promoDiscount, address, paymentMethod);
      setShowConfirmModal(false);
      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        clearCart();
        router.push('/(app)/orders');
      }, 2500);
    } catch (error) {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Cart</Text>
        </View>
        <EmptyCart />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="arrow-back" size={24} color="#FAFAFA" />
        </TouchableOpacity>
        <View style={styles.titleRow}>
          <Text style={styles.title}>My Cart</Text>
          <Text style={styles.itemCount}>({itemCount} items)</Text>
        </View>
        <TouchableOpacity onPress={handleClearCart}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cart Items */}
        {items.map((cartItem) => (
          <CartItemCard
            key={cartItem.item.id}
            cartItem={cartItem}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}
          />
        ))}

        {/* Promo Code */}
        <PromoCode subtotal={subtotal} onApplyPromo={handleApplyPromo} />

        {/* Order Summary */}
        <CartSummary
          subtotal={subtotal}
          discount={promoDiscount}
          deliveryFee={deliveryFee}
          tax={tax}
          total={total}
        />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.deliveryTimeContainer}>
          <Ionicons name="time-outline" size={16} color="#A1A1AA" />
          <Text style={styles.deliveryTimeText}>
            Estimated delivery: 25-35 mins
          </Text>
        </View>

        <TouchableOpacity
          style={styles.placeOrderBtn}
          onPress={() => setShowConfirmModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.placeOrderText}>Place Order</Text>
          <View style={styles.placeOrderRight}>
            <Text style={styles.placeOrderTotal}>${total.toFixed(2)}</Text>
            <Ionicons name="arrow-forward" size={18} color="#09090B" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Order Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowConfirmModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>Confirm Your Order</Text>

            {/* Mini Summary */}
            <View style={styles.miniSummary}>
              <Text style={styles.miniSummaryText}>
                {itemCount} items • ${total.toFixed(2)}
              </Text>
            </View>

            {/* Address Input */}
            <Text style={styles.inputLabel}>Delivery Address</Text>
            <TextInput
              style={styles.addressInput}
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your delivery address"
              placeholderTextColor="#52525B"
              multiline
              numberOfLines={2}
            />

            {/* Payment Method */}
            <Text style={styles.inputLabel}>Payment Method</Text>
            <View style={styles.paymentOptions}>
              {['UPI', 'Card', 'Cash on Delivery'].map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentOption,
                    paymentMethod === method && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod(method)}
                >
                  <View style={styles.radio}>
                    {paymentMethod === method && (
                      <View style={styles.radioInner} />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.paymentText,
                      paymentMethod === method && styles.paymentTextActive,
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handlePlaceOrder}
              disabled={isPlacingOrder}
              activeOpacity={0.8}
            >
              {isPlacingOrder ? (
                <Text style={styles.confirmBtnText}>Placing Order...</Text>
              ) : (
                <Text style={styles.confirmBtnText}>Confirm & Place Order</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Success Animation */}
      <Modal
        visible={showSuccess}
        animationType="fade"
        transparent={true}
        onRequestClose={() => {}}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successContent}>
            <View style={styles.checkmark}>
              <Ionicons name="checkmark" size={48} color="#22C55E" />
            </View>
            <Text style={styles.successTitle}>Order Placed!</Text>
            <Text style={styles.successSubtitle}>
              Your order is being prepared
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: '#FAFAFA',
    fontSize: 22,
    fontWeight: '700',
  },
  itemCount: {
    color: '#71717A',
    fontSize: 14,
  },
  clearText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#18181B',
    borderTopWidth: 1,
    borderTopColor: '#27272A',
    padding: 16,
    paddingBottom: 28,
  },
  deliveryTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 6,
  },
  deliveryTimeText: {
    color: '#A1A1AA',
    fontSize: 13,
  },
  placeOrderBtn: {
    flexDirection: 'row',
    backgroundColor: '#C8973A',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  placeOrderText: {
    color: '#09090B',
    fontSize: 16,
    fontWeight: '700',
  },
  placeOrderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  placeOrderTotal: {
    color: '#09090B',
    fontSize: 18,
    fontWeight: '700',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContent: {
    backgroundColor: '#18181B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#3F3F46',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#FAFAFA',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  miniSummary: {
    backgroundColor: '#27272A',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  miniSummaryText: {
    color: '#A1A1AA',
    fontSize: 14,
  },
  inputLabel: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addressInput: {
    backgroundColor: '#27272A',
    borderRadius: 12,
    padding: 14,
    color: '#FAFAFA',
    fontSize: 14,
    minHeight: 70,
    textAlignVertical: 'top',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#3F3F46',
  },
  paymentOptions: {
    gap: 10,
    marginBottom: 24,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27272A',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  paymentOptionActive: {
    borderColor: '#C8973A',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#52525B',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#C8973A',
  },
  paymentText: {
    color: '#A1A1AA',
    fontSize: 14,
  },
  paymentTextActive: {
    color: '#FAFAFA',
  },
  confirmBtn: {
    backgroundColor: '#C8973A',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#09090B',
    fontSize: 16,
    fontWeight: '700',
  },
  // Success modal
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    alignItems: 'center',
  },
  checkmark: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1A4A1F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    color: '#FAFAFA',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  successSubtitle: {
    color: '#A1A1AA',
    fontSize: 15,
  },
});