import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderApi } from '../api/orderApi.ts'
import { queryKeys } from '../../../lib/queryKeys'
import type {
  CreateOrderRequest,
  OrdersListParams,
  ReviewOrderRequest,
  UpdateOrderStatusRequest,
} from '../types/order.ts'

export function useAdminOrdersList(params: OrdersListParams) {
  return useQuery({
    queryKey: queryKeys.admin.orders(params as Record<string, unknown>),
    queryFn: () => orderApi.getAdminOrders(params),
    placeholderData: (prev) => prev,
  })
}

export function useMyOrdersList(params: OrdersListParams) {
  return useQuery({
    queryKey: queryKeys.orders.myList(params as Record<string, unknown>),
    queryFn: () => orderApi.getMyOrders(params),
    placeholderData: (prev) => prev,
  })
}

export function useOrderDetail(orderId?: number | string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? ''),
    queryFn: () => orderApi.getById(orderId!),
    enabled: Boolean(orderId),
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (orderId: number | string) => orderApi.cancel(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
    },
  })
}

export function useReviewOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number | string
      payload: ReviewOrderRequest
    }) => orderApi.review(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number | string
      payload: UpdateOrderStatusRequest
    }) => orderApi.updateStatus(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
    },
  })
}
