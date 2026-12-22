import { useState } from 'react'
import {
  AlertTriangle,
  ChevronRight,
  Minus,
  PackageCheck,
  Pill,
  Plus,
  ShoppingCart,
  Truck,
} from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PrescriptionBadge, StockBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { useCart } from '../hooks/useCart.ts'
import { useProductDetail } from '../hooks/useProducts.ts'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'
import { AddToMedicationListDialog } from '../../medication-lists/components/AddToMedicationListDialog.tsx'

export function MedicineDetailsPage() {
  const { productId } = useParams<{ productId: string }>()
  const { data: product, isLoading, error } = useProductDetail(productId)
  const { addItem, items, updateQuantity, isPending } = useCart()

  const [quantityToAdd, setQuantityToAdd] = useState(1)

  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 xl:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-3xl bg-muted/40" />
          <div className="space-y-4">
            <div className="h-8 w-40 animate-pulse rounded-xl bg-muted/40" />
            <div className="h-10 w-80 animate-pulse rounded-xl bg-muted/40" />
            <div className="h-24 animate-pulse rounded-xl bg-muted/40" />
          </div>
        </div>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="mx-auto grid min-h-96 max-w-[1600px] place-items-center px-5 py-16 text-center">
        <div>
          <Pill className="mx-auto h-12 w-12 text-primary/60" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Medicine not found
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This product ID does not exist or was removed from the catalog.
          </p>
          <Link to="/products" className="mt-5 inline-block">
            <Button size="md">Browse Medicines</Button>
          </Link>
        </div>
      </main>
    )
  }

  const inCartQuantity =
    items.find((item) => item.productId === product.productId)?.quantity ?? 0

  return (
    <main className="pb-16">
      <div className="mx-auto max-w-[1600px] px-5 py-6 sm:px-8 xl:px-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-primary sm:text-sm">
          <Link to="/" className="hover:underline">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <Link to="/products" className="hover:underline">Medicines</Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <Link
            to={`/products?categoryId=${product.categoryId}`}
            className="hover:underline"
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="truncate text-muted-foreground">{product.name}</span>
        </nav>

        {/* Product Details Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Product Image Stage */}
          <section className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card p-8 shadow-xs lg:col-span-5">
            <div className="flex h-80 w-full items-center justify-center overflow-hidden rounded-2xl bg-muted/40 p-6">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <Pill className="h-24 w-24 text-primary/40" />
              )}
            </div>
          </section>

          {/* Details & Actions */}
          <section className="space-y-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/products?categoryId=${product.categoryId}`}
                  className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {product.categoryName}
                </Link>
                <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-2 text-base font-medium text-muted-foreground">
                Active Ingredient: <strong className="text-foreground">{product.activeIngredient}</strong>
              </p>
            </div>

            <div className="flex items-center justify-between border-y border-border py-4">
              <span className="text-3xl font-extrabold text-foreground tabular-nums">
                {formatEgp(product.price)}
              </span>
              <StockBadge
                quantity={product.stockQuantity}
                threshold={DEFAULT_LOW_STOCK_THRESHOLD}
                showCount
              />
            </div>

            {/* Cart & Quantity Controls */}
            <div className="space-y-4">
              {!product.inStock ? (
                <div className="flex items-center gap-2 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-sm font-bold text-destructive-soft-foreground">
                  <AlertTriangle className="h-5 w-5" />
                  Currently out of stock. Check back soon for availability.
                </div>
              ) : inCartQuantity ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary-soft p-3">
                    <span className="text-sm font-bold text-primary">
                      Already in cart ({inCartQuantity})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          void updateQuantity(product.productId, inCartQuantity - 1)
                        }
                        className="grid h-9 w-9 place-items-center rounded-xl bg-card text-primary shadow-xs hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-bold tabular-nums">
                        {inCartQuantity}
                      </span>
                      <button
                        type="button"
                        disabled={isPending || inCartQuantity >= product.stockQuantity}
                        onClick={() =>
                          void updateQuantity(product.productId, inCartQuantity + 1)
                        }
                        className="grid h-9 w-9 place-items-center rounded-xl bg-card text-primary shadow-xs hover:bg-primary hover:text-primary-foreground disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <Link to="/cart" className="block">
                    <Button size="lg" fullWidth>
                      View Cart &amp; Checkout
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex h-12 items-center rounded-xl border border-border bg-card p-1">
                    <button
                      type="button"
                      disabled={quantityToAdd <= 1}
                      onClick={() => setQuantityToAdd((prev) => Math.max(1, prev - 1))}
                      className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-bold tabular-nums">
                      {quantityToAdd}
                    </span>
                    <button
                      type="button"
                      disabled={quantityToAdd >= product.stockQuantity}
                      onClick={() =>
                        setQuantityToAdd((prev) =>
                          Math.min(product.stockQuantity, prev + 1)
                        )
                      }
                      className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    size="lg"
                    isLoading={isPending}
                    leftIcon={<ShoppingCart className="h-4 w-4" />}
                    onClick={() => void addItem(product.productId, quantityToAdd)}
                    className="flex-1"
                  >
                    Add to Cart
                  </Button>
                </div>
              )}
              <AddToMedicationListDialog product={product} />
            </div>

            {/* Trust Assurances */}
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5">
                <Truck className="h-5 w-5 text-primary shrink-0" />
                <span className="text-xs font-semibold text-foreground">
                  Fast delivery within 1–2 days
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5">
                <PackageCheck className="h-5 w-5 text-primary shrink-0" />
                <span className="text-xs font-semibold text-foreground">
                  100% genuine and verified medicine
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
