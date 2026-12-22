import {
  AlertTriangle,
  FileText,
  Headphones,
  Minus,
  Pill,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router'
import { PrescriptionBadge } from '../../../components/shared'
import { useCart } from '../hooks/useCart.ts'
import { formatEgp } from '../../../lib/formatters'
import { ESTIMATED_DELIVERY_FEE } from '../../../lib/commerce.ts'
import { SaveCartAsMedicationListDialog } from '../../medication-lists/components/SaveCartAsMedicationListDialog.tsx'
import { CartSkeleton } from '../components/CartSkeleton.tsx'

function CartHeader() {
  return (
    <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-primary-soft/40">
      <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        <p className="flex items-center gap-2 text-sm font-medium text-primary">
          <ShoppingCart className="h-4 w-4" />
          <Link to="/" className="hover:underline">Home</Link>
          <span className="text-muted-foreground">&gt;</span> Shopping Cart
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Shopping Cart</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review your selected medicines, check stock availability, and proceed to checkout.</p>
      </div>
    </section>
  )
}

export function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    requiresPrescription,
    updateQuantity,
    removeItem,
    clearCart,
    isPending,
    isLoading,
    isRefreshing,
    hasData,
    loadError,
    actionError,
    clearActionError,
    refreshCart,
  } = useCart()

  const retryCart = () => {
    void refreshCart().catch(() => undefined)
  }

  const deliveryAmount = items.length ? ESTIMATED_DELIVERY_FEE : 0
  const grandTotal = subtotal + deliveryAmount

  if (isLoading) {
    return (
      <main className="pb-12">
        <CartHeader />
        <CartSkeleton />
      </main>
    )
  }

  if (loadError && !hasData) {
    return (
      <main className="pb-12">
        <CartHeader />
        <section className="mx-auto grid min-h-96 max-w-3xl place-items-center px-5 py-16 text-center sm:px-8">
          <div>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive-soft text-destructive">
              <ShoppingCart className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-2xl font-bold text-foreground">We couldn&apos;t load your cart</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">Please try again.</p>
            <button type="button" onClick={retryCart} className="mt-6 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover">
              Retry
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="pb-12">
      <CartHeader />

      {/* Main Grid */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-7 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:px-10">
        {actionError || loadError ? (
          <div className="lg:col-span-2 flex items-start gap-2 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-sm font-medium text-destructive-soft-foreground" role="alert">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1">
              <p>{actionError ?? 'Your cart could not be refreshed. Showing the last saved cart.'}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold">
                {loadError ? <button type="button" onClick={retryCart} className="cursor-pointer underline">Retry refresh</button> : null}
                {actionError ? <button type="button" onClick={clearActionError} className="cursor-pointer underline">Dismiss</button> : null}
              </div>
            </div>
          </div>
        ) : null}
        {isRefreshing ? <p className="lg:col-span-2 text-xs font-medium text-muted-foreground" role="status">Refreshing your cart...</p> : null}
        {items.length ? (
          <div className="space-y-4">
            {/* Prescription Banner if Rx items are present */}
            {requiresPrescription && (
              <div className="flex items-start gap-3 rounded-2xl border border-warning-border bg-warning-soft/80 p-4 text-sm text-warning-soft-foreground">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
                <div>
                  <p className="font-bold">Prescription Required</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Your cart contains prescription-only medication. You will be asked
                    to attach a doctor reference or prescription note during checkout.
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                  Your Cart{' '}
                  <span className="text-primary font-semibold">
                    ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </span>
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <SaveCartAsMedicationListDialog items={items} />
                  <button
                    type="button"
                    onClick={() => void clearCart()}
                    disabled={isPending}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-destructive-border bg-card px-3.5 py-2 text-sm font-semibold text-destructive transition-colors hover:bg-destructive-soft disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear Cart
                  </button>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-border">
                {items.map((item) => (
                  <article
                    key={item.productId}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                  >
                    {/* Thumbnail */}
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Pill className="h-8 w-8 text-primary" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {item.name}
                        </h3>
                        <PrescriptionBadge
                          requiresPrescription={item.requiresPrescription}
                        />
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>Unit: {formatEgp(item.unitPrice)}</span>
                        {item.inStock ? (
                          <span className="text-success font-medium">
                            {item.availableStock} in stock
                          </span>
                        ) : (
                          <span className="text-destructive font-bold flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> Out of stock
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-base font-extrabold text-foreground tabular-nums">
                        {formatEgp(item.lineTotal)}
                      </p>
                    </div>

                    {/* Quantity + Remove */}
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex items-center rounded-xl border border-border bg-background p-0.5">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            void updateQuantity(
                              item.productId,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="grid h-8 w-8 place-items-center rounded-lg text-primary transition-colors hover:bg-primary-soft disabled:opacity-50 cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>

                        <span className="grid h-8 min-w-9 place-items-center text-sm font-bold tabular-nums">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          disabled={
                            isPending || item.quantity >= item.availableStock
                          }
                          onClick={() =>
                            void updateQuantity(
                              item.productId,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="grid h-8 w-8 place-items-center rounded-lg text-primary transition-colors hover:bg-primary-soft disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => void removeItem(item.productId)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-card px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-xs">
            <div>
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <ShoppingCart className="h-8 w-8" />
              </span>
              <h2 className="mt-4 text-2xl font-bold text-foreground">
                Your cart is empty
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Browse our wide selection of certified medicines and health products.
              </p>
              <Link
                to="/products"
                className="mt-6 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover shadow-xs"
              >
                Explore Medicines
              </Link>
            </div>
          </div>
        )}

        {/* Order Summary Sidebar */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-xl font-bold text-foreground">Order Summary</h2>

            <div className="mt-6 space-y-3.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                <strong className="text-foreground tabular-nums">
                  {formatEgp(subtotal)}
                </strong>
              </div>

              <div className="flex justify-between text-muted-foreground">
                <span>Estimated Delivery</span>
                <strong className="text-foreground tabular-nums">
                  {formatEgp(deliveryAmount)}
                </strong>
              </div>

              <div className="flex justify-between border-t border-border pt-4 text-lg font-extrabold text-foreground">
                <span>Total</span>
                <span className="text-primary tabular-nums">
                  {formatEgp(grandTotal)}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className={[
                'mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-colors shadow-xs',
                items.length
                  ? 'bg-primary text-primary-foreground hover:bg-primary-hover'
                  : 'pointer-events-none bg-disabled text-disabled-foreground',
              ].join(' ')}
            >
              <ShoppingCart className="h-4 w-4" />
              Proceed to Checkout
            </Link>
          </div>

          {/* Pharmacy Trust Signals */}
          <div className="space-y-4 rounded-2xl border border-primary/20 bg-primary-soft/40 p-5">
            {[
              [Truck, 'Fast Delivery', 'Delivered to your door in 1–2 days'],
              [ShieldCheck, 'Genuine Medicines', '100% certified and temperature-controlled'],
              [Headphones, 'Pharmacist Support', 'Reach our medical team for any dosage inquiry'],
            ].map(([Icon, title, desc]) => {
              const FeatureIcon = Icon as typeof Truck
              return (
                <div key={title as string} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-2xs">
                    <FeatureIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">{title as string}</p>
                    <p className="text-xs text-muted-foreground">{desc as string}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </aside>
      </section>
    </main>
  )
}
