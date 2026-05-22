import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MenuItem, menuItems as initialMenuItems } from '../data/menuData';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  items: {
    item: MenuItem;
    quantity: number;
  }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered';
  placedAt: string;
  deliveryAddress: string;
  paymentMethod: string;
  estimatedDelivery: string;
  customerName: string;
  customerEmail: string;
}

interface AdminState {
  menuItems: MenuItem[];
  users: AdminUser[];
  orders: AdminOrder[];
  isLoading: boolean;

  // Menu actions
  loadMenuItems: () => Promise<void>;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;

  // User actions
  loadUsers: () => Promise<void>;

  // Order actions
  loadOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: AdminOrder['status']) => Promise<void>;
}

const MENU_STORAGE_KEY = 'admin_menu_items';
const USERS_STORAGE_KEY = 'admin_users';
const ORDERS_STORAGE_KEY = 'admin_orders';

// Mock users for demo
const mockUsers: AdminUser[] = [
  { id: '1', name: 'John Smith', email: 'john@example.com', phone: '9876543210', role: 'user', createdAt: '2024-01-15T10:00:00Z' },
  { id: '2', name: 'Sarah Johnson', email: 'sarah@example.com', phone: '9876543211', role: 'user', createdAt: '2024-02-20T14:30:00Z' },
  { id: '3', name: 'Mike Wilson', email: 'mike@example.com', role: 'user', createdAt: '2024-03-05T09:15:00Z' },
  { id: '4', name: 'Emily Davis', email: 'emily@example.com', phone: '9876543213', role: 'user', createdAt: '2024-03-18T16:45:00Z' },
  { id: '5', name: 'David Brown', email: 'david@example.com', role: 'user', createdAt: '2024-04-02T11:20:00Z' },
];

// Mock orders for demo
const mockOrders: AdminOrder[] = [
  {
    id: 'ORD-001',
    items: [
      { item: initialMenuItems[0], quantity: 2 },
      { item: initialMenuItems[10], quantity: 1 },
    ],
    subtotal: 21.47,
    discount: 2.00,
    deliveryFee: 2.99,
    tax: 1.72,
    total: 24.18,
    status: 'preparing',
    placedAt: '2024-05-22T12:30:00Z',
    deliveryAddress: '123 Main St, City',
    paymentMethod: 'UPI',
    estimatedDelivery: '30-40 mins',
    customerName: 'John Smith',
    customerEmail: 'john@example.com',
  },
  {
    id: 'ORD-002',
    items: [
      { item: initialMenuItems[6], quantity: 1 },
    ],
    subtotal: 14.49,
    discount: 0,
    deliveryFee: 2.99,
    tax: 1.16,
    total: 18.64,
    status: 'confirmed',
    placedAt: '2024-05-22T11:15:00Z',
    deliveryAddress: '456 Oak Ave, City',
    paymentMethod: 'Card',
    estimatedDelivery: '25-35 mins',
    customerName: 'Sarah Johnson',
    customerEmail: 'sarah@example.com',
  },
  {
    id: 'ORD-003',
    items: [
      { item: initialMenuItems[3], quantity: 1 },
      { item: initialMenuItems[12], quantity: 2 },
    ],
    subtotal: 17.47,
    discount: 5.00,
    deliveryFee: 2.99,
    tax: 1.40,
    total: 16.86,
    status: 'delivered',
    placedAt: '2024-05-21T19:00:00Z',
    deliveryAddress: '789 Pine Rd, City',
    paymentMethod: 'Cash',
    estimatedDelivery: 'Delivered',
    customerName: 'Mike Wilson',
    customerEmail: 'mike@example.com',
  },
];

export const useAdminStore = create<AdminState>((set, get) => ({
  menuItems: initialMenuItems,
  users: mockUsers,
  orders: mockOrders,
  isLoading: false,

  loadMenuItems: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(MENU_STORAGE_KEY);
      if (stored) {
        set({ menuItems: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load menu items:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addMenuItem: async (item) => {
    set({ isLoading: true });
    try {
      const newItem: MenuItem = {
        ...item,
        id: `item-${Date.now()}`,
      };
      const updatedItems = [...get().menuItems, newItem];
      set({ menuItems: updatedItems });
      await AsyncStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updatedItems));
    } catch (error) {
      console.error('Failed to add menu item:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  updateMenuItem: async (id, updates) => {
    set({ isLoading: true });
    try {
      const updatedItems = get().menuItems.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      );
      set({ menuItems: updatedItems });
      await AsyncStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updatedItems));
    } catch (error) {
      console.error('Failed to update menu item:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  deleteMenuItem: async (id) => {
    set({ isLoading: true });
    try {
      const updatedItems = get().menuItems.filter((item) => item.id !== id);
      set({ menuItems: updatedItems });
      await AsyncStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updatedItems));
    } catch (error) {
      console.error('Failed to delete menu item:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  loadUsers: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        set({ users: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  loadOrders: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(ORDERS_STORAGE_KEY);
      if (stored) {
        set({ orders: JSON.parse(stored) });
      } else {
        set({ orders: mockOrders });
        await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(mockOrders));
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  updateOrderStatus: async (orderId, status) => {
    set({ isLoading: true });
    try {
      const updatedOrders = get().orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      set({ orders: updatedOrders });
      await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error('Failed to update order status:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));