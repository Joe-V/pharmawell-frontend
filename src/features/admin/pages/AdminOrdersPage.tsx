import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Hash,
  Search,
  ShieldAlert,
  ShoppingBag,
  X,
} from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { createAdminOrderColumns } from '../../orders/components/AdminOrderRow.tsx'
import { OrderReviewDialog } from '../../orders/components/OrderReviewDialog.tsx'
import { DataGrid, Pagination } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import {
  useAdminOrdersList,
  useReviewOrder,
  useUpdateOrderStatus,
} from '../../orders/hooks/useOrders.ts'
import { ApiException } from '../../../types/api'
import { OrderStatus, type Order } from '../../orders/types/order.ts'

const STATUS_FILTER_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending Approval', value: OrderStatus.PendingApproval },
  { label: 'Confirmed', value: OrderStatus.Confirmed },
  { label: 'Out for Delivery', value: OrderStatus.OutForDelivery },
  { label: 'Delivered', value: OrderStatus.Delivered },
  { label: 'Cancelled', value: OrderStatus.Cancelled },
]

const RX_FILTER_OPTIONS = [
  { label: 'All Prescription Types', value: '' },
  { label: 'Rx Required Only', value: 'true' },
  { label: 'OTC Only', value: 'false' },
]

function getErrorText(error: unknown, fallback: string): string | null {
  if (!error) return null
  if (error instanceof ApiException) return error.message
  return fallback
}

export function AdminOrdersPage() {
  const navigate = useNavigate()

  const [orderIdInput, setOrderIdInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [rxFilter, setRxFilter] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [reviewTarget, setReviewTarget] = useState<{
    order: Order
    mode: 'approve' | 'reject'
  } | null>(null)

  const [statusTarget, setStatusTarget] = useState<{
    order: Order
    nextStatus: 'OutForDelivery' | 'Delivered'
  } | null>(null)

  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    message: string
  } | null>(null)

  const ordersQuery = useAdminOrdersList({
    pageNumber,
    pageSize,
    status: statusFilter ? (statusFilter as OrderStatus) : undefined,
    requiresPrescription:
      rxFilter === '' ? undefined : rxFilter === 'true',
  })

  const reviewMutation = useReviewOrder()
  const updateStatusMutation = useUpdateOrderStatus()

  const orders = ordersQuery.data?.items ?? []
  const totalCount = ordersQuery.data?.totalCount ?? 0

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = orderIdInput.trim().replace(/^#/, '')
    if (!cleaned || !/^\d+$/.test(cleaned)) {
      setFeedback({
        tone: 'error',
        message: 'Enter a valid numeric Order ID (e.g., 5001).',
      })
      return
    }
    navigate(`/admin/orders/${cleaned}`)
  }

  const columns = useMemo(
    () =>
      createAdminOrderColumns({
        onView: (order) => navigate(`/admin/orders/${order.orderId}`),
        onApprove: (order) => {
          reviewMutation.reset()
          setReviewTarget({ order, mode: 'approve' })
        },
        onReject: (order) => {
          reviewMutation.reset()
          setReviewTarget({ order, mode: 'reject' })
        },
        onAdvanceStatus: (order, nextStatus) => {
          updateStatusMutation.reset()
          setStatusTarget({ order, nextStatus })
        },
      }),
    [navigate, reviewMutation, updateStatusMutation]
  )

  const handleConfirmReview = async (payload: {
    approve: boolean
    reason?: string
  }) => {
    if (!reviewTarget) return
    try {
      await reviewMutation.mutateAsync({
        orderId: reviewTarget.order.orderId,
        payload,
      })
      setFeedback({
        tone: 'success',
        message: payload.approve
          ? `Order #${reviewTarget.order.orderId} approved and confirmed.`
          : `Order #${reviewTarget.order.orderId} rejected and stock restored.`,
      })
      setReviewTarget(null)
    } catch {
      // Error surfaced inside OrderReviewDialog
    }
  }

  const handleConfirmStatus = async () => {
    if (!statusTarget) return
    try {
      await updateStatusMutation.mutateAsync({
        orderId: statusTarget.order.orderId,
        payload: { status: statusTarget.nextStatus },
      })
      setFeedback({
        tone: 'success',
        message:
          statusTarget.nextStatus === 'OutForDelivery'
            ? `Order #${statusTarget.order.orderId} is now Out for Delivery.`
            : `Order #${statusTarget.order.orderId} marked as Delivered.`,
      })
      setStatusTarget(null)
    } catch {
      // Error surfaced inside ConfirmDialog
    }
  }

  const listError = getErrorText(ordersQuery.error, 'Could not load orders.')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Fulfillment &amp; Verification
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Orders Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verify prescription notes, approve or reject pending orders, and track delivery dispatch.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          className={
            feedback.tone === 'success'
              ? 'flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success-soft-foreground animate-dialog-in'
              : 'flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in'
          }
        >
          <div className="flex items-center gap-2">
            {feedback.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {listError ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => ordersQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* Server-Side Filter & Exact Order ID Lookup Toolbar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <form
          onSubmit={handleLookupSubmit}
          className="flex items-start gap-2 md:col-span-4"
        >
          <div className="flex-1">
            <Input
              aria-label="Lookup exact order ID"
              leftIcon={<Hash className="h-4 w-4" />}
              placeholder="Jump to Order ID (e.g., 102)"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            leftIcon={<Search className="h-4 w-4" />}
          >
            Find
          </Button>
        </form>

        <div className="md:col-span-4">
          <Select
            aria-label="Filter by order status"
            leftIcon={<ClipboardList className="h-4 w-4" />}
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPageNumber(1)
            }}
          />
        </div>

        <div className="md:col-span-4">
          <Select
            aria-label="Filter by prescription requirement"
            leftIcon={<ShieldAlert className="h-4 w-4" />}
            value={rxFilter}
            options={RX_FILTER_OPTIONS}
            onChange={(e) => {
              setRxFilter(e.target.value)
              setPageNumber(1)
            }}
          />
        </div>
      </div>

      {/* Orders Grid */}
      <DataGrid
        columns={columns}
        data={orders}
        getRowKey={(row) => row.orderId}
        onRowClick={(row) => navigate(`/admin/orders/${row.orderId}`)}
        isLoading={ordersQuery.isLoading}
        emptyIcon={<ShoppingBag className="h-8 w-8" />}
        emptyTitle="No orders found"
        emptyDescription="No orders match the selected status or prescription filters."
        caption="Pharmacy orders management"
      />

      {/* Server-Side Pagination */}
      <Pagination
        page={pageNumber}
        pageSize={pageSize}
        totalCount={totalCount}
        itemLabel="orders"
        onPageChange={setPageNumber}
        onPageSizeChange={(size) => {
          setPageSize(size)
          setPageNumber(1)
        }}
      />

      {/* Approve / Reject Dialog */}
      <OrderReviewDialog
        key={
          reviewTarget
            ? `${reviewTarget.order.orderId}-${reviewTarget.mode}`
            : 'closed'
        }
        open={Boolean(reviewTarget)}
        orderId={reviewTarget?.order.orderId ?? null}
        mode={reviewTarget?.mode ?? 'approve'}
        requiresPrescription={reviewTarget?.order.requiresPrescription}
        isLoading={reviewMutation.isPending}
        errorMessage={getErrorText(
          reviewMutation.error,
          'Could not submit order review.'
        )}
        onConfirm={handleConfirmReview}
        onClose={() => setReviewTarget(null)}
      />

      {/* Dispatch / Delivery Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        variant="primary"
        title={
          statusTarget?.nextStatus === 'OutForDelivery'
            ? `Dispatch Order #${statusTarget.order.orderId}`
            : `Confirm Delivery for Order #${statusTarget?.order.orderId ?? ''}`
        }
        description={
          statusTarget ? (
            statusTarget.nextStatus === 'OutForDelivery' ? (
              <>
                Mark order <strong>#{statusTarget.order.orderId}</strong> for{' '}
                <strong>{statusTarget.order.customerName}</strong> as{' '}
                <strong>Out for Delivery</strong>?
              </>
            ) : (
              <>
                Confirm that order <strong>#{statusTarget.order.orderId}</strong>{' '}
                has been <strong>Delivered</strong> to the customer?
              </>
            )
          ) : null
        }
        confirmLabel={
          statusTarget?.nextStatus === 'OutForDelivery'
            ? 'Mark Out for Delivery'
            : 'Mark Delivered'
        }
        isLoading={updateStatusMutation.isPending}
        errorMessage={getErrorText(
          updateStatusMutation.error,
          'Could not update delivery status.'
        )}
        onConfirm={handleConfirmStatus}
        onClose={() => setStatusTarget(null)}
      />
    </div>
  )
}
