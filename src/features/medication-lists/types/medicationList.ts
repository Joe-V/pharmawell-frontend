import type { Order } from '../../orders/types/order.ts'

export type MedicationListItemRequest = {
  productId: string
  quantity: number
}

export type CreateMedicationListRequest = {
  title: string
  items: MedicationListItemRequest[]
}

export type UpdateMedicationListRequest = {
  title?: string
  items?: MedicationListItemRequest[]
}

export type MedicationListItem = {
  productId: string
  productName: string
  activeIngredient: string | null
  unitPrice: number
  quantity: number
  inStock: boolean
  requiresPrescription: boolean
}

export type MedicationList = {
  listId: number
  title: string
  createdAt: string
  updatedAt: string
  items: MedicationListItem[]
  estimatedTotal: number
}

export type OrderMedicationListRequest = {
  shippingAddress: string
  phoneNumber?: string
  prescriptionNote?: string
}

export type MedicationListResponsePayload = {
  listId: number
  title: string | null
  createdAt: string
  updatedAt: string
  items: MedicationListItemResponse[] | null
  estimatedTotal: number
}

export type MedicationListItemResponse = {
  productId: string | null
  productName: string | null
  activeIngredient: string | null
  unitPrice: number
  quantity: number
  inStock: boolean
  requiresPrescription: boolean
}

export type MedicationListDraftItem = MedicationListItem & {
  categoryName?: string | null
  imageUrl?: string | null
}

export type MedicationListFormSubmit = {
  title: string
  items: MedicationListDraftItem[]
  titleChanged: boolean
  itemsChanged: boolean
}

export type MedicationListOrderResult = Order
