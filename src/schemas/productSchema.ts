import { z } from 'zod'

export const productFormSchema = z.object({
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
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true
        try {
          const parsed = new URL(val)
          return parsed.protocol === 'http:' || parsed.protocol === 'https:'
        } catch {
          return false
        }
      },
      'Enter a valid http/https image URL or leave blank.',
    ),
})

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

export type ProductFormValues = z.infer<typeof productFormSchema>
export type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentSchema>