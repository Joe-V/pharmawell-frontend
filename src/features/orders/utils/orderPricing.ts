import type { Order } from '../types/order.ts'

export type OrderPricing = {
  subtotal: number
  deliveryFee: number
  totalPrice: number
  isLegacy: boolean
}

function asAmount(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : null
}

export function getOrderPricing(order: Pick<Order, 'subtotal' | 'deliveryFee' | 'totalPrice'>): OrderPricing {
  const totalPrice = asAmount(order.totalPrice) ?? 0
  const subtotal = asAmount(order.subtotal)
  const deliveryFee = asAmount(order.deliveryFee)
  const isLegacy =
    (subtotal === null && deliveryFee === null) ||
    (subtotal === 0 && deliveryFee === 0 && totalPrice > 0)

  if (isLegacy) {
    return { subtotal: totalPrice, deliveryFee: 0, totalPrice, isLegacy: true }
  }

  return {
    subtotal: subtotal ?? 0,
    deliveryFee: deliveryFee ?? 0,
    totalPrice,
    isLegacy: false,
  }
}
