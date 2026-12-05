import type { GridColumn } from './DataGrid'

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
              className={`px-4 py-3.5 font-bold ${alignClass}`}
            >
              {col.label}
            </th>
          )
        })}
      </tr>
    </thead>
  )
}