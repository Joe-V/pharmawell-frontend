import { apiClient, unwrapApiData } from '../../storefront/api/client.ts'
import type { ApiWrapper, PaginatedData } from '../../../types/api'
import type {
  CreateOrderRequest,
  Order,
  OrdersListParams,
  ReviewOrderRequest,
  UpdateOrderStatusRequest,
} from '../types/order.ts'

function buildOrderQuery(params: OrdersListParams = {}) {
  const query: Record<string, string | number | boolean> = {
    PageNumber: params.pageNumber ?? 1,
    PageSize: params.pageSize ?? 10,
  }
  if (params.status) query.Status = params.status
  if (params.requiresPrescription !== undefined) {
    query.RequiresPrescription = params.requiresPrescription
  }
  return query
}

export const orderApi = {
  async create(payload: CreateOrderRequest): Promise<Order> {
    const { data } = await apiClient.post<ApiWrapper<Order>>('/orders', payload)
    return unwrapApiData(data)
  },

  async getAdminOrders(params: OrdersListParams = {}): Promise<PaginatedData<Order>> {
    const { data } = await apiClient.get<ApiWrapper<PaginatedData<Order>>>(
      '/orders',
      { params: buildOrderQuery(params) }
    )
    return unwrapApiData(data)
  },

  async getMyOrders(params: OrdersListParams = {}): Promise<PaginatedData<Order>> {
    const { data } = await apiClient.get<ApiWrapper<PaginatedData<Order>>>(
      '/orders/my-orders',
      { params: buildOrderQuery(params) }
    )
    return unwrapApiData(data)
  },

  async getById(orderId: number | string): Promise<Order> {
    const { data } = await apiClient.get<ApiWrapper<Order>>(`/orders/${orderId}`)
    return unwrapApiData(data)
  },

  async cancel(orderId: number | string): Promise<Order> {
    const { data } = await apiClient.patch<ApiWrapper<Order>>(
      `/orders/${orderId}/cancel`
    )
    return unwrapApiData(data)
  },

  async review(
    orderId: number | string,
    payload: ReviewOrderRequest
  ): Promise<Order> {
    const { data } = await apiClient.patch<ApiWrapper<Order>>(
      `/orders/${orderId}/review`,
      payload
    )
    return unwrapApiData(data)
  },

  async updateStatus(
    orderId: number | string,
    payload: UpdateOrderStatusRequest
  ): Promise<Order> {
    const { data } = await apiClient.patch<ApiWrapper<Order>>(
      `/orders/${orderId}/status`,
      payload
    )
    return unwrapApiData(data)
  },
}