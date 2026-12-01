import { apiClient } from './client'
import type { PaginatedData } from '../types/api'
import type { Category } from '../types/category'

export const categoryApi = {
  // TODO: Confirm exact categories endpoint path & pagination shape with backend Swagger
  async getAll(): Promise<Category[]> {
    const { data } = await apiClient.get<PaginatedData<Category> | Category[]>(
      '/categories',
      { params: { pageNumber: 1, pageSize: 100 } },
    )
    return Array.isArray(data) ? data : data.items
  },
}