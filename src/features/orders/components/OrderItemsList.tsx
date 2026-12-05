import { Pill } from 'lucide-react'
import { formatEgp } from '../../../lib/formatters'
import { PrescriptionBadge } from '../../../components/shared'
import type { OrderItem } from '../types/order.ts'

type OrderItemsListProps = {
  items: OrderItem[]
  totalPrice: number
}

export function OrderItemsList({ items, totalPrice }: OrderItemsListProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border bg-grid-header px-5 py-3.5">
        <h3 className="text-sm font-bold text-foreground">
          Order Items ({items.length})
        </h3>
      </div>

      <div className="divide-y divide-grid-divider">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Pill className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.name}
                  </p>
                  <PrescriptionBadge
                    requiresPrescription={item.requiresPrescription}
                  />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.quantity} × {formatEgp(item.unitPrice)}
                </p>
              </div>
            </div>

            <p className="text-sm font-bold text-foreground tabular-nums">
              {formatEgp(item.lineTotal)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-primary-soft/50 px-5 py-4">
        <span className="text-sm font-bold text-foreground">Total Amount</span>
        <span className="text-lg font-extrabold text-primary tabular-nums">
          {formatEgp(totalPrice)}
        </span>
      </div>
    </div>
  )
}