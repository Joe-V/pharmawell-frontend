export const OrderStatus = {
  PendingApproval: 'PendingApproval',
  Confirmed: 'Confirmed',
  OutForDelivery: 'OutForDelivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
} as const

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]

export type OrderItem = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  requiresPrescription: boolean
  lineTotal: number
}

export type Order = {
  orderId: number
  userId: string
  customerName: string
  customerEmail: string
  shippingAddress: string
  phoneNumber: string
  prescriptionNote: string | null
  requiresPrescription: boolean
  status: OrderStatus
  rejectionReason: string | null
  subtotal?: number | null
  deliveryFee?: number | null
  totalPrice: number
  items: OrderItem[]
  createdAt: string
  updatedAt: string
}

export type OrdersListParams = {
  pageNumber?: number
  pageSize?: number
  status?: OrderStatus
  requiresPrescription?: boolean
}

export type CreateOrderItemRequest = {
  productId: string
  quantity: number
}

export type CreateOrderRequest = {
  shippingAddress: string
  phoneNumber: string
  prescriptionNote?: string
  items?: CreateOrderItemRequest[]
}

export type ReviewOrderRequest = {
  approve: boolean
  reason?: string
}

export type UpdateOrderStatusRequest = {
  status: 'Confirmed' | 'OutForDelivery' | 'Delivered'
}
