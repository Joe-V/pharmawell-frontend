import { apiClient, unwrapApiData } from './client.ts'
import type { ApiWrapper, PaginatedData } from '../../../types/api.ts'
import type {
  AdjustStockRequest,
  AdjustStockResponseData,
  CreateProductRequest,
  Product,
  ProductsListParams,
  UpdateProductRequest,
} from '../types/product.ts'

function buildProductFormData(
  payload: CreateProductRequest | UpdateProductRequest
): FormData {
  const formData = new FormData()
  if (payload.categoryId !== undefined) {
    formData.append('CategoryId', String(payload.categoryId))
  }
  if (payload.name !== undefined) {
    formData.append('Name', payload.name)
  }
  if (payload.activeIngredient !== undefined) {
    formData.append('ActiveIngredient', payload.activeIngredient)
  }
  if (payload.price !== undefined) {
    formData.append('Price', String(payload.price))
  }
  if (payload.stockQuantity !== undefined) {
    formData.append('StockQuantity', String(payload.stockQuantity))
  }
  if (payload.image instanceof File) {
    formData.append('Image', payload.image)
  }
  return formData
}

export const productApi = {
  async getList(params: ProductsListParams = {}): Promise<PaginatedData<Product>> {
    const query: Record<string, string | number> = {
      PageNumber: params.pageNumber ?? 1,
      PageSize: params.pageSize ?? 10,
    }
    if (params.search?.trim()) query.Search = params.search.trim()
    if (params.categoryId !== undefined) query.CategoryId = params.categoryId

    const { data } = await apiClient.get<ApiWrapper<PaginatedData<Product>>>(
      '/Products',
      { params: query }
    )
    return unwrapApiData(data)
  },

  async getById(productId: string): Promise<Product> {
    const { data } = await apiClient.get<ApiWrapper<Product>>(
      `/Products/${productId}`
    )
    return unwrapApiData(data)
  },

  async create(payload: CreateProductRequest): Promise<Product> {
    const { data } = await apiClient.post<ApiWrapper<Product>>(
      '/Products',
      buildProductFormData(payload)
    )
    return unwrapApiData(data)
  },

  async update(productId: string, payload: UpdateProductRequest): Promise<Product> {
    const { data } = await apiClient.patch<ApiWrapper<Product>>(
      `/Products/${productId}`,
      buildProductFormData(payload)
    )
    return unwrapApiData(data)
  },

  async adjustStock(
    productId: string,
    payload: AdjustStockRequest
  ): Promise<AdjustStockResponseData> {
    const { data } = await apiClient.patch<ApiWrapper<AdjustStockResponseData>>(
      `/Products/${productId}/stock`,
      payload
    )
    return unwrapApiData(data)
  },

  async remove(productId: string): Promise<string> {
    const { data } = await apiClient.delete<ApiWrapper<string>>(
      `/Products/${productId}`
    )
    return data.message ?? 'Product deleted successfully.'
  },
}