import { useState } from 'react'
import { ListPlus } from 'lucide-react'
import { Sheet } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { ApiException } from '../../../types/api.ts'
import {
  useCreateMedicationList,
  useUpdateMedicationList,
} from '../hooks/useMedicationLists.ts'
import type { MedicationList, MedicationListFormSubmit } from '../types/medicationList.ts'
import { MedicationListForm } from './MedicationListForm.tsx'

type MedicationListEditorProps = {
  open: boolean
  list?: MedicationList | null
  onClose: () => void
  onSaved?: (list: MedicationList, mode: 'created' | 'updated') => void
}

const FORM_ID = 'medication-list-editor-form'

export function MedicationListEditor({
  open,
  list,
  onClose,
  onSaved,
}: MedicationListEditorProps) {
  const createMutation = useCreateMedicationList()
  const updateMutation = useUpdateMedicationList()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const isEditing = Boolean(list)
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleSubmit = async (values: MedicationListFormSubmit) => {
    setErrorMessage(null)
    try {
      const saved = list
        ? await updateMutation.mutateAsync({
            listId: list.listId,
            payload: {
              ...(values.titleChanged || !values.itemsChanged
                ? { title: values.title }
                : {}),
              ...(values.itemsChanged
                ? {
                    items: values.items.map(({ productId, quantity }) => ({
                      productId,
                      quantity,
                    })),
                  }
                : {}),
            },
          })
        : await createMutation.mutateAsync({
            title: values.title,
            items: values.items.map(({ productId, quantity }) => ({ productId, quantity })),
          })
      onSaved?.(saved, isEditing ? 'updated' : 'created')
      onClose()
    } catch (error) {
      setErrorMessage(
        error instanceof ApiException
          ? error.message
          : 'Could not save this medication list. Please try again.'
      )
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setErrorMessage(null)
      onClose()
    }
  }

  return (
    <Sheet
      open={open}
      onClose={handleClose}
      title={isEditing ? 'Edit medication list' : 'Create medication list'}
      subtitle={isEditing ? 'Update the list name or medicines.' : 'Save medicines for faster reordering later.'}
      icon={<ListPlus className="h-4 w-4" />}
      className="sm:max-w-3xl"
      footer={
        <>
          {errorMessage ? (
            <p role="alert" className="mr-auto max-w-sm text-xs font-medium text-destructive">
              {errorMessage}
            </p>
          ) : null}
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            isLoading={isSubmitting}
            leftIcon={<ListPlus className="h-4 w-4" />}
          >
            {isEditing ? 'Save Changes' : 'Create List'}
          </Button>
        </>
      }
    >
      <MedicationListForm
        formId={FORM_ID}
        initialTitle={list?.title ?? ''}
        initialItems={list?.items ?? []}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />
    </Sheet>
  )
}
