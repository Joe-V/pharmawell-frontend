import { AlertTriangle, Minus, Pill, Plus, ShoppingCart } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { PrescriptionBadge, StockBadge } from '../../../components/shared'
import { useCart } from '../hooks/useCart.ts'
import { useProductsList } from '../hooks/useProducts.ts'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'
import { AddToMedicationListDialog } from '../../medication-lists/components/AddToMedicationListDialog.tsx'

export function Medicines() {
  const navigate = useNavigate()
  const { addItem, items, updateQuantity, isPending } = useCart()

  const { data, isLoading } = useProductsList({
    pageNumber: 1,
    pageSize: 8,
  })

  const products = data?.items ?? []

  return (
    <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 sm:py-16 xl:px-10">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Pharmacy essentials
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Explore Medicines
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Top-rated and prescription healthcare essentials.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-primary-hover"
        >
          View Full Catalog →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-muted/40" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-sm text-muted-foreground">
          No medicines available in the catalog yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const inCartQuantity =
              items.find((item) => item.productId === product.productId)?.quantity ?? 0

            return (
              <article
                key={product.productId}
                role="link"
                tabIndex={0}
                aria-label={`View ${product.name}`}
                onClick={(event) => {
                  if (
                    (event.target as HTMLElement).closest(
                      'button, a, input, select, textarea',
                    )
                  ) {
                    return
                  }
                  navigate(`/products/${product.productId}`)
                }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/products/${product.productId}`)
                  }
                }}
                className="glass-card group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
              >
                <div>
                  {/* Image / Thumbnail */}
                  <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-image-surface p-4">
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-primary/10 dark:from-white/5" />
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Pill className="h-10 w-10 text-primary/60" />
                    )}
                    <div className="absolute left-3 top-3">
                      <StockBadge
                        quantity={product.stockQuantity}
                        threshold={DEFAULT_LOW_STOCK_THRESHOLD}
                      />
                    </div>
                    <div className="absolute right-3 top-3">
                      <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="mt-4">
                    <span className="inline-flex max-w-full truncate rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
                      {product.categoryName}
                    </span>
                  </div>

                  {/* Title & Info */}
                  <h3 className="mt-2 line-clamp-1 text-base font-bold text-foreground transition-colors group-hover:text-primary">
                    {product.name}
                  </h3>

                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {product.activeIngredient}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <p className="text-lg font-extrabold text-foreground tabular-nums">
                      {formatEgp(product.price)}
                    </p>
                  </div>
                </div>

                {/* Cart Action */}
                <div className="mt-5 space-y-1 pt-1">
                  {!product.inStock ? (
                    <div className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-disabled text-xs font-bold text-disabled-foreground">
                      <AlertTriangle className="h-3.5 w-3.5" /> Out of Stock
                    </div>
                  ) : inCartQuantity ? (
                    <div className="flex h-11 items-center justify-between rounded-xl border border-primary/30 bg-primary-soft px-1 text-primary">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          void updateQuantity(product.productId, inCartQuantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg hover:bg-card disabled:opacity-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold tabular-nums">
                        In Cart ({inCartQuantity})
                      </span>
                      <button
                        type="button"
                        disabled={isPending || inCartQuantity >= product.stockQuantity}
                        onClick={() =>
                          void updateQuantity(product.productId, inCartQuantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg hover:bg-card disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => void addItem(product.productId, 1)}
                      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-xs transition-all duration-150 hover:bg-primary-hover active:scale-[0.98] disabled:opacity-50"
                    >
                      <ShoppingCart className="h-4 w-4" /> Add to Cart
                    </button>
                  )}
                  <div className="flex justify-end">
                    <AddToMedicationListDialog product={product} compact />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
