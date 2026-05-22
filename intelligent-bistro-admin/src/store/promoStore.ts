import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PromoCode {
  id: string
  code: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minOrderValue: number
  maxDiscount: number | null
  usageLimit: number | null
  usedCount: number
  isActive: boolean
  description: string
  validFrom: string
  validUntil: string
  createdAt: string
}

interface PromoState {
  promoCodes: PromoCode[]
  addPromoCode: (promo: Omit<PromoCode, 'id' | 'usedCount' | 'createdAt'>) => void
  updatePromoCode: (id: string, updates: Partial<PromoCode>) => void
  deletePromoCode: (id: string) => void
  togglePromoCode: (id: string) => void
  getPromoCode: (code: string) => PromoCode | undefined
  isValidPromoCode: (code: string, orderValue: number) => { valid: boolean; discount: number; message: string }
}

// Default promo codes
const defaultPromoCodes: PromoCode[] = [
  {
    id: '1',
    code: 'BISTRO10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 0,
    maxDiscount: 100,
    usageLimit: null,
    usedCount: 0,
    isActive: true,
    description: '10% off on all orders',
    validFrom: new Date().toISOString(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    code: 'WELCOME20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderValue: 200,
    maxDiscount: 200,
    usageLimit: 1,
    usedCount: 0,
    isActive: true,
    description: '20% off for new users (max ₹200)',
    validFrom: new Date().toISOString(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    code: 'FREEDELIVERY',
    discountType: 'fixed',
    discountValue: 49,
    minOrderValue: 300,
    maxDiscount: null,
    usageLimit: null,
    usedCount: 0,
    isActive: true,
    description: 'Free delivery on orders above ₹300',
    validFrom: new Date().toISOString(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    code: 'PIZZA50',
    discountType: 'percentage',
    discountValue: 50,
    minOrderValue: 400,
    maxDiscount: 150,
    usageLimit: 1,
    usedCount: 0,
    isActive: true,
    description: '50% off on pizza orders (max ₹150)',
    validFrom: new Date().toISOString(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
]

export const usePromoStore = create<PromoState>()(
  persist(
    (set, get) => ({
      promoCodes: defaultPromoCodes,

      addPromoCode: (promo) => {
        const newPromo: PromoCode = {
          ...promo,
          id: Date.now().toString(),
          usedCount: 0,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ promoCodes: [...state.promoCodes, newPromo] }))
      },

      updatePromoCode: (id, updates) => {
        set((state) => ({
          promoCodes: state.promoCodes.map((promo) =>
            promo.id === id ? { ...promo, ...updates } : promo
          ),
        }))
      },

      deletePromoCode: (id) => {
        set((state) => ({
          promoCodes: state.promoCodes.filter((promo) => promo.id !== id),
        }))
      },

      togglePromoCode: (id) => {
        set((state) => ({
          promoCodes: state.promoCodes.map((promo) =>
            promo.id === id ? { ...promo, isActive: !promo.isActive } : promo
          ),
        }))
      },

      getPromoCode: (code) => {
        return get().promoCodes.find(
          (promo) => promo.code.toUpperCase() === code.toUpperCase() && promo.isActive
        )
      },

      isValidPromoCode: (code, orderValue) => {
        const promo = get().getPromoCode(code)

        if (!promo) {
          return { valid: false, discount: 0, message: 'Invalid promo code' }
        }

        // Check minimum order value
        if (orderValue < promo.minOrderValue) {
          return {
            valid: false,
            discount: 0,
            message: `Minimum order value is ₹${promo.minOrderValue}`,
          }
        }

        // Check usage limit
        if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
          return { valid: false, discount: 0, message: 'Promo code usage limit reached' }
        }

        // Check validity dates
        const now = new Date()
        if (new Date(promo.validFrom) > now) {
          return { valid: false, discount: 0, message: 'Promo code not yet valid' }
        }
        if (new Date(promo.validUntil) < now) {
          return { valid: false, discount: 0, message: 'Promo code has expired' }
        }

        // Calculate discount
        let discount = 0
        if (promo.discountType === 'percentage') {
          discount = Math.round(orderValue * (promo.discountValue / 100))
          if (promo.maxDiscount) {
            discount = Math.min(discount, promo.maxDiscount)
          }
        } else {
          discount = promo.discountValue
        }

        const discountTypeLabel = promo.discountType === 'percentage' ? `${promo.discountValue}%` : `₹${promo.discountValue}`

        return {
          valid: true,
          discount,
          message: `✅ ${promo.code} applied — ${discountTypeLabel} off!`,
        }
      },
    }),
    {
      name: 'bistro_promo_codes',
    }
  )
)