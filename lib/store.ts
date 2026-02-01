import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image?: string
}

export interface CustomerInfo {
  name: string
  tableNumber: number
}

interface CartStore {
  // Cart items
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  updateQuantity: (id: number, quantity: number) => void
  removeItem: (id: number) => void
  clearCart: () => void
  getTotalPrice: () => number
  getTotalItems: () => number

  // Customer info
  customerInfo: CustomerInfo | null
  setCustomerInfo: (info: CustomerInfo) => void

  // Order success
  lastOrderId: number | null
  setLastOrderId: (id: number) => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Cart state
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            }
          }
          return {
            items: [...state.items, { ...item, quantity: 1 }],
          }
        }),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i,
          ),
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),
      clearCart: () => set({ items: [] }),
      getTotalPrice: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      },
      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },

      // Customer info
      customerInfo: null,
      setCustomerInfo: (info) => set({ customerInfo: info }),

      // Order success
      lastOrderId: null,
      setLastOrderId: (id) => set({ lastOrderId: id }),
    }),
    {
      name: 'restaurant-cart-storage',
    },
  ),
)
