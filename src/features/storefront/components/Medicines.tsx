import { AlertTriangle, Minus, Pill, Plus, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { PrescriptionBadge, StockBadge } from '../../../components/shared'
import { useCart } from '../hooks/useCart.ts'
import { useProductsList } from '../hooks/useProducts.ts'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'

export function Medicines() {
  const { addItem, items, updateQuantity, isPending } = useCart()

  const { data, isLoading } = useProductsList({
    pageNumber: 1,
    pageSize: 8,
  })

  const products = data?.items ?? []

  return (
    <section className="mx-auto max-w-[1600px] px-5 pb-12 pt-4 sm:px-8 xl:px-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Explore Medicines
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Top-rated and prescription healthcare essentials.
          </p>
        </div>
        <Link
          to="/products"
          className="text-sm font-semibold text-primary hover:underline"
        >
          View Full Catalog →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted/40" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No medicines available in the catalog yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((product) => {
            const inCartQuantity =
              items.find((item) => item.productId === product.productId)?.quantity ?? 0

            return (
              <article
                key={product.productId}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  {/* Image / Thumbnail */}
                  <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl bg-muted/40 p-2">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Pill className="h-10 w-10 text-primary/60" />
                    )}
                  </div>

                  {/* Badges */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="truncate rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {product.categoryName}
                    </span>
                    <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
                  </div>

                  {/* Title & Info */}
                  <Link
                    to={`/products/${product.productId}`}
                    className="mt-2 block font-bold text-foreground hover:text-primary transition-colors"
                  >
                    <h3 className="line-clamp-1 text-base">{product.name}</h3>
                  </Link>

                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {product.activeIngredient}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-lg font-extrabold text-foreground tabular-nums">
                      {formatEgp(product.price)}
                    </p>
                    <StockBadge
                      quantity={product.stockQuantity}
                      threshold={DEFAULT_LOW_STOCK_THRESHOLD}
                    />
                  </div>
                </div>

                {/* Cart Action */}
                <div className="mt-4 pt-2">
                  {!product.inStock ? (
                    <div className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-disabled text-xs font-bold text-disabled-foreground">
                      <AlertTriangle className="h-3.5 w-3.5" /> Out of Stock
                    </div>
                  ) : inCartQuantity ? (
                    <div className="flex h-10 items-center justify-between rounded-xl border border-primary/30 bg-primary-soft px-1 text-primary">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          void updateQuantity(product.productId, inCartQuantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="grid h-8 w-8 place-items-center rounded-lg hover:bg-card disabled:opacity-50 cursor-pointer"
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
                        className="grid h-8 w-8 place-items-center rounded-lg hover:bg-card disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => void addItem(product.productId, 1)}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" /> Add to Cart
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
