import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAdminStore } from '../../store/adminStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  bgColor: string;
  onPress?: () => void;
}

function StatCard({ title, value, icon, color, bgColor, onPress }: StatCardProps) {
  return (
    <TouchableOpacity
      style={[styles.statCard, { backgroundColor: bgColor }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );
}

interface QuickActionProps {
  title: string;
  icon: string;
  color: string;
  onPress: () => void;
}

function QuickAction({ title, icon, color, onPress }: QuickActionProps) {
  return (
    <TouchableOpacity style={[styles.quickAction, { backgroundColor: '#18181B' }]} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <Text style={styles.quickActionTitle}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const { menuItems, users, orders, loadOrders, loadMenuItems } = useAdminStore();
  const { theme } = useTheme();
  const colors = getThemeColors(theme);

  useEffect(() => {
    loadOrders();
    loadMenuItems();
  }, []);

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const activeOrders = orders.filter(o => o.status !== 'delivered').length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
        </View>
        <TouchableOpacity
          style={[styles.profileBtn, { backgroundColor: colors.surface }]}
          onPress={() => router.push('/(admin)/profile')}
        >
          <Ionicons name="person-circle" size={40} color="#C8973A" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Users"
            value={users.length}
            icon="people"
            color="#8B5CF6"
            bgColor={colors.surface}
            onPress={() => router.push('/(admin)/users')}
          />
          <StatCard
            title="Menu Items"
            value={menuItems.length}
            icon="restaurant"
            color="#06B6D4"
            bgColor={colors.surface}
            onPress={() => router.push('/(admin)/menu')}
          />
          <StatCard
            title="Active Orders"
            value={activeOrders}
            icon="fast-food"
            color="#F59E0B"
            bgColor={colors.surface}
            onPress={() => router.push('/(admin)/orders')}
          />
          <StatCard
            title="Total Revenue"
            value={`$${totalRevenue.toFixed(0)}`}
            icon="cash"
            color="#22C55E"
            bgColor={colors.surface}
          />
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickAction
            title="Manage Menu"
            icon="create"
            color="#C8973A"
            onPress={() => router.push('/(admin)/menu')}
          />
          <QuickAction
            title="View Orders"
            icon="receipt"
            color="#3B82F6"
            onPress={() => router.push('/(admin)/orders')}
          />
          <QuickAction
            title="Users"
            icon="people"
            color="#8B5CF6"
            onPress={() => router.push('/(admin)/users')}
          />
          <QuickAction
            title="Settings"
            icon="settings"
            color="#71717A"
            onPress={() => router.push('/(admin)/profile')}
          />
        </View>

        {/* Recent Orders */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity onPress={() => router.push('/(admin)/orders')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {orders.slice(0, 3).map((order) => (
            <View key={order.id} style={[styles.orderCard, { backgroundColor: colors.surface }]}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>{order.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                  <Text style={styles.statusText}>{formatStatus(order.status)}</Text>
                </View>
              </View>
              <Text style={styles.orderCustomer}>{order.customerName}</Text>
              <View style={styles.orderFooter}>
                <Text style={styles.orderItems}>
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                </Text>
                <Text style={styles.orderTotal}>${order.total.toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'confirmed': return '#3B82F6';
    case 'preparing': return '#F59E0B';
    case 'out_for_delivery': return '#8B5CF6';
    case 'delivered': return '#22C55E';
    default: return '#71717A';
  }
}

function formatStatus(status: string): string {
  switch (status) {
    case 'confirmed': return 'Confirmed';
    case 'preparing': return 'Preparing';
    case 'out_for_delivery': return 'On Way';
    case 'delivered': return 'Delivered';
    default: return status;
  }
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
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    color: '#71717A',
    fontSize: 13,
    marginBottom: 2,
  },
  headerTitle: {
    color: '#FAFAFA',
    fontSize: 22,
    fontWeight: '700',
  },
  profileBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    color: '#FAFAFA',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  statTitle: {
    color: '#71717A',
    fontSize: 13,
  },
  sectionTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 14,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  quickAction: {
    width: '47%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '600',
  },
  recentSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  viewAllText: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '500',
  },
  orderCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    color: '#71717A',
    fontSize: 12,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  orderCustomer: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderItems: {
    color: '#71717A',
    fontSize: 13,
  },
  orderTotal: {
    color: '#C8973A',
    fontSize: 16,
    fontWeight: '700',
  },
});