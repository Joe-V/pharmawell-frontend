import { z } from 'zod'

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters.')
    .max(80, 'Category name must be at most 80 characters.'),
  description: z
    .string()
    .trim()
    .min(3, 'Please enter a brief description (at least 3 characters).')
    .max(300, 'Description must be at most 300 characters.'),
  requiresPrescription: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>