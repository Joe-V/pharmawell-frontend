import type { Order } from '../../orders/types/order.ts'
import type { Product } from '../../storefront/types/product.ts'

export type AdminDashboardParams = {
  recentOrdersLimit?: number
  productsLimit?: number
}

export type AdminDashboardResponse = {
  totalProducts: number
  totalOrders: number
  pendingApprovalOrders: number
  prescriptionOrders: number
  revenue: number
  recentOrders: Order[]
  products: Product[]
}
