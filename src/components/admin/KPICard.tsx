import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cx } from '../shared/cx'

export type KPICardProps = {
  title: string
  value: string | number
  icon: ReactNode
  trendPercent?: number
  trendLabel?: string
  note?: ReactNode
  noteTone?: 'default' | 'warning'
  isLoading?: boolean
  className?: string
}

export function KPICard({
  title,
  value,
  icon,
  trendPercent,
  trendLabel = 'vs. previous 30 days',
  note,
  noteTone = 'default',
  isLoading = false,
  className,
}: KPICardProps) {
  const isPositive = trendPercent !== undefined && trendPercent >= 0

  return (
    <div
      className={cx(
        'flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-xs',
        className,
      )}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted-foreground">{title}</p>

        {isLoading ? (
          <div className="mt-2 h-7 w-24 animate-pulse rounded-md bg-muted" />
        ) : (
          <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
            {value}
          </p>
        )}

        {isLoading ? (
          <div className="mt-2 h-3.5 w-32 animate-pulse rounded-md bg-muted" />
        ) : trendPercent !== undefined ? (
          <p className="mt-1.5 flex items-center gap-1 text-xs">
            <span
              className={cx(
                'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold tabular-nums',
                isPositive
                  ? 'bg-in-stock-bg text-in-stock'
                  : 'bg-out-of-stock-bg text-out-of-stock',
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {isPositive ? '+' : ''}
              {trendPercent.toFixed(1)}%
            </span>
            <span className="truncate text-subtle-foreground">{trendLabel}</span>
          </p>
        ) : note ? (
          <p
            className={cx(
              'mt-1.5 flex items-center gap-1 text-xs font-medium',
              noteTone === 'warning' ? 'text-low-stock' : 'text-muted-foreground',
            )}
          >
            {note}
          </p>
        ) : null}
      </div>
    </div>
  )
}