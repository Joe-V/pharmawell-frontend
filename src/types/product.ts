export const ProductStockFilter = {
  All: 'all',
  InStock: 'in-stock',
  LowStock: 'low-stock',
  OutOfStock: 'out-of-stock',
} as const

export type ProductStockFilter =
  (typeof ProductStockFilter)[keyof typeof ProductStockFilter]

export type Product = {
  id: string
  name: string
  activeIngredient: string
  categoryId: string
  categoryName: string
  requiresPrescription: boolean
  price: number
  stockQuantity: number
  reorderLevel?: number
  imageUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export type ProductsListParams = {
  pageNumber: number
  pageSize: number
  search?: string
  categoryId?: string
  stockStatus?: ProductStockFilter
}

export type CreateProductRequest = {
  name: string
  activeIngredient: string
  categoryId: string
  price: number
  stockQuantity: number
  imageUrl?: string | null
}

export type UpdateProductRequest = {
  name: string
  activeIngredient: string
  categoryId: string
  price: number
  stockQuantity: number
  imageUrl?: string | null
}

export type AdjustStockRequest = {
  stockQuantity: number
}