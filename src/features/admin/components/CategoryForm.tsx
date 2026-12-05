import { useEffect, useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { PrescriptionBadge } from '../../../components/shared'
import { Input } from '../../../components/ui/Input'
import {
  categoryFormSchema,
  type CategoryFormValues,
} from '../schemas/categorySchema.ts'
import type { Category } from '../../storefront/types/category.ts'

type CategoryFormProps = {
  formId: string
  category?: Category | null
  errorMessage?: string | null
  onSubmit: (values: CategoryFormValues) => void
}

function getDefaults(category?: Category | null): CategoryFormValues {
  return {
    name: category?.name ?? '',
    description: category?.description ?? '',
    requiresPrescription: category?.requiresPrescription ?? false,
  }
}

export function CategoryForm({
  formId,
  category,
  errorMessage,
  onSubmit,
}: CategoryFormProps) {
  const descriptionId = useId()

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: getDefaults(category),
  })

  useEffect(() => {
    reset(getDefaults(category))
  }, [category, reset])

  const requiresPrescription = useWatch({
    control,
    name: 'requiresPrescription',
  })

  return (
    <form
      id={formId}
      onSubmit={handleSubmit((values) =>
        onSubmit({
          name: values.name.trim(),
          description: values.description.trim(),
          requiresPrescription: values.requiresPrescription,
        })
      )}
      className="space-y-4"
      noValidate
    >
      {errorMessage ? (
        <div className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-soft-foreground">
          {errorMessage}
        </div>
      ) : null}

      <Input
        label="Category Name"
        required
        placeholder="e.g., Antibiotics"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={descriptionId}
          className="text-sm font-semibold text-foreground"
        >
          Description<span className="ml-1 text-destructive">*</span>
        </label>
        <textarea
          id={descriptionId}
          rows={3}
          placeholder="e.g., Prescription-only antibacterial medications."
          aria-invalid={Boolean(errors.description)}
          className={[
            'w-full rounded-lg border bg-card px-3 py-2.5 text-sm text-foreground transition-colors',
            'placeholder:text-subtle-foreground focus:outline-none focus:ring-3',
            errors.description
              ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
              : 'border-input focus:border-ring focus:ring-focus-halo',
          ].join(' ')}
          {...register('description')}
        />
        {errors.description?.message ? (
          <p className="text-xs font-medium text-destructive">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      {/* Prescription Requirement Toggle Card */}
      <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4 transition-colors hover:bg-muted/70">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              Requires Prescription
            </span>
            <PrescriptionBadge requiresPrescription={requiresPrescription} />
          </div>
          <p className="text-xs text-muted-foreground">
            Orders containing products from this category will require a prescription
            note and pharmacist review before approval.
          </p>
        </div>

        <input
          type="checkbox"
          className="mt-1 h-4 w-4 shrink-0 rounded border-input accent-primary cursor-pointer"
          {...register('requiresPrescription')}
        />
      </label>
    </form>
  )
}