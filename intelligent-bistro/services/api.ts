import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tags: string[];
  isAvailable: boolean;
  preparationTime: number;
  rating: number;
}

export interface ChatAction {
  type: 'add' | 'remove' | 'update';
  itemId: string;
  itemName: string;
  quantity: number;
  price?: number;
}

export interface ChatResponse {
  intent: 'add_item' | 'remove_item' | 'update_quantity' | 'show_category' | 'recommend' | 'show_cart' | 'clear_cart' | 'greeting' | 'unknown';
  actions: ChatAction[];
  message: string;
  suggestions: string[];
  category: string | null;
}

export interface CartItem {
  item: {
    id: string;
    name: string;
    price: number;
  };
  quantity: number;
}

export const chatAPI = {
  sendMessage: async (message: string, cart: CartItem[] = []): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>('/api/chat', {
      message,
      cart,
      sessionId: Date.now().toString(),
    });
    return response.data;
  },
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    await api.get('/health');
    return true;
  } catch {
    return false;
  }
};

export default api;