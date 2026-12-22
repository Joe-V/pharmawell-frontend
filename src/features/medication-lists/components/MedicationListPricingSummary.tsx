import { formatEgp } from '../../../lib/formatters'

type MedicationListPricingSummaryProps = {
  subtotal: number
  deliveryFee?: number
  total?: number
  label?: string
}

export function MedicationListPricingSummary({
  subtotal,
  deliveryFee = 0,
  total = subtotal + deliveryFee,
  label = 'Estimated',
}: MedicationListPricingSummaryProps) {
  return (
    <div className="space-y-2.5 border-t border-border pt-4 text-sm">
      <div className="flex justify-between text-muted-foreground">
        <span>Merchandise subtotal</span>
        <strong className="text-foreground tabular-nums">{formatEgp(subtotal)}</strong>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>Delivery fee</span>
        <strong className="text-foreground tabular-nums">{formatEgp(deliveryFee)}</strong>
      </div>
      <div className="flex justify-between rounded-xl bg-primary-soft p-3 text-base font-extrabold text-foreground">
        <span>{label} total</span>
        <span className="text-primary tabular-nums">{formatEgp(total)}</span>
      </div>
    </div>
  )
}
