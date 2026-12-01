import { Package, Pencil } from 'lucide-react'
import { Sheet } from '../shared'
import { Button } from '../ui/Button'
import { ProductForm } from './ProductForm'
import type { Category } from '../../types/category'
import type { Product } from '../../types/product'

type ProductSheetProps = {
  open: boolean
  product?: Product | null
  categories: Category[]
  isSubmitting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onSubmit: (values: {
    name: string
    activeIngredient: string
    categoryId: string
    price: number
    stockQuantity: number
    imageUrl: string | null
  }) => void
}

const PRODUCT_FORM_ID = 'admin-product-form'

export function ProductSheet({
  open,
  product,
  categories,
  isSubmitting = false,
  errorMessage,
  onClose,
  onSubmit,
}: ProductSheetProps) {
  const isEditing = Boolean(product)

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Product' : 'Add Product'}
      subtitle={
        isEditing
          ? 'Update product information and inventory details.'
          : 'Create a new product in your catalog.'
      }
      icon={
        isEditing ? <Pencil className="h-4 w-4" /> : <Package className="h-4 w-4" />
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={PRODUCT_FORM_ID} isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Save Product'}
          </Button>
        </>
      }
    >
      <ProductForm
        formId={PRODUCT_FORM_ID}
        product={product}
        categories={categories}
        errorMessage={errorMessage}
        onSubmit={onSubmit}
      />
    </Sheet>
  )
}