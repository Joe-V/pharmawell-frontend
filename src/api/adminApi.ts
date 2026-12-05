import { apiClient, unwrapApiData } from './client'
import type { ApiWrapper, PaginatedData } from '../types/api'
import type {
  AdminDashboardParams,
  AdminDashboardResponse,
} from '../types/admin'
import type { Order, OrdersListParams } from '../types/order'
import type { Product, ProductsListParams } from '../types/product'

export const adminApi = {
  async getDashboard(
    params: AdminDashboardParams = {}
  ): Promise<AdminDashboardResponse> {
    const { data } = await apiClient.get<ApiWrapper<AdminDashboardResponse>>(
      '/admin/dashboard',
      {
        params: {
          recentOrdersLimit: params.recentOrdersLimit ?? 10,
          productsLimit: params.productsLimit ?? 10,
        },
      }
    )
    return unwrapApiData(data)
  },

  async getDashboardOrders(
    params: OrdersListParams = {}
  ): Promise<PaginatedData<Order>> {
    const query: Record<string, string | number | boolean> = {
      PageNumber: params.pageNumber ?? 1,
      PageSize: params.pageSize ?? 10,
    }
    if (params.status) query.Status = params.status
    if (params.requiresPrescription !== undefined) {
      query.RequiresPrescription = params.requiresPrescription
    }

    const { data } = await apiClient.get<ApiWrapper<PaginatedData<Order>>>(
      '/admin/dashboard/orders',
      { params: query }
    )
    return unwrapApiData(data)
  },

  async getDashboardProducts(
    params: ProductsListParams = {}
  ): Promise<PaginatedData<Product>> {
    const query: Record<string, string | number> = {
      PageNumber: params.pageNumber ?? 1,
      PageSize: params.pageSize ?? 10,
    }
    if (params.search?.trim()) query.Search = params.search.trim()
    if (params.categoryId !== undefined) query.CategoryId = params.categoryId

    const { data } = await apiClient.get<ApiWrapper<PaginatedData<Product>>>(
      '/admin/dashboard/products',
      { params: query }
    )
    return unwrapApiData(data)
  },
}