import { CheckCircle2, Eye, PackageCheck, Truck, XCircle } from 'lucide-react'
import { formatEgp } from '../../../lib/formatters'
import { OrderStatus, type Order } from '../types/order.ts'
import { RowActions, type RowActionItem } from '../../admin/components/RowActions.tsx'
import { PrescriptionBadge, type GridColumn } from '../../../components/shared'
import { OrderStatusBadge } from './OrderStatusBadge.tsx'

type AdminOrderColumnActions = {
  onView: (order: Order) => void
  onApprove: (order: Order) => void
  onReject: (order: Order) => void
  onAdvanceStatus: (order: Order, nextStatus: 'OutForDelivery' | 'Delivered') => void
}

function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function createAdminOrderColumns({
  onView,
  onApprove,
  onReject,
  onAdvanceStatus,
}: AdminOrderColumnActions): GridColumn<Order>[] {
  return [
    {
      id: 'order',
      label: 'Order',
      width: 'minmax(8.5rem, 0.9fr)',
      render: (row) => (
        <div>
          <p className="font-bold text-foreground tabular-nums">#{row.orderId}</p>
          <p className="text-xs text-muted-foreground">
            {formatDateTime(row.createdAt)}
          </p>
        </div>
      ),
    },
    {
      id: 'customer',
      label: 'Customer',
      width: 'minmax(12rem, 1.3fr)',
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">
            {row.customerName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {row.phoneNumber || row.customerEmail}
          </p>
        </div>
      ),
    },
    {
      id: 'items',
      label: 'Items & Rx',
      width: 'minmax(11rem, 1.1fr)',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">
            {row.items.length} {row.items.length === 1 ? 'item' : 'items'}
          </span>
          <PrescriptionBadge requiresPrescription={row.requiresPrescription} />
        </div>
      ),
    },
    {
      id: 'total',
      label: 'Total (EGP)',
      width: 'minmax(7.5rem, 0.8fr)',
      render: (row) => (
        <span className="font-bold text-foreground tabular-nums">
          {formatEgp(row.totalPrice)}
        </span>
      ),
    },
    {
      id: 'status',
      label: 'Status',
      width: 'minmax(10rem, 1fr)',
      render: (row) => <OrderStatusBadge status={row.status} />,
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 'minmax(8rem, 0.7fr)',
      align: 'end',
      render: (row) => {
        const actions: RowActionItem[] = [
          {
            id: 'view',
            label: 'View order details',
            icon: <Eye className="h-4 w-4" />,
            onClick: () => onView(row),
          },
        ]

        if (row.status === OrderStatus.PendingApproval) {
          actions.push(
            {
              id: 'approve',
              label: 'Approve order',
              icon: <CheckCircle2 className="h-4 w-4" />,
              onClick: () => onApprove(row),
            },
            {
              id: 'reject',
              label: 'Reject order',
              icon: <XCircle className="h-4 w-4" />,
              onClick: () => onReject(row),
              tone: 'destructive',
            }
          )
        } else if (row.status === OrderStatus.Confirmed) {
          actions.push({
            id: 'dispatch',
            label: 'Mark Out for Delivery',
            icon: <Truck className="h-4 w-4" />,
            onClick: () => onAdvanceStatus(row, 'OutForDelivery'),
          })
        } else if (row.status === OrderStatus.OutForDelivery) {
          actions.push({
            id: 'deliver',
            label: 'Mark Delivered',
            icon: <PackageCheck className="h-4 w-4" />,
            onClick: () => onAdvanceStatus(row, 'Delivered'),
          })
        }

        return <RowActions actions={actions} />
      },
    },
  ]
}