import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AlertCircle, ArrowLeft, CalendarDays, ListChecks, Pencil, ShoppingBag, Trash2 } from 'lucide-react'
import { PrescriptionBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../admin/components/ConfirmDialog.tsx'
import { ApiException } from '../../../types/api.ts'
import { formatEgp } from '../../../lib/formatters'
import { useDeleteMedicationList, useMedicationList } from '../hooks/useMedicationLists.ts'
import { MedicationListEditor } from '../components/MedicationListEditor.tsx'

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

export function MedicationListDetailPage() {
  const { listId: listIdParam } = useParams<{ listId: string }>()
  const navigate = useNavigate()
  const parsedListId = Number(listIdParam)
  const validListId = Number.isInteger(parsedListId) && parsedListId > 0
  const listQuery = useMedicationList(validListId ? parsedListId : undefined)
  const deleteMutation = useDeleteMedicationList()
  const [editorOpen, setEditorOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const list = listQuery.data

  const deleteList = async () => {
    if (!list) return
    try {
      await deleteMutation.mutateAsync(list.listId)
      navigate('/medication-lists', { replace: true, state: { message: `${list.title} was deleted.` } })
    } catch {
      // The confirmation dialog renders the API error.
    }
  }

  if (!validListId || listQuery.isNotFound) {
    return (
      <main className="mx-auto grid min-h-96 max-w-3xl place-items-center px-5 py-16 text-center">
        <div>
          <AlertCircle className="mx-auto h-11 w-11 text-primary" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">Medication list not found</h1>
          <p className="mt-1 text-sm text-muted-foreground">This list may have been deleted or is not available to your account.</p>
          <Link to="/medication-lists" className="mt-5 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">Back to My Lists</Link>
        </div>
      </main>
    )
  }

  if (listQuery.isLoading) {
    return <main className="mx-auto max-w-[1600px] px-5 py-10 sm:px-8 xl:px-10"><div className="h-96 animate-pulse rounded-3xl bg-muted/40" /></main>
  }

  if (listQuery.error || !list) {
    const message = listQuery.error instanceof ApiException ? listQuery.error.message : 'Could not load this medication list.'
    return (
      <main className="mx-auto grid min-h-96 max-w-3xl place-items-center px-5 py-16 text-center">
        <div>
          <AlertCircle className="mx-auto h-11 w-11 text-destructive" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">Could not load this list</h1>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
          <Button variant="secondary" className="mt-5" onClick={() => void listQuery.refetch()}>Retry</Button>
        </div>
      </main>
    )
  }

  const unavailableCount = list.items.filter((item) => !item.inStock || !item.productId).length

  return (
    <main className="pb-16">
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
          <Link to="/medication-lists" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> My Medication Lists</Link>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-primary"><ListChecks className="h-5 w-5" /><span className="text-sm font-bold">Saved medication list</span></div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{list.title}</h1>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Created {formatDate(list.createdAt)}</span>
                <span>Updated {formatDate(list.updatedAt)}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setEditorOpen(true)} leftIcon={<Pencil className="h-4 w-4" />}>Edit List</Button>
              <Link to={`/medication-lists/${list.listId}/checkout`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover"><ShoppingBag className="h-4 w-4" /> Order List</Link>
              <Button variant="ghost" onClick={() => setDeleteOpen(true)} leftIcon={<Trash2 className="h-4 w-4 text-destructive" />}>Delete</Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-7 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_350px] xl:px-10">
        <div className="space-y-4">
          {feedback ? <p className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success-soft-foreground">{feedback}</p> : null}
          {unavailableCount ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-warning-border bg-warning-soft/70 p-4 text-sm text-warning-soft-foreground">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <p>Some medicines are currently unavailable. You can remove them or try ordering again later.</p>
            </div>
          ) : null}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
            <h2 className="border-b border-border pb-4 text-xl font-bold text-foreground">Medicines ({list.items.length})</h2>
            <div className="divide-y divide-border">
              {list.items.length ? list.items.map((item) => (
                <div key={`${item.productId}-${item.productName}`} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.productId ? <Link to={`/products/${item.productId}`} className="text-base font-bold text-foreground hover:text-primary">{item.productName}</Link> : <p className="text-base font-bold text-foreground">{item.productName}</p>}
                      <PrescriptionBadge requiresPrescription={item.requiresPrescription} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{item.activeIngredient || 'Active ingredient unavailable'}</p>
                    {!item.inStock || !item.productId ? <p className="mt-1 text-xs font-bold text-destructive">Unavailable for ordering</p> : null}
                  </div>
                  <div className="flex items-center justify-between gap-6 text-sm sm:justify-end">
                    <span className="text-muted-foreground">{item.quantity} × {formatEgp(item.unitPrice)}</span>
                    <strong className="min-w-24 text-right text-foreground tabular-nums">{formatEgp(item.unitPrice * item.quantity)}</strong>
                  </div>
                </div>
              )) : <p className="py-8 text-center text-sm text-muted-foreground">This list has no medicines.</p>}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-xs">
          <h2 className="text-lg font-bold text-foreground">Estimated total</h2>
          <p className="mt-1 text-xs text-muted-foreground">Prices and availability are checked again when you place an order.</p>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-primary-soft p-4">
            <span className="font-semibold text-foreground">Medicines</span>
            <strong className="text-xl font-extrabold tabular-nums text-primary">{formatEgp(list.estimatedTotal)}</strong>
          </div>
          <Link to={`/medication-lists/${list.listId}/checkout`} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground hover:bg-primary-hover"><ShoppingBag className="h-4 w-4" /> Order This List</Link>
        </aside>
      </section>

      <MedicationListEditor
        open={editorOpen}
        list={list}
        onClose={() => setEditorOpen(false)}
        onSaved={(_, mode) => setFeedback(mode === 'updated' ? 'Medication list updated.' : 'Medication list created.')}
      />
      <ConfirmDialog
        open={deleteOpen}
        title="Delete medication list?"
        description={<>This will permanently delete <strong>{list.title}</strong>. Existing orders and cart items will remain unchanged.</>}
        confirmLabel="Delete List"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteMutation.error instanceof ApiException ? deleteMutation.error.message : deleteMutation.error ? 'Could not delete this medication list.' : null}
        onConfirm={() => void deleteList()}
        onClose={() => { if (!deleteMutation.isPending) { setDeleteOpen(false); deleteMutation.reset() } }}
      />
    </main>
  )
}
