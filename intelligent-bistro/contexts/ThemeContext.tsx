import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'dark' | 'light';

interface ThemeContextType {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  isDark: true,
  toggleTheme: () => {},
  setTheme: () => {},
});

const THEME_KEY = 'bistro_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      }
    } catch (error) {
      console.log('Failed to load theme');
    }
  };

  const saveTheme = async (newTheme: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
      console.log('Failed to save theme');
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(newTheme);
    saveTheme(newTheme);
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Theme colors
export const darkTheme = {
  primary: '#C8973A',
  background: '#09090B',
  surface: '#18181B',
  surfaceBorder: '#27272A',
  text: '#FAFAFA',
  textMuted: '#71717A',
  textSecondary: '#A1A1AA',
  danger: '#EF4444',
  success: '#22C55E',
  warning: '#F97316',
};

export const lightTheme = {
  primary: '#C8973A',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceBorder: '#E4E4E7',
  text: '#18181B',
  textMuted: '#71717A',
  textSecondary: '#52525B',
  danger: '#EF4444',
  success: '#22C55E',
  warning: '#F97316',
};

export function getThemeColors(theme: ThemeMode) {
  return theme === 'dark' ? darkTheme : lightTheme;
}