import { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Plus,
  X,
} from 'lucide-react'
import { CategorySheet } from '../components/CategorySheet.tsx'
import { createCategoryColumns } from '../components/CategoryRow.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { DataGrid } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import {
  useCategoriesList,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../../storefront/hooks/useCategories.ts'
import type { CategoryFormValues } from '../schemas/categorySchema.ts'
import { ApiException } from '../../../types/api'
import type { Category } from '../../storefront/types/category.ts'

function getErrorText(error: unknown, fallback: string): string | null {
  if (!error) return null
  if (error instanceof ApiException) return error.message
  return fallback
}

export function AdminCategoriesPage() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    message: string
  } | null>(null)

  const categoriesQuery = useCategoriesList()
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const categories = categoriesQuery.data ?? []

  const columns = useMemo(
    () =>
      createCategoryColumns({
        onEdit: (category) => {
          createMutation.reset()
          updateMutation.reset()
          setEditingCategory(category)
          setSheetOpen(true)
        },
        onDelete: (category) => {
          deleteMutation.reset()
          setDeletingCategory(category)
        },
      }),
    [createMutation, deleteMutation, updateMutation]
  )

  const handleOpenAdd = () => {
    createMutation.reset()
    updateMutation.reset()
    setEditingCategory(null)
    setSheetOpen(true)
  }

  const handleSaveCategory = async (values: CategoryFormValues) => {
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({
          categoryId: editingCategory.categoryId,
          payload: values,
        })
        setFeedback({
          tone: 'success',
          message: `Category "${values.name}" was updated successfully.`,
        })
      } else {
        await createMutation.mutateAsync(values)
        setFeedback({
          tone: 'success',
          message: `Category "${values.name}" was created successfully.`,
        })
      }
      setSheetOpen(false)
      setEditingCategory(null)
    } catch {
      // Error surfaced inside CategorySheet
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return
    try {
      await deleteMutation.mutateAsync(deletingCategory.categoryId)
      setFeedback({
        tone: 'success',
        message: `Category "${deletingCategory.name}" was deleted.`,
      })
      setDeletingCategory(null)
    } catch {
      // Blocked deletion (400) or error surfaced inside ConfirmDialog
    }
  }

  const listError = getErrorText(
    categoriesQuery.error,
    'Could not load categories.'
  )

  const deleteError =
    deleteMutation.error instanceof ApiException
      ? deleteMutation.error.statusCode === 400
        ? `${deleteMutation.error.message} Remove or reassign all products in this category before deleting it.`
        : deleteMutation.error.message
      : deleteMutation.error
        ? 'Could not delete category.'
        : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Catalog Structure
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize medical categories and control which ones require a prescription.
          </p>
        </div>

        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenAdd}>
          Add Category
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          className={
            feedback.tone === 'success'
              ? 'flex items-center justify-between gap-3 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success-soft-foreground animate-dialog-in'
              : 'flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in'
          }
        >
          <div className="flex items-center gap-2">
            {feedback.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {listError ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground animate-dialog-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => categoriesQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* Categories Data Grid */}
      <DataGrid
        columns={columns}
        data={categories}
        getRowKey={(row) => row.categoryId}
        isLoading={categoriesQuery.isLoading}
        emptyIcon={<FolderKanban className="h-8 w-8" />}
        emptyTitle="No categories found"
        emptyDescription="Create your first medical category to start organizing products."
        caption="Medical product categories"
      />

      {/* Add / Edit Category Sheet */}
      <CategorySheet
        open={sheetOpen}
        category={editingCategory}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={
          getErrorText(createMutation.error, 'Could not create category.') ??
          getErrorText(updateMutation.error, 'Could not update category.')
        }
        onClose={() => {
          setSheetOpen(false)
          setEditingCategory(null)
        }}
        onSubmit={handleSaveCategory}
      />

      {/* Delete Confirmation Dialog (handles 400 blocked state cleanly) */}
      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Delete category"
        description={
          deletingCategory ? (
            <>
              Are you sure you want to delete{' '}
              <strong className="text-foreground">{deletingCategory.name}</strong>?
              Categories with linked products cannot be deleted.
            </>
          ) : null
        }
        confirmLabel="Delete Category"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingCategory(null)}
      />
    </div>
  )
}
