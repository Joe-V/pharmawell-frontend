import { z } from 'zod'

export function createCheckoutSchema(requiresPrescription: boolean) {
  return z
    .object({
      shippingAddress: z
        .string()
        .trim()
        .min(5, 'Please enter a complete shipping address (at least 5 characters).')
        .max(250, 'Address must be at most 250 characters.'),
      phoneNumber: z
        .string()
        .trim()
        .min(8, 'Please enter a valid phone number.')
        .regex(/^\+?[0-9\s\-()]{8,20}$/, 'Invalid phone number format.'),
      prescriptionNote: z.string().trim().optional(),
    })
    .refine(
      (data) => {
        if (!requiresPrescription) return true
        return Boolean(data.prescriptionNote && data.prescriptionNote.trim().length >= 3)
      },
      {
        message:
          'A prescription note or doctor reference is required for restricted medicines.',
        path: ['prescriptionNote'],
      }
    )
}

export type CheckoutFormValues = z.infer<ReturnType<typeof createCheckoutSchema>>