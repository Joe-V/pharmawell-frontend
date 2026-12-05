import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../api/adminApi.ts'
import { queryKeys } from '../../../lib/queryKeys'
import type { AdminDashboardParams } from '../types/admin.ts'

export function useAdminDashboard(params: AdminDashboardParams = {}) {
  return useQuery({
    queryKey: [
      ...queryKeys.admin.summary(),
      params.recentOrdersLimit ?? 10,
      params.productsLimit ?? 10,
    ],
    queryFn: () => adminApi.getDashboard(params),
  })
}