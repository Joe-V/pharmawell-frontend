import { AlertTriangle, Minus, Pill, Plus, Trash2 } from 'lucide-react'
import { PrescriptionBadge } from '../../../components/shared'
import { formatEgp } from '../../../lib/formatters'
import type { MedicationListDraftItem } from '../types/medicationList.ts'

type MedicationListItemRowProps = {
  item: MedicationListDraftItem
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export function MedicationListItemRow({
  item,
  onQuantityChange,
  onRemove,
}: MedicationListItemRowProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted/40 p-1.5">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.productName} className="max-h-full max-w-full object-contain" />
        ) : (
          <Pill className="h-7 w-7 text-primary/60" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-bold text-foreground">{item.productName}</p>
          <PrescriptionBadge requiresPrescription={item.requiresPrescription} />
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {item.activeIngredient || 'Active ingredient unavailable'}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-foreground">{formatEgp(item.unitPrice)} each</span>
          {!item.inStock ? (
            <span className="flex items-center gap-1 font-bold text-destructive">
              <AlertTriangle className="h-3 w-3" /> Unavailable
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <div className="flex items-center rounded-xl border border-border bg-background p-0.5">
          <button
            type="button"
            aria-label={`Decrease ${item.productName} quantity`}
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(Math.max(1, item.quantity - 1))}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-primary hover:bg-primary-soft disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="grid h-8 min-w-9 place-items-center text-sm font-bold tabular-nums">
            {item.quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase ${item.productName} quantity`}
            disabled={item.quantity >= 100}
            onClick={() => onQuantityChange(Math.min(100, item.quantity + 1))}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-primary hover:bg-primary-soft disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-extrabold tabular-nums text-foreground">
            {formatEgp(item.unitPrice * item.quantity)}
          </span>
          <button
            type="button"
            aria-label={`Remove ${item.productName} from list`}
            onClick={onRemove}
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
