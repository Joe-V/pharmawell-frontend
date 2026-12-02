import { Link } from 'react-router'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Package,
  Truck,
  XCircle,
} from 'lucide-react'
import { Button } from '../ui/Button'
import { DataGrid, type GridColumn } from '../shared'
import { formatEgp, formatOrderDateTime } from '../../lib/formatters'
import { OrderStatus, type RecentOrderItem } from '../../types/admin'

type RecentOrdersProps = {
  orders: RecentOrderItem[]
  isLoading?: boolean
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  [OrderStatus.Delivered]: {
    label: 'Delivered',
    badgeClass: 'bg-in-stock-bg text-in-stock',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Confirmed]: {
    label: 'Confirmed',
    badgeClass: 'bg-in-stock-bg text-in-stock',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  [OrderStatus.OutForDelivery]: {
    label: 'Out for Delivery',
    badgeClass: 'bg-info-soft text-info-soft-foreground',
    icon: <Truck className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Processing]: {
    label: 'Processing',
    badgeClass: 'bg-primary-soft text-primary',
    icon: <Package className="h-3.5 w-3.5" />,
  },
  [OrderStatus.PendingApproval]: {
    label: 'Pending Approval',
    badgeClass: 'bg-low-stock-bg text-low-stock',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  [OrderStatus.Cancelled]: {
    label: 'Cancelled',
    badgeClass: 'bg-out-of-stock-bg text-out-of-stock',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
}

const columns: GridColumn<RecentOrderItem>[] = [
  {
    id: 'orderNumber',
    label: 'Order #',
    width: 'minmax(6rem, 0.7fr)',
    render: (row) => (
      <Link
        to={`/admin/orders/${encodeURIComponent(row.orderId)}`}
        className="font-bold text-primary hover:underline"
      >
        #{row.orderNumber}
      </Link>
    ),
  },
  {
    id: 'customer',
    label: 'Customer',
    width: 'minmax(10rem, 1.3fr)',
    render: (row) => <span className="font-medium text-foreground">{row.customerName}</span>,
  },
  {
    id: 'items',
    label: 'Items',
    width: 'minmax(6rem, 0.7fr)',
    render: (row) => (
      <span className="text-muted-foreground">
        {row.itemsCount} {row.itemsCount === 1 ? 'item' : 'items'}
      </span>
    ),
  },
  {
    id: 'total',
    label: 'Total',
    width: 'minmax(7.5rem, 0.9fr)',
    render: (row) => (
      <span className="font-bold text-foreground tabular-nums">
        {formatEgp(row.totalAmount)}
      </span>
    ),
  },
  {
    id: 'status',
    label: 'Status',
    width: 'minmax(10rem, 1.1fr)',
    render: (row) => {
      const meta = ORDER_STATUS_META[row.status] ?? {
        label: row.status,
        badgeClass: 'bg-muted text-muted-foreground',
        icon: <Clock className="h-3.5 w-3.5" />,
      }
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
        >
          {meta.icon}
          {meta.label}
        </span>
      )
    },
  },
  {
    id: 'date',
    label: 'Order Date',
    width: 'minmax(11rem, 1.2fr)',
    render: (row) => (
      <span className="text-muted-foreground">{formatOrderDateTime(row.createdAt)}</span>
    ),
  },
  {
    id: 'actions',
    label: 'Actions',
    width: 'minmax(5.5rem, 0.6fr)',
    align: 'end',
    render: (row) => (
      <Link
        to={`/admin/orders/${encodeURIComponent(row.orderId)}`}
        aria-label={`View order #${row.orderNumber}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Eye className="h-4 w-4" />
      </Link>
    ),
  },
]

export function RecentOrders({ orders, isLoading = false }: RecentOrdersProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ClipboardList className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">Recent Orders</h2>
            <p className="text-xs text-muted-foreground">
              The latest orders placed on your pharmacy.
            </p>
          </div>
        </div>

        <Link to="/admin/orders">
          <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
            View All Orders
          </Button>
        </Link>
      </div>

      <DataGrid
        columns={columns}
        data={orders}
        getRowKey={(row) => row.orderId}
        isLoading={isLoading}
        skeletonRows={5}
        emptyTitle="No recent orders"
        emptyDescription="Orders placed by customers will appear here."
        caption="Recent orders"
      />
    </section>
  )
}