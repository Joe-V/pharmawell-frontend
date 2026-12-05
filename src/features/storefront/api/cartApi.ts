import { apiClient, unwrapApiData } from './client.ts'
import type { ApiWrapper, MessageResponse } from '../../../types/api'
import type { AddToCartRequest, Cart, UpdateCartItemRequest } from '../types/cart.ts'

export const cartApi = {
  async getCart(): Promise<Cart> {
    const { data } = await apiClient.get<ApiWrapper<Cart>>('/cart')
    return unwrapApiData(data)
  },

  async addItem(payload: AddToCartRequest): Promise<Cart> {
    const { data } = await apiClient.post<ApiWrapper<Cart>>('/cart/items', payload)
    return unwrapApiData(data)
  },

  async updateQuantity(
    productId: string,
    payload: UpdateCartItemRequest
  ): Promise<Cart> {
    const { data } = await apiClient.patch<ApiWrapper<Cart>>(
      `/cart/items/${productId}`,
      payload
    )
    return unwrapApiData(data)
  },

  async removeItem(productId: string): Promise<Cart> {
    const { data } = await apiClient.delete<ApiWrapper<Cart>>(
      `/cart/items/${productId}`
    )
    return unwrapApiData(data)
  },

  async clearCart(): Promise<MessageResponse> {
    const { data } = await apiClient.delete<ApiWrapper<MessageResponse>>('/cart')
    return unwrapApiData(data)
  },
}