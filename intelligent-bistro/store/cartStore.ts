import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MenuItem } from '../data/menuData';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CART_STORAGE_KEY = 'bistro_cart';

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item: MenuItem) => {
    const { items } = get();
    const existingIndex = items.findIndex(cartItem => cartItem.item.id === item.id);

    let updatedItems: CartItem[];
    if (existingIndex >= 0) {
      updatedItems = [...items];
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + 1,
      };
    } else {
      updatedItems = [...items, { item, quantity: 1 }];
    }

    set({ items: updatedItems });

    // Persist to AsyncStorage
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems)).catch(err => {
      console.log('Failed to save cart:', err);
    });
  },

  removeItem: (itemId: string) => {
    const { items } = get();
    const updatedItems = items.filter(cartItem => cartItem.item.id !== itemId);
    set({ items: updatedItems });

    // Persist to AsyncStorage
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems)).catch(err => {
      console.log('Failed to save cart:', err);
    });
  },

  updateQuantity: (itemId: string, quantity: number) => {
    const { items } = get();

    let updatedItems: CartItem[];
    if (quantity <= 0) {
      updatedItems = items.filter(cartItem => cartItem.item.id !== itemId);
    } else {
      updatedItems = items.map(cartItem =>
        cartItem.item.id === itemId
          ? { ...cartItem, quantity }
          : cartItem
      );
    }

    set({ items: updatedItems });

    // Persist to AsyncStorage
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems)).catch(err => {
      console.log('Failed to save cart:', err);
    });
  },

  clearCart: () => {
    set({ items: [] });

    // Clear from AsyncStorage
    AsyncStorage.removeItem(CART_STORAGE_KEY).catch(err => {
      console.log('Failed to clear cart:', err);
    });
  },

  getTotalItems: () => {
    const { items } = get();
    return items.reduce((total, cartItem) => total + cartItem.quantity, 0);
  },

  getTotalPrice: () => {
    const { items } = get();
    return items.reduce(
      (total, cartItem) => total + cartItem.item.price * cartItem.quantity,
      0
    );
  },
}));

// Rehydrate cart on app start
export const rehydrateCart = async () => {
  try {
    const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      const items = JSON.parse(savedCart);
      useCartStore.setState({ items });
    }
  } catch (err) {
    console.log('Failed to rehydrate cart:', err);
  }
};