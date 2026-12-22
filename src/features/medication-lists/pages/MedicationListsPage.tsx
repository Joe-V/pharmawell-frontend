import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AlertCircle, ListPlus, Search } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../admin/components/ConfirmDialog.tsx'
import { ApiException } from '../../../types/api.ts'
import {
  useDeleteMedicationList,
  useMedicationLists,
} from '../hooks/useMedicationLists.ts'
import type { MedicationList } from '../types/medicationList.ts'
import { MedicationListCard } from '../components/MedicationListCard.tsx'
import { MedicationListEditor } from '../components/MedicationListEditor.tsx'

export function MedicationListsPage() {
  const listsQuery = useMedicationLists()
  const location = useLocation()
  const deleteMutation = useDeleteMedicationList()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingList, setEditingList] = useState<MedicationList | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MedicationList | null>(null)
  const [feedback, setFeedback] = useState<string | null>(() =>
    (location.state as { message?: string } | null)?.message ?? null
  )

  const lists = listsQuery.data ?? []
  const errorMessage =
    listsQuery.error instanceof ApiException
      ? listsQuery.error.message
      : listsQuery.error
        ? 'Could not load your medication lists.'
        : null

  const openCreate = () => {
    setEditingList(null)
    setEditorOpen(true)
  }

  const openEdit = (list: MedicationList) => {
    setEditingList(list)
    setEditorOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.listId)
      setFeedback(`${deleteTarget.title} was deleted.`)
      setDeleteTarget(null)
    } catch {
      // The dialog renders the mutation error below.
    }
  }

  return (
    <main className="pb-16">
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-5 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between xl:px-10">
          <div>
            <p className="text-sm font-medium text-primary">
              <Link to="/" className="hover:underline">Home</Link>
              <span className="mx-2 text-muted-foreground">›</span> My Medication Lists
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              My Medication Lists
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Save frequently used medicines and reorder them whenever you need.
            </p>
          </div>
          <Button onClick={openCreate} leftIcon={<ListPlus className="h-4 w-4" />}>Create List</Button>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        {feedback ? (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-success-soft-foreground">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer text-xs font-bold underline">Dismiss</button>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="grid min-h-80 place-items-center rounded-2xl border border-destructive-border bg-destructive-soft p-8 text-center">
            <div>
              <AlertCircle className="mx-auto h-9 w-9 text-destructive" />
              <h2 className="mt-3 text-lg font-bold text-foreground">Could not load medication lists</h2>
              <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => void listsQuery.refetch()}>Retry</Button>
            </div>
          </div>
        ) : listsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading medication lists">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-64 animate-pulse rounded-2xl bg-muted/40" />
            ))}
          </div>
        ) : lists.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {lists.map((list) => (
              <MedicationListCard
                key={list.listId}
                list={list}
                onEdit={() => openEdit(list)}
                onDelete={() => setDeleteTarget(list)}
              />
            ))}
          </div>
        ) : (
          <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-xs">
            <div>
              <ListPlus className="mx-auto h-11 w-11 text-primary/70" />
              <h2 className="mt-4 text-xl font-bold text-foreground">No medication lists yet</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                Create a list for medicines you use regularly, or save one from the catalog or your cart.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button onClick={openCreate} leftIcon={<ListPlus className="h-4 w-4" />}>Create List</Button>
                <Link to="/products" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary/40 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
                  <Search className="h-4 w-4" /> Browse Medicines
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      <MedicationListEditor
        open={editorOpen}
        list={editingList}
        onClose={() => setEditorOpen(false)}
        onSaved={(_, mode) => setFeedback(mode === 'created' ? 'Medication list created.' : 'Medication list updated.')}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete medication list?"
        description={deleteTarget ? <>This will permanently delete <strong>{deleteTarget.title}</strong>. Your medicines, cart and existing orders will not be affected.</> : null}
        confirmLabel="Delete List"
        isLoading={deleteMutation.isPending}
        errorMessage={
          deleteMutation.error instanceof ApiException
            ? deleteMutation.error.message
            : deleteMutation.error
              ? 'Could not delete this medication list.'
              : null
        }
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setDeleteTarget(null)
            deleteMutation.reset()
          }
        }}
      />
    </main>
  )
}
