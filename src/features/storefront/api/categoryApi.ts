import { apiClient, unwrapApiData } from './client.ts'
import type { ApiWrapper } from '../../../types/api.ts'
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../types/category.ts'

export const categoryApi = {
  async getAll(): Promise<Category[]> {
    const { data } = await apiClient.get<ApiWrapper<Category[]>>('/categories')
    return unwrapApiData(data)
  },

  async create(payload: CreateCategoryRequest): Promise<Category> {
    const { data } = await apiClient.post<ApiWrapper<Category>>('/categories', payload)
    return unwrapApiData(data)
  },

  async update(
    categoryId: number,
    payload: UpdateCategoryRequest
  ): Promise<Category> {
    const { data } = await apiClient.patch<ApiWrapper<Category>>(
      `/categories/${categoryId}`,
      payload
    )
    return unwrapApiData(data)
  },

  async remove(categoryId: number): Promise<string> {
    const { data } = await apiClient.delete<ApiWrapper<string[]>>(
      `/categories/${categoryId}`
    )
    return data.message ?? 'Category deleted successfully.'
  },
}