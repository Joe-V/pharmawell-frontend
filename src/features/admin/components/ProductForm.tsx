import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Info, Upload } from 'lucide-react'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { PrescriptionBadge } from '../../../components/shared'
import { ImagePreview } from './ImagePreview.tsx'
import {
  createProductFormSchema,
  type ProductFormValues,
} from '../schemas/productSchema.ts'
import type { Category } from '../../storefront/types/category.ts'
import type { Product } from '../../storefront/types/product.ts'

export type ProductSubmitValues = {
  name: string
  activeIngredient: string
  categoryId: number
  price: number
  stockQuantity: number
  image?: File
}

type ProductFormProps = {
  formId: string
  product?: Product | null
  categories: Category[]
  errorMessage?: string | null
  onSubmit: (values: ProductSubmitValues) => void
}

function getDefaults(product?: Product | null): ProductFormValues {
  return {
    name: product?.name ?? '',
    activeIngredient: product?.activeIngredient ?? '',
    categoryId: product ? String(product.categoryId) : '',
    price: product ? String(product.price) : '',
    stockQuantity: product ? String(product.stockQuantity) : '',
    image: undefined,
  }
}

export function ProductForm({
  formId,
  product,
  categories,
  errorMessage,
  onSubmit,
}: ProductFormProps) {
  const isEditing = Boolean(product)
  const schema = useMemo(() => createProductFormSchema(isEditing), [isEditing])

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaults(product),
  })

  useEffect(() => {
    reset(getDefaults(product))
  }, [product, reset])

  const selectedCategoryId = useWatch({ control, name: 'categoryId' })
  const watchedImage = useWatch({ control, name: 'image' })
  const watchedName = useWatch({ control, name: 'name' })

  const selectedCategory = categories.find(
    (c) => String(c.categoryId) === selectedCategoryId
  )

  const handleValidSubmit = (values: ProductFormValues) => {
    onSubmit({
      name: values.name.trim(),
      activeIngredient: values.activeIngredient.trim(),
      categoryId: Number(values.categoryId),
      price: Number(values.price),
      stockQuantity: Number(values.stockQuantity),
      image: values.image,
    })
  }

  return (
    <form
      id={formId}
      onSubmit={handleSubmit(handleValidSubmit)}
      className="space-y-4"
      noValidate
    >
      {errorMessage ? (
        <div className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-soft-foreground">
          {errorMessage}
        </div>
      ) : null}

      <Input
        label="Product Name"
        required
        placeholder="e.g., Panadol Extra"
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Active Ingredient"
        required
        placeholder="e.g., Paracetamol + Caffeine"
        error={errors.activeIngredient?.message}
        {...register('activeIngredient')}
      />

      <Select
        label="Category"
        required
        placeholder="Select category"
        options={categories.map((cat) => ({
          label: cat.name,
          value: String(cat.categoryId),
        }))}
        error={errors.categoryId?.message}
        {...register('categoryId')}
      />

      {/* Read-only Inherited Prescription Requirement */}
      <div className="rounded-xl border border-border bg-primary-soft/60 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Info className="h-4 w-4 text-primary shrink-0" />
            <span>Prescription Requirement (Inherited from Category)</span>
          </div>
          {selectedCategory ? (
            <PrescriptionBadge
              requiresPrescription={selectedCategory.requiresPrescription}
            />
          ) : null}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {selectedCategory
            ? `Inherited from "${selectedCategory.name}". This cannot be changed on individual products.`
            : 'Select a category to see its prescription requirement.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Price (EGP)"
          required
          type="number"
          step="0.01"
          min="0"
          leftPrefix="EGP"
          placeholder="185.00"
          error={errors.price?.message}
          {...register('price')}
        />

        <Input
          label="Stock Quantity"
          required
          type="number"
          step="1"
          min="0"
          placeholder="50"
          error={errors.stockQuantity?.message}
          {...register('stockQuantity')}
        />
      </div>

      {/* Product Image File Upload */}
      <Controller
        name="image"
        control={control}
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">
              Product Image
              {!isEditing && <span className="ml-1 text-destructive">*</span>}
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm transition-colors hover:bg-muted">
              <span className="flex items-center gap-2.5 truncate text-muted-foreground">
                <Upload className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">
                  {field.value
                    ? field.value.name
                    : isEditing
                      ? 'Choose new image (optional)...'
                      : 'Upload JPG, PNG, or WebP image...'}
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                Browse
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const picked = e.target.files?.[0]
                  field.onChange(picked)
                }}
              />
            </label>

            {errors.image?.message ? (
              <p className="text-xs font-medium text-destructive">
                {errors.image.message}
              </p>
            ) : (
              <p className="text-xs text-subtle-foreground">
                Max 5 MB (JPG, PNG, WebP, or GIF).
              </p>
            )}
          </div>
        )}
      />

      <ImagePreview
        file={watchedImage}
        url={product?.imageUrl}
        alt={watchedName || 'Product preview'}
      />
    </form>
  )
}