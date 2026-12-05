export type Category = {
  categoryId: number
  name: string
  description: string | null
  requiresPrescription: boolean
}

export type CreateCategoryRequest = {
  name: string
  description: string
  requiresPrescription: boolean
}

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>