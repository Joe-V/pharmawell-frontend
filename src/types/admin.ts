import type { Order } from './order'
import type { Product } from './product'

export type AdminDashboardParams = {
  recentOrdersLimit?: number
  productsLimit?: number
}

export type AdminDashboardResponse = {
  totalProducts: number
  totalOrders: number
  pendingApprovalOrders: number
  prescriptionOrders: number
  recentOrders: Order[]
  products: Product[]
}