import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Pill,
  ShoppingBag,
  X,
} from 'lucide-react'
import { ConfirmDialog } from '../../admin/components/ConfirmDialog.tsx'
import { OrderStatusBadge } from '../components/OrderStatusBadge.tsx'
import { Pagination, PrescriptionBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { useCancelOrder, useMyOrdersList } from '../hooks/useOrders.ts'
import { formatEgp } from '../../../lib/formatters'
import { ApiException } from '../../../types/api'
import { OrderStatus, type Order } from '../types/order.ts'

const STATUS_OPTIONS = [
  { label: 'All Orders', value: '' },
  { label: 'Pending Approval', value: OrderStatus.PendingApproval },
  { label: 'Confirmed', value: OrderStatus.Confirmed },
  { label: 'Out for Delivery', value: OrderStatus.OutForDelivery },
  { label: 'Delivered', value: OrderStatus.Delivered },
  { label: 'Cancelled', value: OrderStatus.Cancelled },
]

function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function MyOrdersPage() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const ordersQuery = useMyOrdersList({
    pageNumber: page,
    pageSize,
    status: statusFilter ? (statusFilter as OrderStatus) : undefined,
  })

  const cancelMutation = useCancelOrder()

  const orders = ordersQuery.data?.items ?? []
  const totalCount = ordersQuery.data?.totalCount ?? 0

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return
    try {
      await cancelMutation.mutateAsync(cancellingOrder.orderId)
      setFeedback(`Order #${cancellingOrder.orderId} was cancelled successfully.`)
      setCancellingOrder(null)
    } catch {
      // Error handled inside ConfirmDialog
    }
  }

  const errorMessage =
    ordersQuery.error instanceof ApiException
      ? ordersQuery.error.message
      : ordersQuery.error
        ? 'Could not load your orders.'
        : null

  return (
    <main className="pb-16">
      {/* Header */}
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
          <p className="text-sm font-medium text-primary">
            <Link to="/" className="hover:underline">Home</Link>
            <span className="mx-2 text-muted-foreground">›</span> My Orders
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your order fulfillment, review prescriptions, and view delivery history.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10 space-y-6">
        {/* Feedback Alert */}
        {feedback && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft p-4 text-sm text-success-soft-foreground animate-dialog-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{feedback}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="rounded-lg p-1 hover:bg-muted cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-sm text-destructive-soft-foreground animate-dialog-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={() => ordersQuery.refetch()}>
              Retry
            </Button>
          </div>
        )}

        {/* Toolbar Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-semibold text-foreground">
            Showing <span className="text-primary">{totalCount}</span> total orders
          </p>

          <div className="w-full sm:w-64">
            <Select
              aria-label="Filter orders by status"
              value={statusFilter}
              options={STATUS_OPTIONS}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>

        {/* Orders List */}
        {ordersQuery.isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted/40" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-xs">
            <div>
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <ShoppingBag className="h-8 w-8" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-foreground">
                No orders found
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {statusFilter
                  ? 'No orders match this status filter.'
                  : "You haven't placed any medicine orders yet."}
              </p>
              <Link to="/products" className="mt-6 inline-block">
                <Button size="md">Explore Catalog</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isPending = order.status === OrderStatus.PendingApproval

              return (
                <article
                  key={order.orderId}
                  className="overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-primary/40 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-lg font-bold text-foreground tabular-nums">
                          Order #{order.orderId}
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <PrescriptionBadge requiresPrescription={order.requiresPrescription} />
                      </div>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        Placed on {formatOrderDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                      <p className="text-xl font-extrabold text-primary tabular-nums">
                        {formatEgp(order.totalPrice)}
                      </p>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="py-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Items in Order ({order.items.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {order.items.map((item) => (
                        <span
                          key={item.productId}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          <Pill className="h-3 w-3 text-primary" />
                          <span>{item.name}</span>
                          <span className="text-muted-foreground font-bold">
                            ×{item.quantity}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <div className="min-w-0 flex-1 break-words text-xs text-muted-foreground">
                      Delivering to: <span className="font-medium text-foreground">{order.shippingAddress}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {isPending && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCancellingOrder(order)}
                        >
                          Cancel Order
                        </Button>
                      )}

                      <Button
                        size="sm"
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                        onClick={() => navigate(`/my-orders/${order.orderId}`)}
                      >
                        Track &amp; View Details
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="pt-2">
          <Pagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={setPage}
            itemLabel="orders"
          />
        </div>
      </section>

      {/* Cancel Order Dialog */}
      <ConfirmDialog
        open={Boolean(cancellingOrder)}
        title="Cancel Order"
        description={
          cancellingOrder ? (
            <>
              Are you sure you want to cancel order{' '}
              <strong className="text-foreground">#{cancellingOrder.orderId}</strong>?
              Your order will be cancelled and reserved medicines will be restored.
            </>
          ) : null
        }
        confirmLabel="Cancel Order"
        isLoading={cancelMutation.isPending}
        errorMessage={
          cancelMutation.error instanceof ApiException
            ? cancelMutation.error.message
            : cancelMutation.error
              ? 'Could not cancel order.'
              : null
        }
        onConfirm={handleConfirmCancel}
        onClose={() => setCancellingOrder(null)}
      />
    </main>
  )
}
