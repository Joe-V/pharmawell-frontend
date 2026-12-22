import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Truck,
  User,
  X,
  XCircle,
} from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { OrderItemsList } from '../../orders/components/OrderItemsList.tsx'
import { OrderPricingSummary } from '../../orders/components/OrderPricingSummary.tsx'
import { ReceiptActions } from '../../orders/components/ReceiptActions.tsx'
import { OrderProgress } from '../../orders/components/OrderProgress.tsx'
import { OrderReviewDialog } from '../../orders/components/OrderReviewDialog.tsx'
import { OrderStatusBadge } from '../../orders/components/OrderStatusBadge.tsx'
import { PrescriptionBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import {
  useOrderDetail,
  useReviewOrder,
  useUpdateOrderStatus,
} from '../../orders/hooks/useOrders.ts'
import { ApiException } from '../../../types/api'
import { OrderStatus } from '../../orders/types/order.ts'

function formatDateTime(isoDate?: string): string {
  if (!isoDate) return '—'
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

function getErrorText(error: unknown, fallback: string): string | null {
  if (!error) return null
  if (error instanceof ApiException) return error.message
  return fallback
}

export function AdminOrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const orderQuery = useOrderDetail(orderId)
  const reviewMutation = useReviewOrder()
  const updateStatusMutation = useUpdateOrderStatus()

  const [reviewMode, setReviewMode] = useState<'approve' | 'reject' | null>(null)
  const [nextStatusTarget, setNextStatusTarget] = useState<
    'OutForDelivery' | 'Delivered' | null
  >(null)
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    message: string
  } | null>(null)

  const order = orderQuery.data

  const handleConfirmReview = async (payload: {
    approve: boolean
    reason?: string
  }) => {
    if (!order) return
    try {
      await reviewMutation.mutateAsync({
        orderId: order.orderId,
        payload,
      })
      setFeedback({
        tone: 'success',
        message: payload.approve
          ? `Order #${order.orderId} has been approved.`
          : `Order #${order.orderId} was rejected and stock restored.`,
      })
      setReviewMode(null)
    } catch {
      // Surfaced inside OrderReviewDialog
    }
  }

  const handleConfirmStatus = async () => {
    if (!order || !nextStatusTarget) return
    try {
      await updateStatusMutation.mutateAsync({
        orderId: order.orderId,
        payload: { status: nextStatusTarget },
      })
      setFeedback({
        tone: 'success',
        message:
          nextStatusTarget === 'OutForDelivery'
            ? `Order #${order.orderId} is now Out for Delivery.`
            : `Order #${order.orderId} marked as Delivered.`,
      })
      setNextStatusTarget(null)
    } catch {
      // Surfaced inside ConfirmDialog
    }
  }

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    )
  }

  if (orderQuery.error || !order) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <div className="rounded-2xl border border-destructive-border bg-destructive-soft p-6 text-center text-destructive-soft-foreground">
          <AlertCircle className="mx-auto h-8 w-8" />
          <h2 className="mt-2 text-lg font-bold">Order not found</h2>
          <p className="mt-1 text-sm">
            {getErrorText(orderQuery.error, 'Could not load this order.')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Order #{order.orderId}
            </h1>
            <OrderStatusBadge status={order.status} />
            <PrescriptionBadge requiresPrescription={order.requiresPrescription} />
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        {/* Contextual Pharmacist Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <ReceiptActions order={order} />
          {order.status === OrderStatus.PendingApproval ? (
            <>
              <Button
                variant="destructive"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={() => {
                  reviewMutation.reset()
                  setReviewMode('reject')
                }}
              >
                Reject Order
              </Button>
              <Button
                variant="primary"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => {
                  reviewMutation.reset()
                  setReviewMode('approve')
                }}
              >
                Approve Order
              </Button>
            </>
          ) : null}

          {order.status === OrderStatus.Confirmed ? (
            <Button
              variant="primary"
              leftIcon={<Truck className="h-4 w-4" />}
              onClick={() => {
                updateStatusMutation.reset()
                setNextStatusTarget('OutForDelivery')
              }}
            >
              Mark Out for Delivery
            </Button>
          ) : null}

          {order.status === OrderStatus.OutForDelivery ? (
            <Button
              variant="primary"
              leftIcon={<PackageCheck className="h-4 w-4" />}
              onClick={() => {
                updateStatusMutation.reset()
                setNextStatusTarget('Delivered')
              }}
            >
              Mark Delivered
            </Button>
          ) : null}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success-soft-foreground animate-dialog-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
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

      {/* Progress Tracker */}
      <OrderProgress
        status={order.status}
        rejectionReason={order.rejectionReason}
      />

      {/* Prescription Review Box */}
      {(order.requiresPrescription || order.prescriptionNote) && (
        <div className="rounded-2xl border border-warning-border bg-warning-soft/70 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-warning">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-warning-soft-foreground">
                Prescription Verification Note
              </h2>
              <p className="mt-1 text-sm font-medium text-foreground">
                {order.prescriptionNote || 'No prescription note provided.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Items + Customer Info Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <OrderItemsList items={order.items} totalPrice={order.totalPrice} />
          <div className="mt-5">
            <OrderPricingSummary order={order} />
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-base font-bold text-foreground">
              Customer &amp; Delivery
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Customer</p>
                  <p className="font-semibold text-foreground">
                    {order.customerName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="truncate font-medium text-foreground">
                    {order.customerEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium text-foreground">
                    {order.phoneNumber}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Shipping Address</p>
                  <p className="font-medium text-foreground">
                    {order.shippingAddress}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-3 text-xs text-muted-foreground">
              Last updated: {formatDateTime(order.updatedAt)}
            </div>
          </div>
        </aside>
      </div>

      {/* Review Dialog */}
      <OrderReviewDialog
        key={`${order.orderId}-${reviewMode ?? 'closed'}`}
        open={Boolean(reviewMode)}
        orderId={order.orderId}
        mode={reviewMode ?? 'approve'}
        requiresPrescription={order.requiresPrescription}
        isLoading={reviewMutation.isPending}
        errorMessage={getErrorText(
          reviewMutation.error,
          'Could not submit order review.'
        )}
        onConfirm={handleConfirmReview}
        onClose={() => setReviewMode(null)}
      />

      {/* Dispatch / Delivery Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(nextStatusTarget)}
        variant="primary"
        title={
          nextStatusTarget === 'OutForDelivery'
            ? `Dispatch Order #${order.orderId}`
            : `Confirm Delivery for Order #${order.orderId}`
        }
        description={
          nextStatusTarget === 'OutForDelivery' ? (
            <>
              Mark order <strong>#{order.orderId}</strong> as{' '}
              <strong>Out for Delivery</strong>?
            </>
          ) : (
            <>
              Confirm that order <strong>#{order.orderId}</strong> has been{' '}
              <strong>Delivered</strong>?
            </>
          )
        }
        confirmLabel={
          nextStatusTarget === 'OutForDelivery'
            ? 'Mark Out for Delivery'
            : 'Mark Delivered'
        }
        isLoading={updateStatusMutation.isPending}
        errorMessage={getErrorText(
          updateStatusMutation.error,
          'Could not update order status.'
        )}
        onConfirm={handleConfirmStatus}
        onClose={() => setNextStatusTarget(null)}
      />
    </div>
  )
}
