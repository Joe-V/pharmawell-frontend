import { Layers, Pencil, Trash2 } from 'lucide-react'
import { PrescriptionBadge, StockBadge, type GridColumn } from '../shared'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../lib/formatters'
import { ImagePreview } from './ImagePreview'
import { RowActions } from './RowActions'
import type { Product } from '../../types/product'

type ProductColumnActions = {
  onEdit: (product: Product) => void
  onAdjustStock: (product: Product) => void
  onDelete: (product: Product) => void
}

export function createProductColumns({
  onEdit,
  onAdjustStock,
  onDelete,
}: ProductColumnActions): GridColumn<Product>[] {
  return [
    {
      id: 'product',
      label: 'Product',
      width: 'minmax(14rem, 1.6fr)',
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <ImagePreview url={row.imageUrl} alt={row.name} variant="thumb" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{row.name}</p>
            <p className="truncate text-xs text-muted-foreground">{row.activeIngredient}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'category',
      label: 'Category',
      width: 'minmax(9rem, 1fr)',
      render: (row) => (
        <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary truncate">
          {row.categoryName}
        </span>
      ),
    },
    {
      id: 'activeIngredient',
      label: 'Active Ingredient',
      width: 'minmax(10rem, 1.1fr)',
      render: (row) => (
        <span className="truncate text-muted-foreground">{row.activeIngredient}</span>
      ),
    },
    {
      id: 'stockQuantity',
      label: 'Stock Quantity',
      width: 'minmax(9.5rem, 1fr)',
      render: (row) => (
        <StockBadge
          quantity={row.stockQuantity}
          threshold={row.reorderLevel ?? DEFAULT_LOW_STOCK_THRESHOLD}
          showCount
        />
      ),
    },
    {
      id: 'price',
      label: 'Price (EGP)',
      width: 'minmax(7.5rem, 0.8fr)',
      render: (row) => (
        <span className="font-bold text-foreground tabular-nums">
          {formatEgp(row.price)}
        </span>
      ),
    },
    {
      id: 'prescription',
      label: 'Prescription',
      width: 'minmax(8rem, 0.8fr)',
      render: (row) => (
        <PrescriptionBadge requiresPrescription={row.requiresPrescription} />
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 'minmax(8.5rem, 0.8fr)',
      align: 'end',
      render: (row) => (
        <RowActions
          actions={[
            {
              id: 'adjust-stock',
              label: 'Adjust stock',
              icon: <Layers className="h-4 w-4" />,
              onClick: () => onAdjustStock(row),
            },
            {
              id: 'edit',
              label: 'Edit product',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => onEdit(row),
            },
            {
              id: 'delete',
              label: 'Delete product',
              icon: <Trash2 className="h-4 w-4" />,
              onClick: () => onDelete(row),
              tone: 'destructive',
            },
          ]}
        />
      ),
    },
  ]
}