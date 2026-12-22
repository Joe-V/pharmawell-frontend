import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { cartApi } from '../features/storefront/api/cartApi.ts'
import { useAuth } from '../features/auth/hooks/useAuth.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { ApiException } from '../types/api.ts'
import type { CartContextValue } from './cartContext.ts'
import { CartContext } from './cartContext.ts'

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [actionError, setActionError] = useState<string | null>(null)
  const cartQueryKey = useMemo(
    () => queryKeys.cart.user(user?.userId ?? 'anonymous'),
    [user?.userId]
  )

  const cartQuery = useQuery({
    queryKey: cartQueryKey,
    queryFn: () => cartApi.getCart(),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  })

  const addMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.addItem({ productId, quantity }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartQueryKey, updatedCart)
      setActionError(null)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.updateQuantity(productId, { quantity }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartQueryKey, updatedCart)
      setActionError(null)
    },
  })

  const removeMutation = useMutation({
    mutationFn: (productId: string) => cartApi.removeItem(productId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartQueryKey, updatedCart)
      setActionError(null)
    },
  })

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      queryClient.setQueryData(cartQueryKey, {
        items: [],
        totalPrice: 0,
        requiresPrescription: false,
        updatedAt: new Date().toISOString(),
      })
      setActionError(null)
    },
  })

  const getActionErrorMessage = useCallback((error: unknown, action: string) => {
    if (error instanceof ApiException && (error.statusCode === 401 || error.statusCode === 403)) {
      return 'Your session has expired. Please sign in again.'
    }
    if (error instanceof ApiException && (error.statusCode === 400 || error.statusCode === 409)) {
      return `We couldn't ${action}. The medicine may be out of stock or no longer available.`
    }
    return `We couldn't ${action}. Please try again.`
  }, [])

  const refreshAfterFailedMutation = useCallback(async () => {
    await cartQuery.refetch().catch(() => undefined)
  }, [cartQuery])

  const addItem = useCallback(
    async (productId: string, quantity = 1) => {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: location } })
        return
      }
      try {
        await addMutation.mutateAsync({ productId, quantity })
      } catch (error) {
        await refreshAfterFailedMutation()
        setActionError(getActionErrorMessage(error, 'add this medicine to your cart'))
      }
    },
    [isAuthenticated, navigate, location, addMutation, getActionErrorMessage, refreshAfterFailedMutation]
  )

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!isAuthenticated) return
      try {
        await updateMutation.mutateAsync({ productId, quantity })
      } catch (error) {
        await refreshAfterFailedMutation()
        setActionError(getActionErrorMessage(error, 'update your cart'))
      }
    },
    [isAuthenticated, updateMutation, getActionErrorMessage, refreshAfterFailedMutation]
  )

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) return
      try {
        await removeMutation.mutateAsync(productId)
      } catch (error) {
        await refreshAfterFailedMutation()
        setActionError(getActionErrorMessage(error, 'remove this medicine'))
      }
    },
    [isAuthenticated, removeMutation, getActionErrorMessage, refreshAfterFailedMutation]
  )

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      await clearMutation.mutateAsync()
    } catch (error) {
      await refreshAfterFailedMutation()
      setActionError(getActionErrorMessage(error, 'clear your cart'))
    }
  }, [isAuthenticated, clearMutation, getActionErrorMessage, refreshAfterFailedMutation])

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
      isRefreshing: cartQuery.isFetching && !cartQuery.isLoading && isAuthenticated,
      isPending:
        addMutation.isPending ||
        updateMutation.isPending ||
        removeMutation.isPending ||
        clearMutation.isPending,
      hasData: Boolean(isAuthenticated && cartQuery.data),
      loadError: isAuthenticated ? cartQuery.error ?? null : null,
      actionError,
      clearActionError: () => setActionError(null),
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
      cartQuery.isFetching,
      cartQuery.error,
      items,
      actionError,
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
