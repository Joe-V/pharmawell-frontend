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
import {
  getMedicationQuantityError,
  isMedicationProductId,
  MEDICATION_LIST_MAX_QUANTITY,
} from '../schemas/medicationListSchema.ts'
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
  const [quantityInput, setQuantityInput] = useState('1')
  const [modeInitialized, setModeInitialized] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ listId: number; title: string } | null>(null)
  const listsQuery = useMedicationLists()
  const createMutation = useCreateMedicationList()
  const updateMutation = useUpdateMedicationList()
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data])
  const hasListData = listsQuery.data !== undefined
  const modeReady = modeInitialized || hasListData
  const activeMode = modeInitialized ? mode : lists.length ? 'existing' : 'new'
  const effectiveSelectedListId = lists.some((list) => list.listId === selectedListId)
    ? selectedListId
    : !modeInitialized && lists.length
      ? lists[0].listId
      : null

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
    setMode(listsQuery.data?.length ? 'existing' : 'new')
    setSelectedListId(listsQuery.data?.[0]?.listId ?? null)
    setModeInitialized(Boolean(listsQuery.data))
    setQuantityInput('1')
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
    const quantity = Number(quantityInput)
    const quantityError = getMedicationQuantityError(quantity)
    if (quantityError) {
      setErrorMessage(quantityError)
      return
    }
    if (!isMedicationProductId(product.productId)) {
      setErrorMessage('This medicine cannot be saved because it has an invalid identifier.')
      return
    }
    if (activeMode === 'new' && (!title.trim() || title.trim().length > 100)) {
      setErrorMessage('Enter a list name between 1 and 100 characters.')
      return
    }

    try {
      if (activeMode === 'new') {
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
      const combinedQuantity = (existing?.quantity ?? 0) + quantity
      if (existing && combinedQuantity > MEDICATION_LIST_MAX_QUANTITY) {
        const remaining = MEDICATION_LIST_MAX_QUANTITY - existing.quantity
        setErrorMessage(
          remaining > 0
            ? `This list already contains ${existing.quantity} units of this medicine. You can add up to ${remaining} more.`
            : 'This medicine has reached the maximum quantity of 100.'
        )
        return
      }
      const items = existing
        ? selectedList.items.map((item) =>
            item.productId === product.productId
              ? { productId: item.productId, quantity: combinedQuantity }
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
              <Button onClick={() => void handleSave()} isLoading={isSubmitting} disabled={!modeReady || (listsQuery.isError && !listsQuery.data)} leftIcon={<ListPlus className="h-4 w-4" />}>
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
                value={quantityInput}
                onChange={(event) => setQuantityInput(event.target.value)}
                className="w-20 text-center"
              />
            </div>

            {listsQuery.isError && !listsQuery.data ? (
              <div className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-soft-foreground" role="alert">
                <p>Could not load your medication lists. Please try again.</p>
                <button type="button" onClick={() => void listsQuery.refetch().catch(() => undefined)} className="mt-2 cursor-pointer font-bold underline">Retry</button>
              </div>
            ) : null}

            {modeReady ? (
              <div className="flex rounded-xl border border-border bg-muted/30 p-1">
              <button type="button" onClick={() => { setMode('existing'); setModeInitialized(true) }} disabled={!lists.length} className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold ${mode === 'existing' ? 'bg-card text-primary shadow-xs' : 'text-muted-foreground'}`}>
                Existing list
              </button>
              <button type="button" onClick={() => { setMode('new'); setModeInitialized(true) }} className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold ${mode === 'new' ? 'bg-card text-primary shadow-xs' : 'text-muted-foreground'}`}>
                New list
              </button>
              </div>
            ) : null}

            {modeReady && activeMode === 'new' ? (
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
                      <span className="block text-xs text-muted-foreground">{list.items.length} {list.items.length === 1 ? 'medicine' : 'medicines'} · {list.estimatedTotal.toFixed(2)} EGP</span>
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
