import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { OrderStatus } from '../../types/order'

type StatusStyle = {
  label: string
  className: string
  icon: ReactNode
}

const STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  [OrderStatus.PendingApproval]: {
    label: 'Pending Approval',
    className: 'bg-pending-bg text-pending',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Confirmed]: {
    label: 'Confirmed',
    className: 'bg-confirmed-bg text-confirmed',
    icon: <PackageCheck className="h-3.5 w-3.5" />,
  },
  [OrderStatus.OutForDelivery]: {
    label: 'Out for Delivery',
    className: 'bg-delivery-bg text-delivery',
    icon: <Truck className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Delivered]: {
    label: 'Delivered',
    className: 'bg-delivered-bg text-delivered',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Cancelled]: {
    label: 'Cancelled',
    className: 'bg-cancelled-bg text-cancelled',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_STYLES[status] ?? STATUS_STYLES[OrderStatus.PendingApproval]

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        config.className,
      ].join(' ')}
    >
      {config.icon}
      <span>{config.label}</span>
    </span>
  )
}