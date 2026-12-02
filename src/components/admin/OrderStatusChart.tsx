import { PieChart } from 'lucide-react'
import { OrderStatus, type OrderStatusBreakdownItem } from '../../types/admin'

type OrderStatusChartProps = {
  items: OrderStatusBreakdownItem[]
  totalOrders: number
  isLoading?: boolean
}

const STATUS_STROKE_COLOR: Record<OrderStatus, string> = {
  [OrderStatus.Delivered]: 'var(--color-primary)',
  [OrderStatus.OutForDelivery]: '#8b5cf6',
  [OrderStatus.Processing]: '#a78bfa',
  [OrderStatus.Confirmed]: '#6366f1',
  [OrderStatus.PendingApproval]: '#c4b5fd',
  [OrderStatus.Cancelled]: '#ddd6fe',
}

export function OrderStatusChart({
  items,
  totalOrders,
  isLoading = false,
}: OrderStatusChartProps) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const safeTotal = totalOrders > 0 ? totalOrders : items.reduce((sum, i) => sum + i.count, 0)

  const segments = items.reduce<
    Array<{ item: OrderStatusBreakdownItem; dash: number; offset: number; color: string }>
  >((acc, item) => {
    const prevOffset = acc.length === 0 ? 0 : acc[acc.length - 1].offset - acc[acc.length - 1].dash
    const fraction = safeTotal > 0 ? item.count / safeTotal : 0
    const dash = fraction * circumference
    acc.push({
      item,
      dash,
      offset: prevOffset,
      color: STATUS_STROKE_COLOR[item.status] ?? '#a78bfa',
    })
    return acc
  }, [])

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <PieChart className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-bold text-foreground">Order Status Breakdown</h2>
          <p className="text-xs text-muted-foreground">
            Distribution of orders by current status.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="h-36 w-36 animate-pulse rounded-full bg-muted" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-12 text-sm text-muted-foreground">
          No order status data available yet.
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
          {/* Donut Chart */}
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                strokeWidth="20"
                className="stroke-muted"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.item.status}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="20"
                  strokeDasharray={`${seg.dash} ${circumference}`}
                  strokeDashoffset={seg.offset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold text-foreground tabular-nums">
                {safeTotal.toLocaleString('en-US')}
              </span>
              <span className="text-xs font-medium text-muted-foreground">Orders</span>
            </div>
          </div>

          {/* Legend */}
          <ul className="w-full flex-1 space-y-2.5">
            {segments.map(({ item, color }) => (
              <li
                key={item.status}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate text-foreground">{item.label}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="font-bold text-foreground">{item.count}</span>
                  <span className="w-12 text-right text-xs text-muted-foreground">
                    ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}