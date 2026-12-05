import { z } from 'zod'

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

const baseProductFields = {
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters.')
    .max(120, 'Product name must be at most 120 characters.'),
  activeIngredient: z
    .string()
    .trim()
    .min(2, 'Active ingredient is required.')
    .max(150, 'Active ingredient must be at most 150 characters.'),
  categoryId: z.string().trim().min(1, 'Please select a category.'),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required.')
    .refine((val) => {
      const num = Number(val)
      return Number.isFinite(num) && num > 0
    }, 'Price must be greater than 0.'),
  stockQuantity: z
    .string()
    .trim()
    .min(1, 'Stock quantity is required.')
    .refine((val) => {
      const num = Number(val)
      return Number.isInteger(num) && num >= 0
    }, 'Stock quantity must be a whole number (0 or greater).'),
}

const optionalImageSchema = z
  .custom<File | undefined>((val) => val === undefined || val instanceof File)
  .refine(
    (file) => !file || ACCEPTED_IMAGE_TYPES.includes(file.type),
    'Image must be a JPG, PNG, WebP, or GIF file.'
  )
  .refine(
    (file) => !file || file.size <= MAX_IMAGE_BYTES,
    'Image must be 5 MB or smaller.'
  )

export function createProductFormSchema(isEditing: boolean) {
  return z.object({
    ...baseProductFields,
    image: optionalImageSchema.refine(
      (file) => isEditing || file instanceof File,
      'Product image is required.'
    ),
  })
}

export const stockAdjustmentSchema = z.object({
  stockQuantity: z
    .string()
    .trim()
    .min(1, 'New stock quantity is required.')
    .refine((val) => {
      const num = Number(val)
      return Number.isInteger(num) && num >= 0
    }, 'Stock quantity must be a whole number (0 or greater).'),
})

export type ProductFormValues = z.infer<ReturnType<typeof createProductFormSchema>>
export type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentSchema>