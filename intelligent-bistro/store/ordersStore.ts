import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem } from './cartStore';

export type OrderStatus = 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered';

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  placedAt: string;
  deliveryAddress: string;
  paymentMethod: string;
  estimatedDelivery: string;
  promoCode?: string;
}

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  loadOrders: () => Promise<void>;
  placeOrder: (
    cartItems: CartItem[],
    promoDiscount: number,
    address: string,
    paymentMethod: string,
    promoCode?: string
  ) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getOrderById: (id: string) => Order | undefined;
  addItemsToCart: (order: Order) => void;
}

const STORAGE_KEY = 'bistro_orders';
const DELIVERY_FEE = 49;
const TAX_RATE = 0.05;
const FREE_DELIVERY_THRESHOLD = 500;

// Promo code interface (synced with admin portal)
interface PromoCodeConfig {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
}

const STORED_PROMO_KEY = 'bistro_promo_codes';

export const useOrdersStore = create<OrdersState>((set, get) => ({
  orders: [],
  isLoading: true,

  loadOrders: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({ orders: parsed, isLoading: false });
      } else {
        const demoOrders = createDemoOrders();
        set({ orders: demoOrders, isLoading: false });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(demoOrders));
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      set({ isLoading: false });
    }
  },

  placeOrder: async (cartItems, promoDiscount, address, paymentMethod, promoCode) => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.item.price * item.quantity,
      0
    );
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const afterDiscount = subtotal - promoDiscount;
    const tax = Math.round(afterDiscount * TAX_RATE);
    const total = afterDiscount + deliveryFee + tax;

    const order: Order = {
      id: 'ORD' + Date.now(),
      items: [...cartItems],
      subtotal,
      discount: promoDiscount,
      deliveryFee,
      tax,
      total,
      status: 'confirmed',
      placedAt: new Date().toISOString(),
      deliveryAddress: address,
      paymentMethod,
      estimatedDelivery: generateEstimatedDelivery(),
      promoCode: promoCode || undefined,
    };

    const updatedOrders = [order, ...get().orders];

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error('Failed to save orders:', error);
    }

    set({ orders: updatedOrders });

    // Simulate status progression
    setTimeout(() => {
      get().updateOrderStatus(order.id, 'preparing');
    }, 3000);

    setTimeout(() => {
      get().updateOrderStatus(order.id, 'out_for_delivery');
    }, 8000);

    setTimeout(() => {
      get().updateOrderStatus(order.id, 'delivered');
    }, 15000);

    return order;
  },

  updateOrderStatus: (orderId, status) => {
    const orders = get().orders.map(order =>
      order.id === orderId ? { ...order, status } : order
    );
    set({ orders });

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders)).catch(err =>
      console.error('Failed to update order status:', err)
    );
  },

  getOrderById: (id) => {
    return get().orders.find(order => order.id === id);
  },

  addItemsToCart: (order) => {
    const { useCartStore } = require('./cartStore');
    const cartStore = useCartStore.getState();
    order.items.forEach(cartItem => {
      cartStore.addItem(cartItem.item);
    });
  },
}));

function generateEstimatedDelivery(): string {
  const now = new Date();
  const minDelivery = new Date(now.getTime() + 25 * 60000);
  const maxDelivery = new Date(now.getTime() + 35 * 60000);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

  return `${formatTime(minDelivery)} - ${formatTime(maxDelivery)}`;
}

// Get promo codes from storage
export const getStoredPromoCodes = async (): Promise<PromoCodeConfig[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORED_PROMO_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.log('Failed to get promo codes:', error);
  }
  return [];
};

// Save promo codes to storage (called from admin)
export const savePromoCodes = async (codes: PromoCodeConfig[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORED_PROMO_KEY, JSON.stringify(codes));
  } catch (error) {
    console.log('Failed to save promo codes:', error);
  }
};

// Validate promo code - uses admin-configured codes
export const validatePromoCode = async (
  code: string,
  subtotal: number
): Promise<{ valid: boolean; discount: number; message: string }> => {
  const promoCodes = await getStoredPromoCodes();
  const upperCode = code.toUpperCase().trim();

  const promo = promoCodes.find(p => p.code.toUpperCase() === upperCode);

  if (!promo) {
    // Fallback to default codes if no stored codes
    return validateDefaultPromoCode(upperCode, subtotal);
  }

  // Check minimum order value
  if (subtotal < promo.minOrderValue) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum order value is $${promo.minOrderValue}`,
    };
  }

  // Calculate discount
  let discount = 0;
  if (promo.discountType === 'percentage') {
    discount = Math.round(subtotal * (promo.discountValue / 100));
    if (promo.maxDiscount) {
      discount = Math.min(discount, promo.maxDiscount);
    }
  } else {
    discount = promo.discountValue;
  }

  const discountTypeLabel = promo.discountType === 'percentage' ? `${promo.discountValue}%` : `$${promo.discountValue}`;

  return {
    valid: true,
    discount,
    message: `✅ ${promo.code} Applied — ${discountTypeLabel} off!`,
  };
};

// Default promo codes (fallback)
function validateDefaultPromoCode(
  code: string,
  subtotal: number
): { valid: boolean; discount: number; message: string } {
  const defaultCodes: Record<string, { discount: number; label: string; minOrder?: number }> = {
    'BISTRO10': { discount: 0.1, label: '10%', minOrder: 0 },
    'WELCOME20': { discount: 0.2, label: '20%', minOrder: 200 },
    'FREEDELIVERY': { discount: 49, label: 'Free Delivery', minOrder: 300 },
    'PIZZA50': { discount: 0.5, label: '50%', minOrder: 400 },
  };

  if (defaultCodes[code]) {
    const promo = defaultCodes[code];
    if (subtotal < (promo.minOrder || 0)) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum order value is $${promo.minOrder}`,
      };
    }

    let discount = 0;
    if (code === 'FREEDELIVERY') {
      discount = 49;
    } else {
      discount = Math.round(subtotal * promo.discount);
      if (code === 'WELCOME20') discount = Math.min(discount, 200);
      if (code === 'PIZZA50') discount = Math.min(discount, 150);
    }

    return {
      valid: true,
      discount,
      message: `✅ ${code} Applied — ${promo.label} off!`,
    };
  }

  return {
    valid: false,
    discount: 0,
    message: '❌ Invalid promo code',
  };
}

// Demo orders for presentation
function createDemoOrders(): Order[] {
  const now = Date.now();

  return [
    {
      id: 'ORD' + (now - 86400000 * 2),
      items: [
        { item: { id: 'burger-classic', name: 'Classic Burger', description: 'Juicy beef patty', price: 8.99, category: 'burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', tags: ['popular'], isAvailable: true, preparationTime: 15, rating: 4.5 }, quantity: 2 },
        { item: { id: 'side-fries', name: 'Crispy French Fries', description: 'Golden crispy fries', price: 3.99, category: 'sides', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', tags: ['veg'], isAvailable: true, preparationTime: 8, rating: 4.3 }, quantity: 1 },
        { item: { id: 'drink-cola', name: 'Classic Cola', description: 'Refreshing cola', price: 2.49, category: 'drinks', image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400', tags: ['veg'], isAvailable: true, preparationTime: 2, rating: 4.0 }, quantity: 2 },
      ],
      subtotal: 26.95,
      discount: 0,
      deliveryFee: 49,
      tax: 1,
      total: 76.95,
      status: 'delivered',
      placedAt: new Date(now - 86400000 * 2).toISOString(),
      deliveryAddress: '123 Main Street, Mumbai 400001',
      paymentMethod: 'UPI',
      estimatedDelivery: '12:30 PM - 12:40 PM',
    },
    {
      id: 'ORD' + (now - 86400000 * 5),
      items: [
        { item: { id: 'pizza-margherita', name: 'Margherita Pizza', description: 'Classic Italian pizza', price: 12.99, category: 'pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', tags: ['veg', 'bestseller'], isAvailable: true, preparationTime: 20, rating: 4.7 }, quantity: 1 },
        { item: { id: 'pasta-alfredo', name: 'Creamy Alfredo Pasta', description: 'Rich creamy pasta', price: 10.99, category: 'pasta', image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=400', tags: ['veg'], isAvailable: true, preparationTime: 15, rating: 4.4 }, quantity: 1 },
      ],
      subtotal: 23.98,
      discount: 2.40,
      deliveryFee: 0,
      tax: 1,
      total: 22.59,
      status: 'delivered',
      placedAt: new Date(now - 86400000 * 5).toISOString(),
      deliveryAddress: '123 Main Street, Mumbai 400001',
      paymentMethod: 'Card',
      estimatedDelivery: '1:00 PM - 1:10 PM',
      promoCode: 'WELCOME20',
    },
  ];
}