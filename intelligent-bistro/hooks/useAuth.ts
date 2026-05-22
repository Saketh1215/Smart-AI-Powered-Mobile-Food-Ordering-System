import { useState, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, register, logout, user, isAuthenticated } = useAuthStore();

  const isAdmin = user?.role === 'admin';

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      setError(null);
      setIsLoading(true);
      try {
        await login(email, password);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Login failed';
        setError(message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [login]
  );

  const handleRegister = useCallback(
    async (name: string, email: string, password: string, phone?: string) => {
      setError(null);
      setIsLoading(true);
      try {
        await register(name, email, password, phone);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Registration failed';
        setError(message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [register]
  );

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isAuthenticated,
    isAdmin,
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    clearError,
  };
}