import { apiClient, unwrapApiData } from '../../storefront/api/client.ts'
import type { ApiWrapper, PaginatedData } from '../../../types/api'
import type {
  AdminDashboardParams,
  AdminDashboardResponse,
} from '../types/admin.ts'
import type { Order, OrdersListParams } from '../../orders/types/order.ts'
import { normalizeOrder } from '../../orders/api/orderApi.ts'
import type { Product, ProductsListParams } from '../../storefront/types/product.ts'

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
    const dashboard = unwrapApiData(data)
    return {
      ...dashboard,
      recentOrders: (dashboard.recentOrders ?? []).map(normalizeOrder),
      products: dashboard.products ?? [],
    }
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
    const page = unwrapApiData(data)
    return { ...page, items: (page.items ?? []).map(normalizeOrder) }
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
