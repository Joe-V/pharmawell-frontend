import { apiClient } from './client'
import type { MessageResponse, PaginatedData } from '../types/api'
import type {
  AdjustStockRequest,
  CreateProductRequest,
  Product,
  ProductsListParams,
  UpdateProductRequest,
} from '../types/product'

export const productApi = {
  // TODO: Confirm exact endpoint paths & query param names with backend Swagger
  async getList(params: ProductsListParams): Promise<PaginatedData<Product>> {
    const query: Record<string, string | number> = {
      pageNumber: params.pageNumber,
      pageSize: params.pageSize,
    }
    if (params.search?.trim()) query.search = params.search.trim()
    if (params.categoryId) query.categoryId = params.categoryId
    if (params.stockStatus && params.stockStatus !== 'all') {
      query.stockStatus = params.stockStatus
    }

    const { data } = await apiClient.get<PaginatedData<Product> | Product[]>(
      '/products',
      { params: query },
    )

    if (Array.isArray(data)) {
      return {
        items: data,
        totalCount: data.length,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        totalPages: Math.max(1, Math.ceil(data.length / params.pageSize)),
      }
    }

    return data
  },

  async create(payload: CreateProductRequest): Promise<Product> {
    const { data } = await apiClient.post<Product>('/products', payload)
    return data
  },

  async update(productId: string, payload: UpdateProductRequest): Promise<Product> {
    const { data } = await apiClient.put<Product>(`/products/${productId}`, payload)
    return data
  },

  // Sets the FINAL ABSOLUTE stock quantity (not a relative delta)
  async adjustStock(productId: string, payload: AdjustStockRequest): Promise<Product> {
    const { data } = await apiClient.patch<Product>(
      `/products/${productId}/stock`,
      payload,
    )
    return data
  },

  async remove(productId: string): Promise<MessageResponse> {
    const { data } = await apiClient.delete<MessageResponse>(`/products/${productId}`)
    return data
  },
}