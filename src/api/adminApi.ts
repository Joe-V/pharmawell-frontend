import { apiClient } from './client'
import type { PaginatedData } from '../types/api'
import type {
  AdminSummaryResponse,
  DashboardTimeframe,
  RecentOrderItem,
} from '../types/admin'

export const adminApi = {
  // Confirm exact endpoint path & query param name with backend Swagger
  async getSummary(timeframe: DashboardTimeframe = '30d'): Promise<AdminSummaryResponse> {
    const { data } = await apiClient.get<AdminSummaryResponse>('/admin/summary', {
      params: { timeframe },
    })
    return data
  },

  // Replace/delegate to Me's order service once src/api/ordersApi.ts is added
  async getRecentOrders(limit = 5): Promise<RecentOrderItem[]> {
    const { data } = await apiClient.get<
      PaginatedData<RecentOrderItem> | RecentOrderItem[]
    >('/admin/orders', {
      params: { pageNumber: 1, pageSize: limit },
    })
    return Array.isArray(data) ? data : data.items
  },
}