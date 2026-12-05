import type { GridColumn } from './DataGrid.tsx'

export type GridAlign = 'start' | 'center' | 'end'
export type SortDirection = 'asc' | 'desc'

export type GridHeaderColumn = {
  id: string
  label: string
  align?: GridAlign
  sortable?: boolean
  width?: string
}

type GridHeaderProps<T> = {
  columns: GridColumn<T>[]
}

export function GridHeader<T>({ columns }: GridHeaderProps<T>) {
  return (
    <thead className="border-b border-border bg-grid-header text-xs font-bold uppercase tracking-wider text-muted-foreground">
      <tr>
        {columns.map((col) => {
          const alignClass =
            col.align === 'end'
              ? 'text-right'
              : col.align === 'center'
                ? 'text-center'
                : 'text-left'

          return (
            <th
              key={col.id}
              scope="col"
              className={`min-w-0 overflow-hidden px-2 py-3.5 font-bold ${col.widthClass ?? ''} ${col.cellClass ?? ''} ${alignClass}`}
            >
              <span className="block max-w-full truncate">{col.label}</span>
            </th>
          )
        })}
      </tr>
    </thead>
  )
}
