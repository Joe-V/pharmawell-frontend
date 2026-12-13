import type { ReactNode } from 'react'
import { GridHeader } from './GridHeader.tsx'

export type GridColumn<T> = {
  id: string
  label: string
  width?: string
  widthClass?: string
  cellClass?: string
  align?: 'start' | 'center' | 'end'
  sortable?: boolean
  sortDirection?: 'asc' | 'desc'
  render: (row: T, rowIndex: number) => ReactNode
}

export type DataGridProps<T> = {
  columns: GridColumn<T>[]
  data: T[]
  getRowKey: (row: T, index: number) => string | number
  isLoading?: boolean
  skeletonRows?: number
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  minWidth?: string
  onRowClick?: (row: T) => void
  className?: string
  caption?: string
}

export function DataGrid<T>({
  columns,
  data,
  getRowKey,
  isLoading = false,
  skeletonRows = 4,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyIcon,
  onRowClick,
  className = '',
  caption,
}: DataGridProps<T>) {
  return (
    <div
      className={[
        'w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xs',
        className,
      ].join(' ')}
    >
      <div className="w-full overflow-x-auto touch-pan-x">
        <table className="w-full min-w-full table-fixed border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}

          <GridHeader columns={columns} />

          <tbody className="divide-y divide-grid-divider">
            {isLoading ? (
              Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr key={rIdx} className="h-16 animate-pulse">
                  {columns.map((col) => (
                    <td key={col.id} className="px-4 py-3.5">
                      <div className="h-4 w-3/4 rounded bg-muted/60" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-12 text-center">
                  {emptyIcon && (
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/50 text-muted-foreground">
                      {emptyIcon}
                    </div>
                  )}
                  <p className="text-base font-bold text-foreground">{emptyTitle}</p>
                  {emptyDescription && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {emptyDescription}
                    </p>
                  )}
                </td>
              </tr>
            ) : (
              data.map((row, rIdx) => {
                const key = getRowKey(row, rIdx)
                const isClickable = Boolean(onRowClick)

                return (
                  <tr
                    key={key}
                    onClick={isClickable ? () => onRowClick?.(row) : undefined}
                    className={[
                      'transition-colors hover:bg-grid-row-hover',
                      isClickable ? 'cursor-pointer' : '',
                    ].join(' ')}
                  >
                    {columns.map((col) => {
                      const alignClass =
                        col.align === 'end'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'

                      return (
                        <td
                          key={col.id}
                          className={`min-w-0 overflow-hidden px-2 py-3.5 align-middle ${col.widthClass ?? ''} ${col.cellClass ?? ''} ${alignClass}`}
                        >
                          {col.render(row, rIdx)}
                        </td>
                      )
                    })}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
