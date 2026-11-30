import { Link } from 'react-router'
import { AlertTriangle, ArrowRight, Pill } from 'lucide-react'
import { Button } from '../ui/Button'
import { StockBadge } from '../shared'
import type { InventoryWarningItem } from '../../types/admin'

type InventoryWarningPanelProps = {
  items: InventoryWarningItem[]
  isLoading?: boolean
  onRestock?: (item: InventoryWarningItem) => void
}

export function InventoryWarningPanel({
  items,
  isLoading = false,
  onRestock,
}: InventoryWarningPanelProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">Inventory Warnings</h2>
            <p className="text-xs text-muted-foreground">
              Medicines that need your attention (low stock or out of stock).
            </p>
          </div>
        </div>

        <Link to="/admin/products">
          <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
            View Inventory
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3 py-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-11 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-sm text-muted-foreground">
          All medicines are currently above their reorder threshold.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead>
              <tr className="border-b border-grid-divider text-xs font-semibold text-muted-foreground">
                <th className="py-2.5 pr-3">Medicine</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-center">Current Stock</th>
                <th className="px-3 py-2.5 text-center">Reorder Level</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-grid-divider">
              {items.map((item) => (
                <tr key={item.productId} className="hover:bg-grid-row-hover">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Pill className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{item.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.activeIngredient}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <StockBadge quantity={item.currentStock} threshold={item.reorderLevel} />
                  </td>
                  <td className="px-3 py-2.5 text-center font-bold tabular-nums">
                    <span
                      className={
                        item.currentStock <= 0 ? 'text-out-of-stock' : 'text-low-stock'
                      }
                    >
                      {item.currentStock}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-muted-foreground tabular-nums">
                    {item.reorderLevel}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    {onRestock ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onRestock(item)}
                      >
                        Restock
                      </Button>
                    ) : (
                      <Link to={`/admin/products?restock=${encodeURIComponent(item.productId)}`}>
                        <Button variant="secondary" size="sm">
                          Restock
                        </Button>
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}