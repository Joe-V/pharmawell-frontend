import { z } from 'zod'

export const PRODUCT_ID_PATTERN = /^[0-9a-fA-F]{24}$/
export const MEDICATION_LIST_MAX_QUANTITY = 100

export function isMedicationProductId(productId: string) {
  return PRODUCT_ID_PATTERN.test(productId)
}

export function isValidMedicationQuantity(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MEDICATION_LIST_MAX_QUANTITY
  )
}

export function getMedicationQuantityError(value: unknown) {
  if (!Number.isFinite(value) || !Number.isInteger(value)) return 'Quantity must be a whole number.'
  if ((value as number) < 1) return 'Quantity must be at least 1.'
  if ((value as number) > MEDICATION_LIST_MAX_QUANTITY) return 'Quantity cannot exceed 100.'
  return null
}

export const medicationListItemSchema = z.object({
  productId: z.string().regex(PRODUCT_ID_PATTERN, 'Invalid medicine selected.'),
  quantity: z
    .number()
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.')
    .max(MEDICATION_LIST_MAX_QUANTITY, 'Quantity cannot exceed 100.'),
})

export const medicationListFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a name for this medication list.')
    .max(100, 'List names must be 100 characters or fewer.'),
})

export const medicationListCheckoutSchema = (requiresPrescription: boolean) =>
  z
    .object({
      shippingAddress: z
        .string()
        .trim()
        .min(5, 'Please enter a complete shipping address (at least 5 characters).')
        .max(300, 'Address must be at most 300 characters.'),
      phoneNumber: z
        .string()
        .trim()
        .max(20, 'Phone number must be at most 20 characters.')
        .refine(
          (value) => !value || /^\+?[0-9\s\-()]{8,20}$/.test(value),
          'Invalid phone number format.'
        ),
      prescriptionNote: z
        .string()
        .trim()
        .max(1000, 'Prescription note must be at most 1000 characters.')
        .optional(),
    })
    .refine(
      (data) =>
        !requiresPrescription ||
        Boolean(data.prescriptionNote && data.prescriptionNote.trim().length >= 3),
      {
        message:
          'A prescription note or doctor reference is required for restricted medicines.',
        path: ['prescriptionNote'],
      }
    )

export type MedicationListFormValues = z.infer<typeof medicationListFormSchema>
export type MedicationListCheckoutValues = z.infer<
  ReturnType<typeof medicationListCheckoutSchema>
>
