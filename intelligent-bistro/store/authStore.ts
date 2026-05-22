import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'user' | 'admin';
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserName: (name: string) => void;
}

// Admin credentials
const ADMIN_EMAIL = 'admin@bistro.com';
const ADMIN_PASSWORD = 'admin123';

const AUTH_STORAGE_KEY = 'bistro_user';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('Please enter a valid email address');
    }

    // Validate password length
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Check admin credentials
    const isAdminUser = email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD;

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Create user object with role
    const user: User = {
      id: isAdminUser ? 'admin-001' : Date.now().toString(),
      name: isAdminUser ? 'Admin' : email.split('@')[0],
      email: email.toLowerCase(),
      role: isAdminUser ? 'admin' : 'user',
      createdAt: new Date().toISOString(),
    };

    // Update state
    set({ user, isAuthenticated: true });

    // Persist to AsyncStorage
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user)).catch(err => {
      console.log('Failed to save auth:', err);
    });

    console.log(isAdminUser ? '✅ Admin login successful:' : '✅ Login successful:', user);
  },

  register: async (name: string, email: string, password: string, phone?: string) => {
    // Validate name
    if (!name || name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('Please enter a valid email address');
    }

    // Validate phone if provided
    if (phone && phone.length > 0 && phone.replace(/\D/g, '').length !== 10) {
      throw new Error('Phone number must be 10 digits');
    }

    // Validate password
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock user object
    const user: User = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || undefined,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    // Update state
    set({ user, isAuthenticated: true });

    // Persist to AsyncStorage
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user)).catch(err => {
      console.log('Failed to save auth:', err);
    });

    console.log('✅ Registration successful:', user);
  },

  logout: async () => {
    // Reset state
    set({ user: null, isAuthenticated: false, isLoading: false });

    // Clear from AsyncStorage
    AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(err => {
      console.log('Failed to clear auth:', err);
    });

    console.log('✅ Logged out');
  },

  updateUserName: (name: string) => {
    const currentUser = useAuthStore.getState().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, name };
      set({ user: updatedUser });
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser)).catch(err => {
        console.log('Failed to update user name:', err);
      });
    }
  },
}));

// Rehydrate user on app start
export const rehydrateAuth = async () => {
  try {
    const savedAuth = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (savedAuth) {
      const user = JSON.parse(savedAuth);
      useAuthStore.setState({ user, isAuthenticated: true, isLoading: false });
    } else {
      useAuthStore.setState({ isLoading: false });
    }
  } catch (err) {
    console.log('Failed to rehydrate auth:', err);
    useAuthStore.setState({ isLoading: false });
  }
};