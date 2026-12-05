import { FolderKanban, Pencil, Trash2 } from 'lucide-react'
import { PrescriptionBadge, type GridColumn } from '../../../components/shared'
import { RowActions } from './RowActions.tsx'
import type { Category } from '../../storefront/types/category.ts'

type CategoryColumnActions = {
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
}

export function createCategoryColumns({
  onEdit,
  onDelete,
}: CategoryColumnActions): GridColumn<Category>[] {
  return [
    {
      id: 'name',
      label: 'Category',
      width: 'minmax(13rem, 1.3fr)',
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <FolderKanban className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{row.name}</p>
            <p className="text-xs text-subtle-foreground">ID #{row.categoryId}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'description',
      label: 'Description',
      width: 'minmax(16rem, 2fr)',
      render: (row) => (
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {row.description || 'No description provided.'}
        </p>
      ),
    },
    {
      id: 'prescription',
      label: 'Prescription Rule',
      width: 'minmax(9rem, 0.9fr)',
      render: (row) => (
        <PrescriptionBadge requiresPrescription={row.requiresPrescription} />
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 'minmax(7rem, 0.6fr)',
      align: 'end',
      render: (row) => (
        <RowActions
          actions={[
            {
              id: 'edit',
              label: 'Edit category',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => onEdit(row),
            },
            {
              id: 'delete',
              label: 'Delete category',
              icon: <Trash2 className="h-4 w-4" />,
              onClick: () => onDelete(row),
              tone: 'destructive',
            },
          ]}
        />
      ),
    },
  ]
}