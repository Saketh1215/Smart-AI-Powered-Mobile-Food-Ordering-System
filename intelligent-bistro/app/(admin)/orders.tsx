import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAdminStore, AdminOrder } from '../../store/adminStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';

const STATUS_STEPS = [
  { key: 'confirmed', label: 'Confirmed', icon: 'checkmark-circle' },
  { key: 'preparing', label: 'Preparing', icon: 'restaurant' },
  { key: 'out_for_delivery', label: 'On Way', icon: 'bicycle' },
  { key: 'delivered', label: 'Delivered', icon: 'home' },
] as const;

type OrderStatus = typeof STATUS_STEPS[number]['key'];

export default function AdminOrders() {
  const router = useRouter();
  const { orders, loadOrders, updateOrderStatus } = useAdminStore();
  const { theme } = useTheme();
  const colors = getThemeColors(theme);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#3B82F6';
      case 'preparing': return '#F59E0B';
      case 'out_for_delivery': return '#8B5CF6';
      case 'delivered': return '#22C55E';
      default: return '#71717A';
    }
  };

  const getStatusIndex = (status: string) => {
    return STATUS_STEPS.findIndex(s => s.key === status);
  };

  const getNextStatus = (currentStatus: string): OrderStatus | null => {
    const currentIndex = getStatusIndex(currentStatus);
    if (currentIndex < STATUS_STEPS.length - 1) {
      return STATUS_STEPS[currentIndex + 1].key;
    }
    return null;
  };

  const handleUpdateStatus = async (order: AdminOrder) => {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;

    Alert.alert(
      'Update Order Status',
      `Move order ${order.id} to "${STATUS_STEPS.find(s => s.key === nextStatus)?.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Update', onPress: () => updateOrderStatus(order.id, nextStatus) },
      ]
    );
  };

  const openOrderDetails = (order: AdminOrder) => {
    setSelectedOrder(order);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrderCard = ({ item }: { item: AdminOrder }) => (
    <TouchableOpacity
      style={[styles.orderCard, { backgroundColor: colors.surface }]}
      onPress={() => openOrderDetails(item)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>{item.id}</Text>
          <Text style={styles.orderDate}>{formatDate(item.placedAt)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{STATUS_STEPS.find(s => s.key === item.status)?.label}</Text>
        </View>
      </View>

      <View style={styles.customerInfo}>
        <Ionicons name="person-outline" size={16} color="#71717A" />
        <Text style={styles.customerName}>{item.customerName}</Text>
      </View>

      <View style={styles.itemsPreview}>
        <Text style={styles.itemsText}>
          {item.items.length} item{item.items.length > 1 ? 's' : ''} • {item.items.reduce((sum, i) => sum + i.quantity, 0)} qty
        </Text>
        <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((getStatusIndex(item.status) + 1) / STATUS_STEPS.length) * 100}%`,
                backgroundColor: getStatusColor(item.status),
              },
            ]}
          />
        </View>
        <View style={styles.progressSteps}>
          {STATUS_STEPS.map((step, index) => (
            <View
              key={step.key}
              style={[
                styles.progressDot,
                index <= getStatusIndex(item.status) && {
                  backgroundColor: getStatusColor(item.status),
                },
              ]}
            />
          ))}
        </View>
      </View>

      {item.status !== 'delivered' && (
        <TouchableOpacity
          style={[styles.updateBtn, { backgroundColor: `${getStatusColor(getNextStatus(item.status) || '')}20` }]}
          onPress={() => handleUpdateStatus(item)}
        >
          <Ionicons name="arrow-forward" size={16} color={getStatusColor(getNextStatus(item.status) || '')} />
          <Text style={[styles.updateBtnText, { color: getStatusColor(getNextStatus(item.status) || '') }]}>
            Mark as {getNextStatus(item.status) ? STATUS_STEPS.find(s => s.key === getNextStatus(item.status))?.label : ''}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FAFAFA" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Orders</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statItem, { backgroundColor: colors.surface }]}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statItem, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statValue, { color: '#F59E0B' }]}>
            {orders.filter(o => o.status === 'preparing').length}
          </Text>
          <Text style={styles.statLabel}>Preparing</Text>
        </View>
        <View style={[styles.statItem, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statValue, { color: '#8B5CF6' }]}>
            {orders.filter(o => o.status === 'out_for_delivery').length}
          </Text>
          <Text style={styles.statLabel}>On Way</Text>
        </View>
        <View style={[styles.statItem, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statValue, { color: '#22C55E' }]}>
            {orders.filter(o => o.status === 'delivered').length}
          </Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        <TouchableOpacity
          style={[styles.filterPill, filterStatus === 'all' && styles.filterPillActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={[styles.filterText, filterStatus === 'all' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        {STATUS_STEPS.map((step) => (
          <TouchableOpacity
            key={step.key}
            style={[styles.filterPill, filterStatus === step.key && styles.filterPillActive]}
            onPress={() => setFilterStatus(step.key)}
          >
            <View style={[styles.filterDot, { backgroundColor: getStatusColor(step.key) }]} />
            <Text style={[styles.filterText, filterStatus === step.key && styles.filterTextActive]}>
              {step.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#3F3F46" />
            <Text style={styles.emptyText}>No orders found</Text>
          </View>
        }
      />

      {/* Order Details Modal */}
      <Modal
        visible={!!selectedOrder}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedOrder(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            {selectedOrder && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Order Details</Text>
                  <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                    <Ionicons name="close" size={24} color="#71717A" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalBody}>
                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Order ID</Text>
                    <Text style={styles.sectionValue}>{selectedOrder.id}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Status</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedOrder.status), alignSelf: 'flex-start' }]}>
                      <Text style={styles.statusText}>
                        {STATUS_STEPS.find(s => s.key === selectedOrder.status)?.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Customer</Text>
                    <Text style={styles.sectionValue}>{selectedOrder.customerName}</Text>
                    <Text style={styles.sectionSubvalue}>{selectedOrder.customerEmail}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Delivery Address</Text>
                    <Text style={styles.sectionValue}>{selectedOrder.deliveryAddress}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Items</Text>
                    {selectedOrder.items.map((item, index) => (
                      <View key={index} style={styles.itemRow}>
                        <Text style={styles.itemName}>{item.quantity}x {item.item.name}</Text>
                        <Text style={styles.itemPrice}>${(item.item.price * item.quantity).toFixed(2)}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={[styles.detailSection, styles.totalSection]}>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Subtotal</Text>
                      <Text style={styles.totalValue}>${selectedOrder.subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Discount</Text>
                      <Text style={[styles.totalValue, { color: '#22C55E' }]}>-${selectedOrder.discount.toFixed(2)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Delivery Fee</Text>
                      <Text style={styles.totalValue}>${selectedOrder.deliveryFee.toFixed(2)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Tax</Text>
                      <Text style={styles.totalValue}>${selectedOrder.tax.toFixed(2)}</Text>
                    </View>
                    <View style={[styles.totalRow, styles.grandTotal]}>
                      <Text style={styles.grandTotalLabel}>Total</Text>
                      <Text style={styles.grandTotalValue}>${selectedOrder.total.toFixed(2)}</Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionLabel}>Payment Method</Text>
                    <Text style={styles.sectionValue}>{selectedOrder.paymentMethod}</Text>
                  </View>
                </ScrollView>

                {selectedOrder.status !== 'delivered' && (
                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.modalUpdateBtn}
                      onPress={() => {
                        handleUpdateStatus(selectedOrder);
                        setSelectedOrder(null);
                      }}
                    >
                      <Text style={styles.modalUpdateBtnText}>
                        Update to {STATUS_STEPS.find(s => s.key === getNextStatus(selectedOrder.status))?.label}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '700',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  statItem: {
    flex: 1,
    padding: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  statValue: {
    color: '#FAFAFA',
    fontSize: 16,
    fontWeight: '700',
  },
  statLabel: {
    color: '#71717A',
    fontSize: 9,
    marginTop: 2,
  },
  filterContainer: {
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: '#27272A',
    gap: 4,
  },
  filterPillActive: {
    backgroundColor: '#C8973A',
    borderColor: '#C8973A',
  },
  filterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  filterText: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#09090B',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  orderCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  orderId: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '700',
  },
  orderDate: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  customerName: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  itemsPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemsText: {
    color: '#71717A',
    fontSize: 12,
  },
  orderTotal: {
    color: '#C8973A',
    fontSize: 15,
    fontWeight: '700',
  },
  progressContainer: {
    marginBottom: 10,
  },
  progressBar: {
    height: 3,
    backgroundColor: '#27272A',
    borderRadius: 2,
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#27272A',
  },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  updateBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: '#71717A',
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  modalTitle: {
    color: '#FAFAFA',
    fontSize: 16,
    fontWeight: '600',
  },
  modalBody: {
    padding: 16,
  },
  detailSection: {
    marginBottom: 12,
  },
  sectionLabel: {
    color: '#71717A',
    fontSize: 11,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  sectionValue: {
    color: '#FAFAFA',
    fontSize: 14,
  },
  sectionSubvalue: {
    color: '#71717A',
    fontSize: 12,
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  itemName: {
    color: '#FAFAFA',
    fontSize: 13,
  },
  itemPrice: {
    color: '#A1A1AA',
    fontSize: 13,
  },
  totalSection: {
    backgroundColor: '#09090B',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalLabel: {
    color: '#A1A1AA',
    fontSize: 13,
  },
  totalValue: {
    color: '#FAFAFA',
    fontSize: 13,
  },
  grandTotal: {
    borderTopWidth: 1,
    borderTopColor: '#27272A',
    paddingTop: 8,
    marginTop: 4,
    marginBottom: 0,
  },
  grandTotalLabel: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '700',
  },
  grandTotalValue: {
    color: '#C8973A',
    fontSize: 16,
    fontWeight: '700',
  },
  modalActions: {
    padding: 16,
    paddingBottom: 30,
  },
  modalUpdateBtn: {
    backgroundColor: '#C8973A',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalUpdateBtnText: {
    color: '#09090B',
    fontSize: 14,
    fontWeight: '600',
  },
});