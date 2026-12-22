import { CalendarDays, ChevronRight, ListChecks, Pencil, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { formatEgp } from '../../../lib/formatters'
import type { MedicationList } from '../types/medicationList.ts'

type MedicationListCardProps = {
  list: MedicationList
  onEdit: () => void
  onDelete: () => void
}

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently updated'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function MedicationListCard({ list, onEdit, onDelete }: MedicationListCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ListChecks className="h-5 w-5" />
          </span>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
            {list.items.length} {list.items.length === 1 ? 'medicine' : 'medicines'}
          </span>
        </div>
        <h2 className="mt-4 line-clamp-2 text-lg font-extrabold text-foreground">{list.title}</h2>
        <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 text-primary" />
            Updated {formatUpdatedAt(list.updatedAt)}
          </p>
          <p className="flex items-center gap-2">
            <ShoppingBag className="h-3.5 w-3.5 text-primary" />
            Estimated medicines total:{' '}
            <strong className="text-foreground">{formatEgp(list.estimatedTotal)}</strong>
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          to={`/medication-lists/${list.listId}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover"
        >
          View List <ChevronRight className="h-4 w-4" />
        </Link>
        <Link
          to={`/medication-lists/${list.listId}/checkout`}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-primary/40 px-3 text-primary hover:bg-primary-soft"
          aria-label={`Order ${list.title}`}
        >
          <ShoppingBag className="h-4 w-4" />
        </Link>
        <Button variant="secondary" size="sm" onClick={onEdit} aria-label={`Edit ${list.title}`}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} aria-label={`Delete ${list.title}`}>
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </Button>
      </div>
    </article>
  )
}
