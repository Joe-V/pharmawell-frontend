export type CartItem = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  lineTotal: number
  availableStock: number
  inStock: boolean
  requiresPrescription: boolean
  imageUrl: string | null
}

export type Cart = {
  items: CartItem[]
  totalPrice: number
  requiresPrescription: boolean
  updatedAt: string
}

export type AddToCartRequest = {
  productId: string
  quantity: number
}

export type UpdateCartItemRequest = {
  quantity: number
}