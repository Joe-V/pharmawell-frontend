import { Check, Clock, PackageCheck, Truck, XCircle } from 'lucide-react'
import { OrderStatus } from '../types/order.ts'

const STEPS = [
  { status: OrderStatus.PendingApproval, label: 'Pending Approval', icon: Clock },
  { status: OrderStatus.Confirmed, label: 'Confirmed', icon: PackageCheck },
  { status: OrderStatus.OutForDelivery, label: 'Out for Delivery', icon: Truck },
  { status: OrderStatus.Delivered, label: 'Delivered', icon: Check },
] as const

const STEP_INDEX: Record<OrderStatus, number> = {
  [OrderStatus.PendingApproval]: 0,
  [OrderStatus.Confirmed]: 1,
  [OrderStatus.OutForDelivery]: 2,
  [OrderStatus.Delivered]: 3,
  [OrderStatus.Cancelled]: -1,
}

type OrderProgressProps = {
  status: OrderStatus
  rejectionReason?: string | null
}

export function OrderProgress({ status, rejectionReason }: OrderProgressProps) {
  if (status === OrderStatus.Cancelled) {
    return (
      <div className="rounded-2xl border border-destructive-border bg-destructive-soft p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-destructive">
            <XCircle className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-destructive-soft-foreground">
              Order Cancelled
            </p>
            <p className="mt-0.5 text-xs text-destructive-soft-foreground/90">
              {rejectionReason
                ? `Reason: ${rejectionReason}`
                : 'This order was cancelled and any reserved stock was restored.'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const currentIdx = STEP_INDEX[status] ?? 0

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, index) => {
        const Icon = step.icon
        const isCompleted = index < currentIdx
        const isCurrent = index === currentIdx

        return (
          <div
            key={step.status}
            className={[
              'flex items-center gap-2.5 rounded-xl border p-3 transition-colors',
              isCurrent
                ? 'border-primary bg-primary-soft/70'
                : isCompleted
                  ? 'border-success-border bg-success-soft/60'
                  : 'border-border bg-muted/30',
            ].join(' ')}
          >
            <span
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                isCurrent
                  ? 'bg-primary text-primary-foreground'
                  : isCompleted
                    ? 'bg-success text-success-foreground'
                    : 'bg-card text-muted-foreground',
              ].join(' ')}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle-foreground">
                Step {index + 1}
              </p>
              <p className="truncate text-xs font-bold text-foreground">
                {step.label}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
