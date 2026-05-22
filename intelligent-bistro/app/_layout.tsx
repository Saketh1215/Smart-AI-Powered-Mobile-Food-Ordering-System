import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useEffect } from 'react';
import { rehydrateCart } from '../store/cartStore';
import { rehydrateAuth } from '../store/authStore';

export default function RootLayout() {
  useEffect(() => {
    // Rehydrate cart and auth on app start
    rehydrateCart();
    rehydrateAuth();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#09090B' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="(app)" />
        </Stack>
      </ThemeProvider>
    </ErrorBoundary>
  );
}