import type { ReactNode } from 'react'
import { cx } from '../../../components/shared/cx'

export type RowActionItem = {
  id: string
  label: string
  icon: ReactNode
  onClick: () => void
  tone?: 'default' | 'destructive'
}

type RowActionsProps = {
  actions: RowActionItem[]
}

export function RowActions({ actions }: RowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          title={action.label}
          aria-label={action.label}
          onClick={(e) => {
            e.stopPropagation()
            action.onClick()
          }}
          className={cx(
            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card transition-colors cursor-pointer',
            'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo',
            action.tone === 'destructive'
              ? 'text-muted-foreground hover:border-destructive-border hover:bg-destructive-soft hover:text-destructive'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          {action.icon}
        </button>
      ))}
    </div>
  )
}
