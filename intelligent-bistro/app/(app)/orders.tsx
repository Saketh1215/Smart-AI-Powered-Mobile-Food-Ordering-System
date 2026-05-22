import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useOrdersStore, Order, OrderStatus } from '../../store/ordersStore';
import { OrderCard } from '../../components/orders/OrderCard';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';

const STATUS_STEPS: { status: OrderStatus; icon: string; label: string }[] = [
  { status: 'confirmed', icon: 'checkmark-circle', label: 'Confirmed' },
  { status: 'preparing', icon: 'restaurant', label: 'Preparing' },
  { status: 'out_for_delivery', icon: 'bicycle', label: 'On the way' },
  { status: 'delivered', icon: 'home', label: 'Delivered' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const { orders, loadOrders, isLoading } = useOrdersStore();

  useEffect(() => {
    loadOrders();
  }, []);

  // Find active orders (not delivered yet)
  const activeOrders = orders.filter(
    (o) => o.status !== 'delivered'
  );
  const completedOrders = orders.filter(
    (o) => o.status === 'delivered'
  );

  const getCurrentStepIndex = (order: Order) => {
    return STATUS_STEPS.findIndex((s) => s.status === order.status);
  };

  const renderTrackingProgress = (order: Order) => {
    const currentIndex = getCurrentStepIndex(order);

    return (
      <View style={styles.trackingContainer}>
        {STATUS_STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isPending = index > currentIndex;

          return (
            <React.Fragment key={step.status}>
              <View style={styles.stepContainer}>
                <View
                  style={[
                    styles.stepCircle,
                    isCompleted && styles.stepCompleted,
                    isCurrent && styles.stepCurrent,
                    isPending && styles.stepPending,
                  ]}
                >
                  <Ionicons
                    name={
                      isCompleted
                        ? 'checkmark'
                        : isCurrent
                        ? step.icon
                        : step.icon
                    }
                    size={16}
                    color={
                      isCompleted || isCurrent ? '#FAFAFA' : '#52525B'
                    }
                  />
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                    isPending && styles.stepLabelPending,
                  ]}
                >
                  {step.label}
                </Text>
              </View>
              {index < STATUS_STEPS.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    isCompleted && styles.connectorCompleted,
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Orders</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={styles.iconContainer}>
            <Ionicons name="receipt-outline" size={48} color="#52525B" />
          </View>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Your order history will appear here
          </Text>
          <TouchableOpacity
            style={styles.orderNowBtn}
            onPress={() => router.push('/(app)/menu')}
          >
            <Text style={styles.orderNowText}>Order Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.orderCount}>{orders.length} orders</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Orders Section */}
        {activeOrders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Orders</Text>

            {activeOrders.map((order) => (
              <View key={order.id} style={styles.activeOrderCard}>
                <View style={styles.activeOrderHeader}>
                  <Text style={styles.activeOrderTitle}>
                    Your order is on its way! 🛵
                  </Text>
                  <OrderStatusBadge status={order.status} />
                </View>

                <Text style={styles.activeOrderId}>{order.id}</Text>

                {renderTrackingProgress(order)}

                <TouchableOpacity
                  style={styles.trackBtn}
                  onPress={() => {
                    Alert.alert(
                      'Track Order',
                      'Live tracking will be available soon!',
                      [{ text: 'OK' }]
                    );
                  }}
                >
                  <Ionicons name="location" size={18} color="#C8973A" />
                  <Text style={styles.trackBtnText}>Track Order</Text>
                </TouchableOpacity>

                <View style={styles.activeOrderFooter}>
                  <Text style={styles.activeOrderTime}>
                    Estimated: {order.estimatedDelivery}
                  </Text>
                  <Text style={styles.activeOrderTotal}>
                    ${order.total.toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Order History Section */}
        {completedOrders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order History</Text>

            {completedOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </View>
        )}
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    color: '#FAFAFA',
    fontSize: 24,
    fontWeight: '700',
  },
  orderCount: {
    color: '#71717A',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#71717A',
    fontSize: 15,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#18181B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#71717A',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  orderNowBtn: {
    backgroundColor: '#C8973A',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  orderNowText: {
    color: '#09090B',
    fontSize: 15,
    fontWeight: '600',
  },
  // Active order card styles
  activeOrderCard: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C8973A',
  },
  activeOrderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeOrderTitle: {
    color: '#FAFAFA',
    fontSize: 16,
    fontWeight: '700',
  },
  activeOrderId: {
    color: '#71717A',
    fontSize: 12,
    marginBottom: 16,
  },
  trackingContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stepContainer: {
    alignItems: 'center',
    width: 60,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#27272A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepCompleted: {
    backgroundColor: '#22C55E',
  },
  stepCurrent: {
    backgroundColor: '#C8973A',
  },
  stepPending: {
    backgroundColor: '#27272A',
  },
  stepLabel: {
    color: '#71717A',
    fontSize: 10,
    textAlign: 'center',
  },
  stepLabelCurrent: {
    color: '#C8973A',
    fontWeight: '600',
  },
  stepLabelPending: {
    color: '#52525B',
  },
  connector: {
    flex: 1,
    height: 2,
    backgroundColor: '#27272A',
    marginTop: 15,
    marginHorizontal: 4,
  },
  connectorCompleted: {
    backgroundColor: '#22C55E',
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#27272A',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  trackBtnText: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '600',
  },
  activeOrderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#27272A',
  },
  activeOrderTime: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  activeOrderTotal: {
    color: '#C8973A',
    fontSize: 18,
    fontWeight: '700',
  },
});