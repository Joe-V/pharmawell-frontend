import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Package,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import type { ProductSubmitValues } from '../components/ProductForm.tsx'
import { createProductColumns } from '../components/ProductRow.tsx'
import { ProductSheet } from '../components/ProductSheet.tsx'
import { StockAdjustmentSheet } from '../components/StockAdjustmentSheet.tsx'
import { DataGrid, Pagination } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import {
  useAdjustProductStock,
  useCategoryOptions,
  useCreateProduct,
  useDeleteProduct,
  useProductsList,
  useUpdateProduct,
} from '../../storefront/hooks/useProducts.ts'
import { ApiException } from '../../../types/api'
import type { Product } from '../../storefront/types/product.ts'

function getErrorText(error: unknown, fallback: string): string | null {
  if (!error) return null
  if (error instanceof ApiException) return error.message
  return fallback
}

export function AdminProductsPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSearch = searchParams.get('search') ?? ''
  const restockProductId = searchParams.get('restock')

  const [searchInput, setSearchInput] = useState(initialSearch)
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch)
  const [categoryId, setCategoryId] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [productSheetOpen, setProductSheetOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [stockProduct, setStockProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPageNumber(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const productsQuery = useProductsList({
    pageNumber,
    pageSize,
    search: debouncedSearch || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
  })
  const categoriesQuery = useCategoryOptions()

  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const adjustStockMutation = useAdjustProductStock()
  const deleteMutation = useDeleteProduct()

  const products = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items]
  )
  const totalCount = productsQuery.data?.totalCount ?? 0
  const categories = categoriesQuery.data ?? []

  const restockTarget = useMemo(
    () =>
      restockProductId
        ? products.find((p) => p.productId === restockProductId) ?? null
        : null,
    [products, restockProductId]
  )
  const activeStockProduct = stockProduct ?? restockTarget

  const clearRestockParam = () => {
    if (!searchParams.has('restock')) return
    const next = new URLSearchParams(searchParams)
    next.delete('restock')
    setSearchParams(next, { replace: true })
  }

  const columns = useMemo(
    () =>
      createProductColumns({
        onEdit: (product) => {
          createMutation.reset()
          updateMutation.reset()
          setEditingProduct(product)
          setProductSheetOpen(true)
        },
        onAdjustStock: (product) => {
          adjustStockMutation.reset()
          setStockProduct(product)
        },
        onDelete: (product) => {
          deleteMutation.reset()
          setDeletingProduct(product)
        },
      }),
    [adjustStockMutation, createMutation, deleteMutation, updateMutation]
  )

  const handleOpenAdd = () => {
    createMutation.reset()
    updateMutation.reset()
    setEditingProduct(null)
    setProductSheetOpen(true)
  }

  const handleSaveProduct = async (values: ProductSubmitValues) => {
    try {
      if (editingProduct) {
        await updateMutation.mutateAsync({
          productId: editingProduct.productId,
          payload: values,
        })
        setFeedback({
          tone: 'success',
          message: `"${values.name}" was updated successfully.`,
        })
      } else {
        if (!values.image) return
        await createMutation.mutateAsync({
          ...values,
          image: values.image,
        })
        setFeedback({
          tone: 'success',
          message: `"${values.name}" was added to the catalog.`,
        })
      }
      setProductSheetOpen(false)
      setEditingProduct(null)
    } catch {
      // Error surfaced inside ProductSheet
    }
  }

  const handleUpdateStock = async (newQuantity: number) => {
    if (!activeStockProduct) return
    try {
      await adjustStockMutation.mutateAsync({
        productId: activeStockProduct.productId,
        payload: { stockQuantity: newQuantity },
      })
      setFeedback({
        tone: 'success',
        message: `Stock for "${activeStockProduct.name}" set to ${newQuantity} units.`,
      })
      setStockProduct(null)
      clearRestockParam()
    } catch {
      // Error surfaced inside StockAdjustmentSheet
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return
    try {
      await deleteMutation.mutateAsync(deletingProduct.productId)
      setFeedback({
        tone: 'success',
        message: `"${deletingProduct.name}" was deleted.`,
      })
      setDeletingProduct(null)
    } catch {
      // Error surfaced inside ConfirmDialog
    }
  }

  const listError = getErrorText(productsQuery.error, 'Could not load products.')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Admin'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Products &amp; Inventory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your pharmacy&apos;s products, stock levels, pricing, and product details.
          </p>
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenAdd}>
          Add Product
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          className={
            feedback.tone === 'success'
              ? 'flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success-soft-foreground animate-dialog-in'
              : 'flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in'
          }
        >
          <div className="flex items-center gap-2">
            {feedback.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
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

      {listError ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => productsQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* Filter Toolbar (100% Server-Side) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="md:col-span-8">
          <Input
            aria-label="Search products"
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search products by name or active ingredient..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="md:col-span-4">
          <Select
            aria-label="Filter by category"
            leftIcon={<FolderKanban className="h-4 w-4" />}
            value={categoryId}
            options={[
              { label: 'All Categories', value: '' },
              ...categories.map((cat) => ({
                label: cat.name,
                value: String(cat.categoryId),
              })),
            ]}
            onChange={(e) => {
              setCategoryId(e.target.value)
              setPageNumber(1)
            }}
          />
        </div>
      </div>

      {/* Products Data Grid */}
      <DataGrid
        columns={columns}
        data={products}
        getRowKey={(row) => row.productId}
        isLoading={productsQuery.isLoading}
        emptyIcon={<Package className="h-8 w-8" />}
        emptyTitle="No products found"
        emptyDescription="Try adjusting your search or filters, or add a new product to your inventory."
        caption="Products and inventory"
      />

      {/* Shared Pagination */}
      <Pagination
        page={pageNumber}
        pageSize={pageSize}
        totalCount={totalCount}
        itemLabel="products"
        onPageChange={setPageNumber}
        onPageSizeChange={(size) => {
          setPageSize(size)
          setPageNumber(1)
        }}
      />

      {/* Add / Edit Product Sheet */}
      <ProductSheet
        open={productSheetOpen}
        product={editingProduct}
        categories={categories}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={
          getErrorText(createMutation.error, 'Could not create product.') ??
          getErrorText(updateMutation.error, 'Could not update product.')
        }
        onClose={() => {
          setProductSheetOpen(false)
          setEditingProduct(null)
        }}
        onSubmit={handleSaveProduct}
      />

      {/* Adjust Stock Sheet */}
      <StockAdjustmentSheet
        open={Boolean(activeStockProduct)}
        product={activeStockProduct}
        isSubmitting={adjustStockMutation.isPending}
        errorMessage={getErrorText(
          adjustStockMutation.error,
          'Could not update stock quantity.'
        )}
        onClose={() => {
          setStockProduct(null)
          clearRestockParam()
        }}
        onSubmit={handleUpdateStock}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete product"
        description={
          deletingProduct ? (
            <>
              Are you sure you want to delete{' '}
              <strong className="text-foreground">{deletingProduct.name}</strong>? This
              action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete Product"
        isLoading={deleteMutation.isPending}
        errorMessage={getErrorText(deleteMutation.error, 'Could not delete product.')}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingProduct(null)}
      />
    </div>
  )
}
