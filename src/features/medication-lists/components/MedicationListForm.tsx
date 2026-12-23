import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../../../components/ui/Input'
import { formatEgp } from '../../../lib/formatters'
import {
  getMedicationQuantityError,
  isMedicationProductId,
  MEDICATION_LIST_MAX_QUANTITY,
} from '../schemas/medicationListSchema.ts'
import {
  medicationListFormSchema,
  type MedicationListFormValues,
} from '../schemas/medicationListSchema.ts'
import type { Product } from '../../storefront/types/product.ts'
import type {
  MedicationListDraftItem,
  MedicationListFormSubmit,
} from '../types/medicationList.ts'
import { MedicationListItemRow } from './MedicationListItemRow.tsx'
import { MedicationProductPicker } from './MedicationProductPicker.tsx'

type MedicationListFormProps = {
  formId: string
  initialTitle: string
  initialItems: MedicationListDraftItem[]
  isSubmitting?: boolean
  onSubmit: (values: MedicationListFormSubmit) => void
}

function itemsEqual(left: MedicationListDraftItem[], right: MedicationListDraftItem[]) {
  if (left.length !== right.length) return false
  return left.every(
    (item, index) =>
      item.productId === right[index]?.productId && item.quantity === right[index]?.quantity
  )
}

export function MedicationListForm({
  formId,
  initialTitle,
  initialItems,
  isSubmitting = false,
  onSubmit,
}: MedicationListFormProps) {
  const [selectedItems, setSelectedItems] = useState<MedicationListDraftItem[]>(initialItems)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<MedicationListFormValues>({
    resolver: zodResolver(medicationListFormSchema),
    defaultValues: { title: initialTitle },
  })

  const estimatedTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [selectedItems]
  )

  const addProduct = (product: Product) => {
    clearErrors('root')
    const existing = selectedItems.find((item) => item.productId === product.productId)
    if ((existing?.quantity ?? 0) >= MEDICATION_LIST_MAX_QUANTITY) {
      setError('root', { type: 'manual', message: 'This medicine has reached the maximum quantity of 100.' })
      return
    }
    setSelectedItems((current) => {
      if (existing) {
        return current.map((item) =>
          item.productId === product.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...current,
        {
          productId: product.productId,
          productName: product.name,
          activeIngredient: product.activeIngredient,
          unitPrice: product.price,
          quantity: 1,
          inStock: product.inStock,
          requiresPrescription: product.requiresPrescription,
          categoryName: product.categoryName,
          imageUrl: product.imageUrl,
        },
      ]
    })
  }

  const submit = (values: MedicationListFormValues) => {
    if (!selectedItems.length) {
      setError('root', { type: 'manual', message: 'Add at least one medicine to the list.' })
      return
    }
    if (selectedItems.some((item) => !isMedicationProductId(item.productId))) {
      setError('root', {
        type: 'manual',
        message: 'Remove unavailable medicines before updating this list.',
      })
      return
    }
    const invalidQuantity = selectedItems.find((item) => getMedicationQuantityError(item.quantity))
    if (invalidQuantity) {
      setError('root', {
        type: 'manual',
        message: getMedicationQuantityError(invalidQuantity.quantity) ?? 'Enter valid medicine quantities.',
      })
      return
    }
    clearErrors('root')
    onSubmit({
      title: values.title.trim(),
      items: selectedItems,
      titleChanged: values.title.trim() !== initialTitle.trim(),
      itemsChanged: !itemsEqual(selectedItems, initialItems),
    })
  }

  return (
    <form id={formId} onSubmit={handleSubmit(submit)} noValidate className="min-w-0 space-y-5">
      <Input
        label="List name"
        required
        maxLength={100}
        placeholder="e.g., Monthly medicines"
        error={errors.title?.message}
        {...register('title')}
      />

      <MedicationProductPicker selectedItems={selectedItems} onAdd={addProduct} />

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-foreground">
            Selected medicines ({selectedItems.length})
          </h3>
          <span className="text-sm font-extrabold tabular-nums text-primary">
            {formatEgp(estimatedTotal)}
          </span>
        </div>
        {selectedItems.length ? (
          <div className="space-y-2">
            {selectedItems.map((item) => (
              <MedicationListItemRow
                key={item.productId}
                item={item}
                onQuantityChange={(quantity) =>
                  setSelectedItems((current) =>
                    current.map((entry) =>
                      entry.productId === item.productId ? { ...entry, quantity } : entry
                    )
                  )
                }
                onRemove={() => {
                  clearErrors('root')
                  setSelectedItems((current) =>
                    current.filter((entry) => entry.productId !== item.productId)
                  )
                }}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-7 text-center text-sm text-muted-foreground">
            Choose medicines above to build this list.
          </div>
        )}
      </section>

      {errors.root?.message ? (
        <p role="alert" className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-soft-foreground">
          {errors.root.message}
        </p>
      ) : null}

      {isSubmitting ? (
        <p className="text-xs text-muted-foreground">Saving your medication list...</p>
      ) : null}
    </form>
  )
}
