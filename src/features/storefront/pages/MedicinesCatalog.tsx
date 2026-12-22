import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import {
  AlertTriangle,
  Filter,
  FolderKanban,
  Minus,
  Pill,
  Plus,
  Search,
  ShoppingCart,
  X,
} from 'lucide-react'
import { Pagination, PrescriptionBadge, StockBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { useCart } from '../hooks/useCart.ts'
import { useCategoryOptions, useProductsList } from '../hooks/useProducts.ts'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'
import type { Product } from '../types/product.ts'
import { AddToMedicationListDialog } from '../../medication-lists/components/AddToMedicationListDialog.tsx'

const PAGE_SIZE = 8

function MedicineCatalogCard({ product }: { product: Product }) {
  const navigate = useNavigate()
  const { addItem, items, updateQuantity, isPending } = useCart()

  const inCartQuantity =
    items.find((item) => item.productId === product.productId)?.quantity ?? 0

  const openProduct = () => navigate(`/products/${product.productId}`)

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button, a, input, select, textarea')) {
      return
    }
    openProduct()
  }

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openProduct()
    }
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`View ${product.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div>
        <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl bg-muted/40 p-2">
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

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="truncate rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {product.categoryName}
          </span>
          <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
        </div>

        <h3 className="mt-2 line-clamp-1 text-base font-bold text-foreground transition-colors group-hover:text-primary">
          {product.name}
        </h3>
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

      <div className="mt-4 space-y-2 pt-2">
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
        <div className="flex justify-end">
          <AddToMedicationListDialog product={product} compact />
        </div>
      </div>
    </article>
  )
}

export function MedicinesCatalog() {
  const [searchParams, setSearchParams] = useSearchParams()

  const urlSearch = searchParams.get('search') ?? ''
  const urlCategory = searchParams.get('categoryId') ?? ''
  const urlPage = Number(searchParams.get('page') ?? '1')

  const [searchInput, setSearchInput] = useState(urlSearch)
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch)
  const [page, setPage] = useState(Number.isInteger(urlPage) && urlPage > 0 ? urlPage : 1)

  const categoriesQuery = useCategoryOptions()
  const categories = categoriesQuery.data ?? []

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const productsQuery = useProductsList({
    pageNumber: page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    categoryId: urlCategory ? Number(urlCategory) : undefined,
  })

  const products = productsQuery.data?.items ?? []
  const totalCount = productsQuery.data?.totalCount ?? 0

  const handleSelectCategory = (catId: string) => {
    const next = new URLSearchParams(searchParams)
    if (catId) {
      next.set('categoryId', catId)
    } else {
      next.delete('categoryId')
    }
    next.set('page', '1')
    setSearchParams(next, { replace: true })
    setPage(1)
  }

  const handleClearAll = () => {
    setSearchInput('')
    setDebouncedSearch('')
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  const activeCategory = categories.find((c) => String(c.categoryId) === urlCategory)

  return (
    <main className="pb-16">
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
          <p className="text-sm font-medium text-primary">
            <Link to="/" className="hover:underline">Home</Link>
            <span className="mx-2 text-muted-foreground">›</span> Medicines
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Medicines Catalog
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse our full pharmacy catalog with search and category filtering.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-7 px-5 py-8 sm:px-8 lg:grid-cols-[280px_1fr] xl:px-10">
        {/* Categories Sidebar Filter */}
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="flex items-center gap-2 font-bold text-foreground text-sm">
              <Filter className="h-4 w-4 text-primary" />
              Categories
            </span>
            {(urlCategory || searchInput) && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSelectCategory('')}
              className={[
                'flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors',
                !urlCategory
                  ? 'bg-primary text-primary-foreground shadow-2xs'
                  : 'text-foreground hover:bg-muted',
              ].join(' ')}
            >
              <span>All Categories</span>
            </button>

            {categories.map((cat) => {
              const isSelected = String(cat.categoryId) === urlCategory
              return (
                <button
                  key={cat.categoryId}
                  type="button"
                  onClick={() => handleSelectCategory(String(cat.categoryId))}
                  className={[
                    'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground shadow-2xs'
                      : 'text-foreground hover:bg-muted',
                  ].join(' ')}
                >
                  <span className="truncate">{cat.name}</span>
                  {cat.requiresPrescription && (
                    <span
                      className={[
                        'shrink-0 text-[10px] font-bold',
                        isSelected ? 'text-primary-foreground/80' : 'text-warning',
                      ].join(' ')}
                    >
                      Rx
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </aside>

        {/* Search Bar + Grid */}
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search medicines by name or active ingredient..."
                className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-10 text-sm text-foreground placeholder:text-subtle-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-focus-halo shadow-xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {activeCategory && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
                <FolderKanban className="h-3.5 w-3.5" />
                {activeCategory.name}
              </span>
            )}
          </div>

          {productsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted/40" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-xs">
              <div>
                <Search className="mx-auto h-10 w-10 text-primary/60" />
                <h2 className="mt-3 text-lg font-bold text-foreground">
                  No medicines found
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try clearing your search query or selecting a different category.
                </p>
                <Button variant="secondary" size="sm" className="mt-4" onClick={handleClearAll}>
                  Clear filters
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {products.map((product) => (
                <MedicineCatalogCard key={product.productId} product={product} />
              ))}
            </div>
          )}

          {/* Server-Side Pagination */}
          <div className="pt-2">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              totalCount={totalCount}
              onPageChange={(nextPage) => {
                setPage(nextPage)
                const next = new URLSearchParams(searchParams)
                next.set('page', String(nextPage))
                setSearchParams(next, { replace: true })
              }}
              itemLabel="medicines"
            />
          </div>
        </div>
      </section>
    </main>
  )
}
