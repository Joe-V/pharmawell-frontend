import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  CornerDownLeft,
  Pill,
  Search,
  ShoppingCart,
  X,
} from 'lucide-react'
import { PrescriptionBadge } from '../../../components/shared'
import { formatEgp } from '../../../lib/formatters'
import { useCart } from '../hooks/useCart.ts'
import { useProductsList } from '../hooks/useProducts.ts'
import type { Product } from '../types/product.ts'

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selection, setSelection] = useState({ query: '', index: 0 })
  const { addItem, isPending } = useCart()
  const { data, isLoading } = useProductsList({
    search: debouncedQuery || undefined,
    pageSize: 6,
    pageNumber: 1,
  })

  const products = data?.items ?? []
  const selectedIndex =
    selection.query === query
      ? Math.min(selection.index, Math.max(products.length - 1, 0))
      : 0
  const selectedProduct = products[selectedIndex]

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedQuery(query.trim()), 250)
    return () => window.clearTimeout(timeoutId)
  }, [query])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (products.length === 0) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setSelection({ query, index: (selectedIndex + 1) % products.length })
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        setSelection({
          query,
          index: (selectedIndex - 1 + products.length) % products.length,
        })
      } else if (event.key === 'Enter' && selectedProduct) {
        event.preventDefault()
        navigate(`/products/${selectedProduct.productId}`)
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, onClose, open, products.length, query, selectedIndex, selectedProduct])

  if (!open) return null

  const openProduct = (product: Product) => {
    navigate(`/products/${product.productId}`)
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-20">
      <div
        className="fixed inset-0 bg-overlay backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search medicines"
        className="animate-dialog-in relative z-10 w-full max-w-[92vw] overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:max-w-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search medicines..."
            aria-label="Search medicines"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground sm:inline-flex">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {isLoading ? (
            <div className="space-y-2 p-2" aria-label="Loading medicines">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-xl bg-muted/60"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
              <AlertTriangle className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">
                No medicines found
              </p>
              <p className="text-xs text-muted-foreground">
                Try a different name or active ingredient.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {products.map((product, index) => (
                <div
                  key={product.productId}
                  role="option"
                  aria-selected={index === selectedIndex}
                  onMouseEnter={() => setSelection({ query, index })}
                  onClick={() => openProduct(product)}
                  className={`group flex cursor-pointer items-center gap-3 rounded-2xl p-3 transition-colors ${
                    index === selectedIndex
                      ? 'bg-primary-soft'
                      : 'hover:bg-muted'
                  }`}
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted/50 p-1.5">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <Pill className="h-6 w-6 text-primary/60" aria-hidden="true" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground">
                        {product.name}
                      </p>
                      <PrescriptionBadge
                        requiresPrescription={product.requiresPrescription}
                        className="hidden sm:inline-flex"
                      />
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {product.activeIngredient} · {product.categoryName}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-bold tabular-nums text-foreground">
                      {formatEgp(product.price)}
                    </span>
                    {product.inStock ? (
                      <button
                        type="button"
                        aria-label={`Add ${product.name} to cart`}
                        disabled={isPending}
                        onClick={(event) => {
                          event.stopPropagation()
                          void addItem(product.productId, 1)
                        }}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg bg-primary text-primary-foreground transition-all hover:bg-primary-hover active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    ) : (
                      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-muted-foreground">
                        Out
                      </span>
                    )}
                    {index === selectedIndex ? (
                      <CornerDownLeft
                        className="hidden h-4 w-4 text-primary sm:block"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-bold">↑</kbd>
            <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-bold">↓</kbd>
            <span>to navigate</span>
            <kbd className="ml-2 rounded border border-border bg-card px-1.5 py-0.5 font-bold">↵</kbd>
            <span>to open</span>
          </div>
          <button
            type="button"
            onClick={() => {
              navigate('/products')
              onClose()
            }}
            className="inline-flex cursor-pointer items-center gap-1 font-bold text-primary hover:text-primary-hover"
          >
            All catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
