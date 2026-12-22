import { useMemo, useState } from 'react'
import { ListPlus, CheckCircle2 } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { Sheet } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { ApiException } from '../../../types/api.ts'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { hasDashboardAccess } from '../../auth/types/auth.ts'
import { useMedicationLists, useCreateMedicationList, useUpdateMedicationList } from '../hooks/useMedicationLists.ts'
import { isMedicationProductId } from '../schemas/medicationListSchema.ts'
import type { MedicationListItemRequest } from '../types/medicationList.ts'
import type { Product } from '../../storefront/types/product.ts'

type AddToMedicationListDialogProps = {
  product: Product
  compact?: boolean
}

function toItem(product: Product, quantity: number): MedicationListItemRequest {
  return { productId: product.productId, quantity }
}

export function AddToMedicationListDialog({
  product,
  compact = false,
}: AddToMedicationListDialogProps) {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  const [selectedListId, setSelectedListId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ listId: number; title: string } | null>(null)
  const listsQuery = useMedicationLists()
  const createMutation = useCreateMedicationList()
  const updateMutation = useUpdateMedicationList()
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data])
  const effectiveSelectedListId = selectedListId ?? lists[0]?.listId ?? null

  const selectedList = useMemo(
    () => lists.find((list) => list.listId === effectiveSelectedListId),
    [lists, effectiveSelectedListId]
  )

  if (hasDashboardAccess(user?.role)) return null

  const handleOpen = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }
    setMode(lists.length ? 'existing' : 'new')
    setSelectedListId(lists[0]?.listId ?? null)
    setQuantity(1)
    setTitle('')
    setErrorMessage(null)
    setSuccess(null)
    setOpen(true)
  }

  const close = () => {
    if (!isSubmitting) setOpen(false)
  }

  const handleSave = async () => {
    setErrorMessage(null)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      setErrorMessage('Quantity must be a whole number between 1 and 100.')
      return
    }
    if (!isMedicationProductId(product.productId)) {
      setErrorMessage('This medicine cannot be saved because it has an invalid identifier.')
      return
    }
    if (mode === 'new' && (!title.trim() || title.trim().length > 100)) {
      setErrorMessage('Enter a list name between 1 and 100 characters.')
      return
    }

    try {
      if (mode === 'new') {
        const list = await createMutation.mutateAsync({
          title: title.trim(),
          items: [toItem(product, quantity)],
        })
        setSuccess({ listId: list.listId, title: list.title })
        return
      }

      if (!selectedList) {
        setErrorMessage('Select a medication list or create a new one.')
        return
      }
      const hasUnavailableItem = selectedList.items.some(
        (item) => !isMedicationProductId(item.productId)
      )
      if (hasUnavailableItem) {
        setErrorMessage('Remove unavailable medicines from this list before adding another.')
        return
      }
      const existing = selectedList.items.find((item) => item.productId === product.productId)
      const items = existing
        ? selectedList.items.map((item) =>
            item.productId === product.productId
              ? { productId: item.productId, quantity: Math.min(100, item.quantity + quantity) }
              : { productId: item.productId, quantity: item.quantity }
          )
        : [
            ...selectedList.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
            toItem(product, quantity),
          ]
      const list = await updateMutation.mutateAsync({
        listId: selectedList.listId,
        payload: { items },
      })
      setSuccess({ listId: list.listId, title: list.title })
    } catch (error) {
      setErrorMessage(
        error instanceof ApiException
          ? error.message
          : 'Could not save this medicine to the list. Please try again.'
      )
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={compact ? 'ghost' : 'outline'}
        size={compact ? 'sm' : 'md'}
        aria-label={`Save ${product.name} to a medication list`}
        onClick={(event) => {
          event.stopPropagation()
          handleOpen()
        }}
        className={compact ? 'h-9 px-2 text-primary' : 'w-full'}
      >
        <ListPlus className="h-4 w-4" />
        {compact ? 'Save' : 'Save to Medication List'}
      </Button>

      <Sheet
        open={open}
        onClose={close}
        title="Save to medication list"
        subtitle={`Keep ${product.name} ready for a future order.`}
        icon={<ListPlus className="h-4 w-4" />}
        footer={
          success ? (
            <>
              <Button variant="secondary" onClick={close}>Close</Button>
              <Button onClick={() => navigate(`/medication-lists/${success.listId}`)}>
                View List
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={close} disabled={isSubmitting}>Cancel</Button>
              <Button onClick={() => void handleSave()} isLoading={isSubmitting} leftIcon={<ListPlus className="h-4 w-4" />}>
                Save Medicine
              </Button>
            </>
          )
        }
      >
        {success ? (
          <div className="rounded-2xl border border-success-border bg-success-soft p-5 text-center text-success-soft-foreground">
            <CheckCircle2 className="mx-auto h-8 w-8" />
            <p className="mt-2 font-bold">Medicine saved to {success.title}.</p>
            <p className="mt-1 text-xs">Saving a medicine does not reserve stock or change your cart.</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/30 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.activeIngredient}</p>
              </div>
              <Input
                label="Quantity"
                type="number"
                min={1}
                max={100}
                value={quantity}
                onChange={(event) => setQuantity(Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
                className="w-20 text-center"
              />
            </div>

            <div className="flex rounded-xl border border-border bg-muted/30 p-1">
              <button type="button" onClick={() => setMode('existing')} disabled={!lists.length} className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold ${mode === 'existing' ? 'bg-card text-primary shadow-xs' : 'text-muted-foreground'}`}>
                Existing list
              </button>
              <button type="button" onClick={() => setMode('new')} className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold ${mode === 'new' ? 'bg-card text-primary shadow-xs' : 'text-muted-foreground'}`}>
                New list
              </button>
            </div>

            {mode === 'new' ? (
              <Input
                label="List name"
                required
                maxLength={100}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., Monthly medicines"
              />
            ) : listsQuery.isLoading ? (
              <div className="h-20 animate-pulse rounded-xl bg-muted/50" />
            ) : lists.length ? (
              <div className="space-y-2" role="radiogroup" aria-label="Medication lists">
                {lists.map((list) => (
                  <label key={list.listId} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${selectedListId === list.listId ? 'border-primary bg-primary-soft' : 'border-border bg-card'}`}>
                    <input type="radio" name="medication-list" checked={effectiveSelectedListId === list.listId} onChange={() => setSelectedListId(list.listId)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">{list.title}</span>
                      <span className="block text-xs text-muted-foreground">{list.items.length} medicines · {list.estimatedTotal.toFixed(2)} EGP</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Create your first medication list to save this medicine.</p>
            )}

            {errorMessage ? (
              <p role="alert" className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-soft-foreground">
                {errorMessage}
              </p>
            ) : null}
          </div>
        )}
      </Sheet>
    </>
  )
}
