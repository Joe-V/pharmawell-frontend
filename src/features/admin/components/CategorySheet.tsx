import { FolderKanban, Pencil } from 'lucide-react'
import { Sheet } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { CategoryForm } from './CategoryForm.tsx'
import type { CategoryFormValues } from '../schemas/categorySchema.ts'
import type { Category } from '../../storefront/types/category.ts'

type CategorySheetProps = {
  open: boolean
  category?: Category | null
  isSubmitting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onSubmit: (values: CategoryFormValues) => void
}

const CATEGORY_FORM_ID = 'admin-category-form'

export function CategorySheet({
  open,
  category,
  isSubmitting = false,
  errorMessage,
  onClose,
  onSubmit,
}: CategorySheetProps) {
  const isEditing = Boolean(category)

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Category' : 'Add Category'}
      subtitle={
        isEditing
          ? 'Update category details and prescription rules.'
          : 'Create a new medical category for your catalog.'
      }
      icon={
        isEditing ? (
          <Pencil className="h-4 w-4" />
        ) : (
          <FolderKanban className="h-4 w-4" />
        )
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={CATEGORY_FORM_ID} isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Save Category'}
          </Button>
        </>
      }
    >
      <CategoryForm
        formId={CATEGORY_FORM_ID}
        category={category}
        errorMessage={errorMessage}
        onSubmit={onSubmit}
      />
    </Sheet>
  )
}