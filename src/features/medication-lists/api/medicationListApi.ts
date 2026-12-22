import { apiClient, unwrapApiData } from '../../storefront/api/client.ts'
import type { ApiWrapper } from '../../../types/api.ts'
import { normalizeOrder } from '../../orders/api/orderApi.ts'
import type { Order } from '../../orders/types/order.ts'
import {
  type CreateMedicationListRequest,
  type MedicationList,
  type MedicationListResponsePayload,
  type MedicationListItem,
  type OrderMedicationListRequest,
  type UpdateMedicationListRequest,
} from '../types/medicationList.ts'

function normalizeItem(
  item: NonNullable<MedicationListResponsePayload['items']>[number]
): MedicationListItem {
  return {
    productId: item.productId ?? '',
    productName: item.productName ?? 'Unavailable medicine',
    activeIngredient: item.activeIngredient ?? null,
    unitPrice: item.unitPrice ?? 0,
    quantity: item.quantity ?? 0,
    inStock: Boolean(item.inStock),
    requiresPrescription: Boolean(item.requiresPrescription),
  }
}

export function normalizeMedicationList(
  list: MedicationListResponsePayload
): MedicationList {
  return {
    listId: list.listId,
    title: list.title?.trim() || 'Untitled medication list',
    createdAt: list.createdAt,
    updatedAt: list.updatedAt,
    items: (list.items ?? []).map(normalizeItem),
    estimatedTotal: list.estimatedTotal ?? 0,
  }
}

export const medicationListApi = {
  async getAll(): Promise<MedicationList[]> {
    const { data } = await apiClient.get<
      ApiWrapper<MedicationListResponsePayload[] | null>
    >('/medication-lists')
    return (unwrapApiData(data) ?? []).map(normalizeMedicationList)
  },

  async create(payload: CreateMedicationListRequest): Promise<MedicationList> {
    const { data } = await apiClient.post<
      ApiWrapper<MedicationListResponsePayload>
    >('/medication-lists', payload)
    return normalizeMedicationList(unwrapApiData(data))
  },

  async update(
    listId: number,
    payload: UpdateMedicationListRequest
  ): Promise<MedicationList> {
    const { data } = await apiClient.patch<
      ApiWrapper<MedicationListResponsePayload>
    >(`/medication-lists/${listId}`, payload)
    return normalizeMedicationList(unwrapApiData(data))
  },

  async remove(listId: number): Promise<unknown> {
    const { data } = await apiClient.delete<ApiWrapper<unknown>>(
      `/medication-lists/${listId}`
    )
    return unwrapApiData(data)
  },

  async order(
    listId: number,
    payload: OrderMedicationListRequest
  ): Promise<Order> {
    const { data } = await apiClient.post<ApiWrapper<Order>>(
      `/medication-lists/${listId}/order`,
      payload
    )
    return normalizeOrder(unwrapApiData(data))
  },
}
