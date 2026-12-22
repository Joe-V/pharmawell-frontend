import { useState } from 'react'
import { CheckCircle2, ListPlus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Sheet } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { ApiException } from '../../../types/api.ts'
import { useCreateMedicationList } from '../hooks/useMedicationLists.ts'
import { getMedicationQuantityError, isMedicationProductId } from '../schemas/medicationListSchema.ts'
import type { CartItem } from '../../storefront/types/cart.ts'

type SaveCartAsMedicationListDialogProps = {
  items: CartItem[]
}

export function SaveCartAsMedicationListDialog({
  items,
}: SaveCartAsMedicationListDialogProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [createdListId, setCreatedListId] = useState<number | null>(null)
  const mutation = useCreateMedicationList()

  if (!items.length) return null

  const close = () => {
    if (!mutation.isPending) setOpen(false)
  }

  const handleSave = async () => {
    setErrorMessage(null)
    if (!title.trim() || title.trim().length > 100) {
      setErrorMessage('Enter a list name between 1 and 100 characters.')
      return
    }
    const invalidItem = items.find(
      (item) => !isMedicationProductId(item.productId) || getMedicationQuantityError(item.quantity)
    )
    if (invalidItem) {
      setErrorMessage('One or more cart medicines has an invalid quantity or identifier. Refresh your cart and try again.')
      return
    }
    try {
      const list = await mutation.mutateAsync({
        title: title.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      })
      setCreatedListId(list.listId)
    } catch (error) {
      setErrorMessage(
        error instanceof ApiException
          ? error.message
          : 'Could not save your cart as a medication list.'
      )
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setTitle('')
          setErrorMessage(null)
          setCreatedListId(null)
          setOpen(true)
        }}
        leftIcon={<ListPlus className="h-4 w-4" />}
      >
        Save Cart as List
      </Button>

      <Sheet
        open={open}
        onClose={close}
        title="Save cart as medication list"
        subtitle="Your cart will stay unchanged."
        icon={<ListPlus className="h-4 w-4" />}
        footer={
          createdListId ? (
            <>
              <Button variant="secondary" onClick={close}>Close</Button>
              <Button onClick={() => navigate(`/medication-lists/${createdListId}`)}>View List</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={close} disabled={mutation.isPending}>Cancel</Button>
              <Button onClick={() => void handleSave()} isLoading={mutation.isPending}>Save List</Button>
            </>
          )
        }
      >
        {createdListId ? (
          <div className="rounded-2xl border border-success-border bg-success-soft p-5 text-center text-success-soft-foreground">
            <CheckCircle2 className="mx-auto h-8 w-8" />
            <p className="mt-2 font-bold">Cart saved as a medication list.</p>
            <p className="mt-1 text-xs">Your cart contents were not changed.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Input
              label="List name"
              required
              maxLength={100}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Weekly essentials"
            />
            <p className="text-xs text-muted-foreground">
              {items.length} {items.length === 1 ? 'medicine will be saved with its current quantity.' : 'medicines will be saved with their current quantities.'}
            </p>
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
