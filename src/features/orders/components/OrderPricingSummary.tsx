import { formatEgp } from '../../../lib/formatters'
import { getOrderPricing } from '../utils/orderPricing.ts'
import type { Order } from '../types/order.ts'

export function OrderPricingSummary({ order }: { order: Order }) {
  const pricing = getOrderPricing(order)

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
      <h3 className="border-b border-border pb-3 text-base font-bold text-foreground">
        Pricing Summary
      </h3>
      <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span className="font-semibold text-foreground tabular-nums">{formatEgp(pricing.subtotal)}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Delivery Fee</span>
          <span className="font-semibold text-foreground tabular-nums">{formatEgp(pricing.deliveryFee)}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-foreground">
          <span>Final Total</span>
          <span className="text-primary tabular-nums">{formatEgp(pricing.totalPrice)}</span>
        </div>
      </div>
      {pricing.isLegacy ? (
        <p className="mt-3 text-xs text-muted-foreground">
          This historical order predates the detailed delivery breakdown.
        </p>
      ) : null}
    </div>
  )
}
