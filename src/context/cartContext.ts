import { createContext } from 'react'
import type { Cart, CartItem } from '../features/storefront/types/cart.ts'

export type CartContextValue = {
  cart: Cart | null
  items: CartItem[]
  itemCount: number
  subtotal: number
  requiresPrescription: boolean
  isLoading: boolean
  isRefreshing: boolean
  isPending: boolean
  hasData: boolean
  loadError: unknown | null
  actionError: string | null
  clearActionError: () => void
  addItem: (productId: string, quantity?: number) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
}

export const CartContext = createContext<CartContextValue | undefined>(undefined)
