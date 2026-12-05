import { Layers, Pencil, Trash2 } from 'lucide-react'
import { PrescriptionBadge, StockBadge, type GridColumn } from '../../../components/shared'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'
import { ImagePreview } from './ImagePreview.tsx'
import { RowActions } from './RowActions.tsx'
import type { Product } from '../../storefront/types/product.ts'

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
      width: '1fr',
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3 pr-2">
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
      width: '140px',
      widthClass: 'w-[140px]',
      cellClass: 'hidden xl:table-cell',
      render: (row) => (
        <span className="block max-w-full truncate rounded-full bg-primary-soft px-2 py-1 text-xs font-semibold text-primary">
          {row.categoryName}
        </span>
      ),
    },
    {
      id: 'activeIngredient',
      label: 'Active Ingredient',
      width: '120px',
      widthClass: 'w-[120px]',
      cellClass: 'hidden xl:table-cell',
      render: (row) => (
        <span className="block max-w-full truncate text-xs text-muted-foreground">{row.activeIngredient}</span>
      ),
    },
    {
      id: 'stockQuantity',
      label: 'Stock',
      width: '100px',
      widthClass: 'w-[100px]',
      cellClass: 'hidden md:table-cell',
      render: (row) => (
        <StockBadge
          quantity={row.stockQuantity}
          threshold={DEFAULT_LOW_STOCK_THRESHOLD}
          showCount
          className="max-w-full truncate"
        />
      ),
    },
    {
      id: 'price',
      label: 'Price',
      width: '85px',
      widthClass: 'w-[85px]',
      render: (row) => (
        <span className="font-bold text-foreground tabular-nums text-xs sm:text-sm">
          {formatEgp(row.price)}
        </span>
      ),
    },
    {
      id: 'prescription',
      label: 'Rx Rule',
      width: '90px',
      widthClass: 'w-[90px]',
      cellClass: 'hidden md:table-cell',
      render: (row) => (
        <PrescriptionBadge
          requiresPrescription={row.requiresPrescription}
          className="max-w-full truncate"
        />
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      width: '108px',
      widthClass: 'w-[108px]',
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
