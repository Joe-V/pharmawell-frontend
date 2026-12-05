export const ProductStockFilter = {
  All: 'all',
  InStock: 'in-stock',
  LowStock: 'low-stock',
  OutOfStock: 'out-of-stock',
} as const

export type ProductStockFilter =
  (typeof ProductStockFilter)[keyof typeof ProductStockFilter]

export type Product = {
  productId: string
  categoryId: number
  categoryName: string
  requiresPrescription: boolean
  name: string
  activeIngredient: string
  price: number
  stockQuantity: number
  inStock: boolean
  imageUrl: string | null
}

export type ProductsListParams = {
  pageNumber?: number
  pageSize?: number
  search?: string
  categoryId?: number
}

export type CreateProductRequest = {
  categoryId: number
  name: string
  activeIngredient: string
  price: number
  stockQuantity: number
  image: File
}

export type UpdateProductRequest = {
  categoryId?: number
  name?: string
  activeIngredient?: string
  price?: number
  stockQuantity?: number
  image?: File | null
}

export type AdjustStockRequest = {
  stockQuantity: number
}

export type AdjustStockResponseData = {
  productId: string
  name: string
  stockQuantity: number
}