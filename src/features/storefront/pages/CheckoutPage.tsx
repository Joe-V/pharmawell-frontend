import { useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import {
  AlertCircle,
  ArrowLeft,
  CircleDollarSign,
  FileText,
  Lock,
  MapPin,
  Pill,
  ShoppingCart,
  Truck,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { useCart } from '../hooks/useCart.ts'
import { useCreateOrder } from '../../orders/hooks/useOrders.ts'
import { formatEgp } from '../../../lib/formatters'
import {
  createCheckoutSchema,
  type CheckoutFormValues,
} from '../../../schemas/checkoutSchema'
import { ApiException } from '../../../types/api'
import { ESTIMATED_DELIVERY_FEE } from '../../../lib/commerce.ts'

export function CheckoutPage() {
  const { user } = useAuth()
  const {
    items,
    itemCount,
    subtotal,
    requiresPrescription,
    removeItem,
    refreshCart,
    isPending: cartPending,
  } = useCart()

  const navigate = useNavigate()
  const createOrderMutation = useCreateOrder()

  const schema = useMemo(
    () => createCheckoutSchema(requiresPrescription),
    [requiresPrescription]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      shippingAddress: '',
      phoneNumber: user?.phoneNumber ?? '',
      prescriptionNote: '',
    },
  })

  const deliveryAmount = items.length ? ESTIMATED_DELIVERY_FEE : 0
  const grandTotal = subtotal + deliveryAmount

  const handlePlaceOrder = async (values: CheckoutFormValues) => {
    if (!items.length || createOrderMutation.isPending) return

    try {
      const order = await createOrderMutation.mutateAsync({
        shippingAddress: values.shippingAddress.trim(),
        phoneNumber: values.phoneNumber.trim(),
        prescriptionNote: values.prescriptionNote?.trim() || undefined,
      })

      // Omitting items asks the backend to place the saved cart and clear it atomically.
      // Refresh separately so a refresh failure never turns a successful order into a failure.
      void refreshCart().catch(() => undefined)
      navigate(`/my-orders/${order.orderId}`, {
        replace: true,
        state: { orderPlaced: true },
      })
    } catch {
      // Error message surfaced in banner below
    }
  }

  if (!items.length && !createOrderMutation.isSuccess) {
    return (
      <main className="mx-auto grid min-h-96 max-w-[1600px] place-items-center px-5 py-16 text-center">
        <div>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ShoppingCart className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Add medicines to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover shadow-xs"
          >
            Explore Medicines
          </Link>
        </div>
      </main>
    )
  }

  const errorMessage =
    createOrderMutation.error instanceof ApiException
      ? createOrderMutation.error.message
      : createOrderMutation.error
        ? 'Could not place your order. Please check your cart or try again.'
        : null

  return (
    <main className="pb-16">
      {/* Header */}
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-primary-soft/40">
        <div className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 xl:px-10">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to cart
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm your delivery details and submit your order for pharmacist review.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        <form
          id="checkout-form"
          onSubmit={handleSubmit(handlePlaceOrder)}
          noValidate
          className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_380px]"
        >
          <div className="space-y-6">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-sm font-medium text-destructive-soft-foreground">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Delivery & Contact Section */}
            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                Shipping Address
              </h2>

              <Input
                label="Full Delivery Address"
                required
                placeholder="Street name, building number, apartment/floor, city (e.g. 15 Tahrir St, Dokki, Giza)"
                error={errors.shippingAddress?.message}
                {...register('shippingAddress')}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Contact Phone Number"
                  required
                  type="tel"
                  placeholder="+20 10 1234 5678"
                  error={errors.phoneNumber?.message}
                  {...register('phoneNumber')}
                />

                <Input
                  label="Account Email"
                  disabled
                  defaultValue={user?.email ?? ''}
                  helperText="Receipt and status updates will be sent here."
                />
              </div>
            </section>

            {/* Prescription Note Section */}
            {requiresPrescription && (
              <section className="rounded-2xl border border-warning-border bg-warning-soft/70 p-6 space-y-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-warning shadow-2xs">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-warning-soft-foreground">
                      Prescription Verification Required
                    </h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      One or more medicines in your cart require a medical prescription.
                      Enter your prescribing doctor’s details, clinic name, or RX code below.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 pt-1">
                  <label
                    htmlFor="prescription-note"
                    className="text-sm font-semibold text-foreground"
                  >
                    Prescription Reference / Doctor Note
                    <span className="ml-1 text-destructive">*</span>
                  </label>
                  <textarea
                    id="prescription-note"
                    rows={3}
                    placeholder="e.g., Dr. Samir Mahmoud — Clinic Rx #88412, Augmentin 1g twice daily"
                    aria-invalid={Boolean(errors.prescriptionNote)}
                    className={[
                      'w-full rounded-xl border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-subtle-foreground focus:outline-none focus:ring-3',
                      errors.prescriptionNote
                        ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
                        : 'border-input focus:border-ring focus:ring-focus-halo',
                    ].join(' ')}
                    {...register('prescriptionNote')}
                  />
                  {errors.prescriptionNote?.message && (
                    <p className="text-xs font-medium text-destructive">
                      {errors.prescriptionNote.message}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Delivery & Payment Badges */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-primary/30 bg-primary-soft/40 p-5">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Standard Delivery</p>
                    <p className="text-xs text-muted-foreground">Arrives within 1–2 days · EGP 25.00</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/30 bg-primary-soft/40 p-5">
                <div className="flex items-center gap-3">
                  <CircleDollarSign className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Cash on Delivery</p>
                    <p className="text-xs text-muted-foreground">Pay upon receiving your order</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Items Summary */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <h2 className="border-b border-border pb-3.5 text-lg font-bold text-foreground">
                Order Summary ({itemCount})
              </h2>

              <div className="max-h-80 divide-y divide-border overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 py-3 text-sm"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Pill className="h-5 w-5 text-primary" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} × {formatEgp(item.unitPrice)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-foreground tabular-nums">
                        {formatEgp(item.lineTotal)}
                      </p>
                      <button
                        type="button"
                        onClick={() => void removeItem(item.productId)}
                        disabled={cartPending}
                        className="mt-1 text-xs text-muted-foreground hover:text-destructive cursor-pointer disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <strong className="text-foreground tabular-nums">
                    {formatEgp(subtotal)}
                  </strong>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fee</span>
                  <strong className="text-foreground tabular-nums">
                    {formatEgp(deliveryAmount)}
                  </strong>
                </div>

                <div className="flex justify-between rounded-xl bg-primary-soft p-3 text-base font-extrabold text-foreground">
                  <span>Total</span>
                  <span className="text-primary tabular-nums">
                    {formatEgp(grandTotal)}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <Button
                  type="submit"
                  form="checkout-form"
                  size="lg"
                  fullWidth
                  isLoading={createOrderMutation.isPending}
                  leftIcon={<Lock className="h-4 w-4" />}
                >
                  Confirm &amp; Place Order
                </Button>
              </div>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                Your order will be verified by a pharmacist upon submission.
              </p>
            </div>
          </aside>
        </form>
      </section>
    </main>
  )
}
