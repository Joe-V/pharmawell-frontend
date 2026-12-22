import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  User,
  X,
  XCircle,
} from 'lucide-react'
import { ConfirmDialog } from '../../admin/components/ConfirmDialog.tsx'
import { OrderItemsList } from '../components/OrderItemsList.tsx'
import { OrderPricingSummary } from '../components/OrderPricingSummary.tsx'
import { ReceiptActions } from '../components/ReceiptActions.tsx'
import { OrderProgress } from '../components/OrderProgress.tsx'
import { OrderStatusBadge } from '../components/OrderStatusBadge.tsx'
import { PrescriptionBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { useCancelOrder, useOrderDetail } from '../hooks/useOrders.ts'
import { ApiException } from '../../../types/api'
import { OrderStatus } from '../types/order.ts'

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

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const location = useLocation()
  const orderQuery = useOrderDetail(orderId)
  const cancelMutation = useCancelOrder()

  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const isJustPlaced = Boolean(
    (location.state as { orderPlaced?: boolean } | null)?.orderPlaced
  )
  const order = orderQuery.data

  const handleConfirmCancel = async () => {
    if (!order) return
    try {
      await cancelMutation.mutateAsync(order.orderId)
      setFeedback(
        'Your order has been cancelled and any reserved stock was restored.'
      )
      setConfirmCancelOpen(false)
    } catch {
      // Handled inside ConfirmDialog
    }
  }

  if (orderQuery.isLoading) {
    return (
      <main className="mx-auto max-w-350 px-5 py-12 sm:px-8 space-y-6">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted/40" />
        <div className="h-36 animate-pulse rounded-2xl bg-muted/40" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted/40" />
      </main>
    )
  }

  if (orderQuery.error || !order) {
    return (
      <main className="mx-auto grid min-h-96 max-w-350 place-items-center px-5 py-16 text-center">
        <div>
          <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Order not found
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Could not retrieve order details for ID #{orderId}.
          </p>
          <Link to="/my-orders" className="mt-6 inline-block">
            <Button size="md">Back to My Orders</Button>
          </Link>
        </div>
      </main>
    )
  }

  const isPending = order.status === OrderStatus.PendingApproval
  return (
    <>
      <div className="pb-16">
        {/* Just Placed Success Banner */}
        {isJustPlaced && (
          <section className="border-b border-success-border bg-success-soft px-5 py-4 text-success-soft-foreground animate-dialog-in">
            <div className="mx-auto flex max-w-350 items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5" aria-hidden="true"><path d="M5 13l4 4L19 7" className="animate-check-draw" /></svg>
              </span>
              <div className="text-sm">
                <strong className="font-bold">Order placed successfully!</strong>{' '}
                Your order has been received and is waiting for pharmacist approval.
              </div>
            </div>
          </section>
        )}

        {/* Screen Header */}
        <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
          <div className="mx-auto max-w-350 px-5 py-7 sm:px-8 xl:px-10">
            <Link
              to="/my-orders"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to My Orders
            </Link>

            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl tabular-nums">
                    Order #{order.orderId}
                  </h1>
                  <OrderStatusBadge status={order.status} />
                  <PrescriptionBadge
                    requiresPrescription={order.requiresPrescription}
                  />
                </div>

                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                  <Calendar className="h-4 w-4" />
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <ReceiptActions order={order} />

                {isPending && (
                  <Button
                    variant="destructive"
                    size="sm"
                    leftIcon={<XCircle className="h-4 w-4" />}
                    onClick={() => setConfirmCancelOpen(true)}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Screen Main Content */}
        <section className="mx-auto max-w-350 px-5 py-8 sm:px-8 xl:px-10 space-y-7">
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

          {/* Delivery Tracking Stepper */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                Delivery Tracking
              </h2>
              <span className="text-xs text-muted-foreground">
                Last update: {formatDateTime(order.updatedAt)}
              </span>
            </div>
            <OrderProgress
              status={order.status}
              rejectionReason={order.rejectionReason}
            />
          </div>

          {/* Prescription Callout */}
          {(order.requiresPrescription || order.prescriptionNote) && (
            <div className="rounded-2xl border border-warning-border bg-warning-soft/70 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-warning shadow-2xs">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-warning-soft-foreground">
                    Prescription Note Provided
                  </h3>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {order.prescriptionNote || 'No doctor reference was entered.'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    A licensed pharmacist verifies this note before packing your medication.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Items & Address Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <OrderItemsList items={order.items} totalPrice={order.totalPrice} />
              <div className="mt-5">
                <OrderPricingSummary order={order} />
              </div>
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
                <h3 className="border-b border-border pb-3 text-base font-bold text-foreground">
                  Delivery Details
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Recipient</p>
                      <p className="font-semibold text-foreground">
                        {order.customerName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Contact Phone</p>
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

                  <div className="flex items-start gap-2.5">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Fulfillment</p>
                      <p className="font-medium text-foreground">
                        Standard Delivery
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/20 bg-primary-soft/40 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-primary">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Certified Pharmacy Assurance</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  All medicines are temperature-inspected and sealed prior to courier dispatch.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Cancel Confirmation Dialog */}
        <ConfirmDialog
          open={confirmCancelOpen}
          title="Cancel Order"
          description={
            <>
              Are you sure you want to cancel order{' '}
              <strong className="text-foreground">#{order.orderId}</strong>? This
              will restore all reserved stock.
            </>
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
          onClose={() => setConfirmCancelOpen(false)}
        />
      </div>

    </>
  )
}
