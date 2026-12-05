import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Info, Layers, Package } from 'lucide-react'
import { Sheet, StockBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { ImagePreview } from './ImagePreview.tsx'
import { DEFAULT_LOW_STOCK_THRESHOLD } from '../../../lib/formatters'
import {
  stockAdjustmentSchema,
  type StockAdjustmentFormValues,
} from '../schemas/productSchema.ts'
import type { Product } from '../../storefront/types/product.ts'

type StockAdjustmentSheetProps = {
  open: boolean
  product: Product | null
  isSubmitting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onSubmit: (stockQuantity: number) => void
}

const STOCK_FORM_ID = 'admin-stock-adjustment-form'

export function StockAdjustmentSheet({
  open,
  product,
  isSubmitting = false,
  errorMessage,
  onClose,
  onSubmit,
}: StockAdjustmentSheetProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StockAdjustmentFormValues>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      stockQuantity: product ? String(product.stockQuantity) : '0',
    },
  })

  useEffect(() => {
    if (product) {
      reset({ stockQuantity: String(product.stockQuantity) })
    }
  }, [product, open, reset])

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Adjust Stock"
      subtitle="Update the stock quantity for this product."
      icon={<Package className="h-4 w-4" />}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={STOCK_FORM_ID}
            isLoading={isSubmitting}
            disabled={!product}
          >
            Update Stock
          </Button>
        </>
      }
    >
      {product ? (
        <form
          id={STOCK_FORM_ID}
          onSubmit={handleSubmit((values) => onSubmit(Number(values.stockQuantity)))}
          className="space-y-5"
          noValidate
        >
          {errorMessage ? (
            <div className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-soft-foreground">
              {errorMessage}
            </div>
          ) : null}

          {/* Product Summary Card */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-muted/40 p-4">
            <ImagePreview url={product.imageUrl} alt={product.name} variant="thumb" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-foreground">{product.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {product.activeIngredient}
              </p>
              <span className="mt-1.5 inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                {product.categoryName}
              </span>
            </div>
          </div>

          {/* Current Stock Readout */}
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-foreground">Current Stock</p>
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Layers className="h-4 w-4 text-primary" />
                <span className="text-lg font-extrabold text-foreground tabular-nums">
                  {product.stockQuantity}
                </span>
                <span className="text-xs text-muted-foreground">units</span>
              </div>
              <StockBadge
                quantity={product.stockQuantity}
                threshold={DEFAULT_LOW_STOCK_THRESHOLD}
              />
            </div>
          </div>

          {/* Absolute Stock Input */}
          <Input
            label="New Stock Quantity"
            required
            type="number"
            step="1"
            min="0"
            leftIcon={<Layers className="h-4 w-4" />}
            error={errors.stockQuantity?.message}
            {...register('stockQuantity')}
          />

          {/* Absolute Update Explanation Callout */}
          <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-soft p-3.5 text-xs text-info-soft-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              This endpoint sets the <strong>final absolute stock quantity</strong> for the
              product, replacing the current stock with the new value you provide.
            </p>
          </div>
        </form>
      ) : null}
    </Sheet>
  )
}