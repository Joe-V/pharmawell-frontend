export type Category = {
  id: string
  name: string
  description?: string
  requiresPrescription: boolean
  productCount?: number
  createdAt?: string
  updatedAt?: string
}