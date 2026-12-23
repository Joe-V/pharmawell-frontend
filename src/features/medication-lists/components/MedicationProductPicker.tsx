import { useEffect, useState } from 'react'
import { Plus, Search, Pill } from 'lucide-react'
import { Pagination, PrescriptionBadge, StockBadge } from '../../../components/shared'
import { Select } from '../../../components/ui/Select'
import { formatEgp } from '../../../lib/formatters'
import { useCategoryOptions, useProductsList } from '../../storefront/hooks/useProducts.ts'
import type { Product } from '../../storefront/types/product.ts'
import type { MedicationListDraftItem } from '../types/medicationList.ts'

type MedicationProductPickerProps = {
  selectedItems: MedicationListDraftItem[]
  onAdd: (product: Product) => void
}

const PAGE_SIZE = 6

export function MedicationProductPicker({
  selectedItems,
  onAdd,
}: MedicationProductPickerProps) {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)
  const categoriesQuery = useCategoryOptions()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const productsQuery = useProductsList({
    pageNumber: page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
  })
  const products = productsQuery.data?.items ?? []
  const totalCount = productsQuery.data?.totalCount ?? 0

  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
      <div>
        <h3 className="text-sm font-bold text-foreground">Add medicines</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Search by medicine name or active ingredient.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search medicines..."
            aria-label="Search medicines to add"
            className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-focus-halo"
          />
        </div>
        <Select
          aria-label="Filter medicines by category"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value)
            setPage(1)
          }}
          options={[
            { label: 'All categories', value: '' },
            ...(categoriesQuery.data ?? []).map((category) => ({
              label: category.name,
              value: String(category.categoryId),
            })),
          ]}
        />
      </div>

      {productsQuery.isError ? (
        <div className="rounded-xl border border-destructive-border bg-destructive-soft px-3 py-2 text-xs font-medium text-destructive-soft-foreground" role="alert">
          <p>Could not load medicines. Please try again.</p>
          <button type="button" onClick={() => void productsQuery.refetch().catch(() => undefined)} className="mt-1 cursor-pointer font-bold underline">Retry</button>
        </div>
      ) : productsQuery.isLoading ? (
        <div className="space-y-2" aria-label="Loading medicines">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-xl bg-muted/60" />
          ))}
        </div>
      ) : products.length ? (
        <div className="space-y-2">
          {products.map((product) => {
            const selected = selectedItems.find((item) => item.productId === product.productId)
            return (
              <div
                key={product.productId}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-2.5"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted/40 p-1">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt="" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <Pill className="h-5 w-5 text-primary/60" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-foreground">{product.name}</p>
                    <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {product.activeIngredient} · {formatEgp(product.price)}
                  </p>
                </div>
                <StockBadge quantity={product.stockQuantity} threshold={5} />
                <button
                  type="button"
                  onClick={() => onAdd(product)}
                  aria-label={`${selected ? 'Increase' : 'Add'} ${product.name} in list`}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {selected ? `Add (${selected.quantity})` : 'Add'}
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
          No medicines match your search.
        </p>
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
        onPageChange={setPage}
        itemLabel="medicines"
      />
    </section>
  )
}
