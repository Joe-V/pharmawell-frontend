import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../api/adminApi'
import { queryKeys } from '../lib/queryKeys'
import type { DashboardTimeframe } from '../types/admin'

export function useAdminSummary(timeframe: DashboardTimeframe) {
  return useQuery({
    queryKey: [...queryKeys.admin.summary(), timeframe],
    queryFn: () => adminApi.getSummary(timeframe),
  })
}

export function useAdminRecentOrders(limit = 5) {
  return useQuery({
    queryKey: queryKeys.admin.orders({ pageNumber: 1, pageSize: limit }),
    queryFn: () => adminApi.getRecentOrders(limit),
  })
}