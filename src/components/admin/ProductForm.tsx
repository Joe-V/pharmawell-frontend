import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Info, Link as LinkIcon } from 'lucide-react'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { PrescriptionBadge } from '../shared'
import { ImagePreview } from './ImagePreview'
import { productFormSchema, type ProductFormValues } from '../../schemas/productSchema'
import type { Category } from '../../types/category'
import type { Product } from '../../types/product'

type ProductFormProps = {
  formId: string
  product?: Product | null
  categories: Category[]
  errorMessage?: string | null
  onSubmit: (values: {
    name: string
    activeIngredient: string
    categoryId: string
    price: number
    stockQuantity: number
    imageUrl: string | null
  }) => void
}

function getDefaults(product?: Product | null): ProductFormValues {
  return {
    name: product?.name ?? '',
    activeIngredient: product?.activeIngredient ?? '',
    categoryId: product?.categoryId ?? '',
    price: product ? String(product.price) : '',
    stockQuantity: product ? String(product.stockQuantity) : '',
    imageUrl: product?.imageUrl ?? '',
  }
}

export function ProductForm({
  formId,
  product,
  categories,
  errorMessage,
  onSubmit,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: getDefaults(product),
  })

  useEffect(() => {
    reset(getDefaults(product))
  }, [product, reset])

  const selectedCategoryId = useWatch({ control, name: 'categoryId' })
  const watchedImageUrl = useWatch({ control, name: 'imageUrl' })
  const watchedName = useWatch({ control, name: 'name' })

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId)

  const handleValidSubmit = (values: ProductFormValues) => {
    onSubmit({
      name: values.name.trim(),
      activeIngredient: values.activeIngredient.trim(),
      categoryId: values.categoryId,
      price: Number(values.price),
      stockQuantity: Number(values.stockQuantity),
      imageUrl: values.imageUrl.trim() ? values.imageUrl.trim() : null,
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
          value: cat.id,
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

      <Input
        label="Image URL"
        type="url"
        leftIcon={<LinkIcon className="h-4 w-4" />}
        placeholder="https://cdn.pharmawell.com/products/panadol.jpg"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <ImagePreview url={watchedImageUrl} alt={watchedName || 'Product preview'} />
    </form>
  )
}