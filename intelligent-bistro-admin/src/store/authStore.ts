import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'super_admin' | 'manager'
}

interface AuthState {
  admin: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const MOCK_ADMIN: AdminUser = {
  id: '1',
  name: 'Admin',
  email: 'admin@bistro.com',
  role: 'super_admin',
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      admin: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        await new Promise((resolve) => setTimeout(resolve, 1500))

        if (email === 'admin@bistro.com' && password === 'admin123') {
          set({
            admin: MOCK_ADMIN,
            isAuthenticated: true,
            isLoading: false,
          })
        } else {
          set({ isLoading: false })
          throw new Error('Invalid email or password')
        }
      },

      logout: () => {
        set({ admin: null, isAuthenticated: false })
      },
    }),
    {
      name: 'bistro_admin',
      partialize: (state) => ({
        admin: state.admin,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)