import { useCallback, useMemo, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { cartApi } from '../features/storefront/api/cartApi.ts'
import { useAuth } from '../features/auth/hooks/useAuth.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import type { CartContextValue } from './cartContext.ts'
import { CartContext } from './cartContext.ts'

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()

  const cartQuery = useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: () => cartApi.getCart(),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  })

  const addMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.addItem({ productId, quantity }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(queryKeys.cart.all, updatedCart)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.updateQuantity(productId, { quantity }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(queryKeys.cart.all, updatedCart)
    },
  })

  const removeMutation = useMutation({
    mutationFn: (productId: string) => cartApi.removeItem(productId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(queryKeys.cart.all, updatedCart)
    },
  })

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.cart.all, {
        items: [],
        totalPrice: 0,
        requiresPrescription: false,
        updatedAt: new Date().toISOString(),
      })
    },
  })

  const addItem = useCallback(
    async (productId: string, quantity = 1) => {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: location } })
        return
      }
      await addMutation.mutateAsync({ productId, quantity })
    },
    [isAuthenticated, navigate, location, addMutation]
  )

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!isAuthenticated) return
      await updateMutation.mutateAsync({ productId, quantity })
    },
    [isAuthenticated, updateMutation]
  )

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) return
      await removeMutation.mutateAsync(productId)
    },
    [isAuthenticated, removeMutation]
  )

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) return
    await clearMutation.mutateAsync()
  }, [isAuthenticated, clearMutation])

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return
    await cartQuery.refetch()
  }, [isAuthenticated, cartQuery])

  const items = useMemo(
    () => (isAuthenticated ? cartQuery.data?.items ?? [] : []),
    [isAuthenticated, cartQuery.data?.items]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      cart: isAuthenticated ? cartQuery.data ?? null : null,
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: isAuthenticated ? cartQuery.data?.totalPrice ?? 0 : 0,
      requiresPrescription: Boolean(cartQuery.data?.requiresPrescription),
      isLoading: cartQuery.isLoading && isAuthenticated,
      isPending:
        addMutation.isPending ||
        updateMutation.isPending ||
        removeMutation.isPending ||
        clearMutation.isPending,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart,
    }),
    [
      isAuthenticated,
      cartQuery.data,
      cartQuery.isLoading,
      items,
      addMutation.isPending,
      updateMutation.isPending,
      removeMutation.isPending,
      clearMutation.isPending,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}