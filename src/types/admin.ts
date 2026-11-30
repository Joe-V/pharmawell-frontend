export const OrderStatus = {
  PendingApproval: 'PendingApproval',
  Confirmed: 'Confirmed',
  Processing: 'Processing',
  OutForDelivery: 'OutForDelivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
} as const

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]

export type DashboardTimeframe = '7d' | '30d' | '90d'

export type AdminKpiStats = {
  totalRevenue: number
  revenueChangePercent?: number
  totalOrders: number
  ordersChangePercent?: number
  totalProducts: number
  productsChangePercent?: number
  pendingApprovalCount: number
}

export type OrderStatusBreakdownItem = {
  status: OrderStatus
  label: string
  count: number
  percentage: number
}

export type InventoryWarningItem = {
  productId: string
  name: string
  activeIngredient: string
  currentStock: number
  reorderLevel: number
}

export type RecentOrderItem = {
  orderId: string
  orderNumber: string
  customerName: string
  itemsCount: number
  totalAmount: number
  status: OrderStatus
  createdAt: string
}

export type AdminSummaryResponse = {
  kpis: AdminKpiStats
  orderStatusBreakdown: OrderStatusBreakdownItem[]
  inventoryWarnings: InventoryWarningItem[]
}