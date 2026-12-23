import { z } from 'zod'

export interface BookingValidationCopy {
  firstNameRequired: string
  lastNameRequired: string
  phoneInvalid: string
  emailInvalid: string
  noteTooLong: string
}

export function createBookingPatientSchema(copy: BookingValidationCopy) {
  return z.object({
    firstName: z.string().trim().min(2, copy.firstNameRequired).max(80),
    lastName: z.string().trim().min(2, copy.lastNameRequired).max(80),
    phone: z
      .string()
      .trim()
      .min(8, copy.phoneInvalid)
      .max(30)
      .regex(/^[+\d\s().-]+$/, copy.phoneInvalid),
    email: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || z.string().email().safeParse(v).success, copy.emailInvalid),
    note: z.string().trim().max(600, copy.noteTooLong).optional(),
    website: z.string().max(0).optional(),
  })
}

export interface ContactValidationCopy {
  fullNameRequired: string
  phoneOrEmailRequired: string
  emailInvalid: string
  messageMin: string
  messageMax: string
}

export function createContactSchema(copy: ContactValidationCopy) {
  return z
    .object({
      fullName: z.string().trim().min(2, copy.fullNameRequired).max(120),
      phone: z.string().trim().max(30).optional(),
      email: z
        .string()
        .trim()
        .optional()
        .refine((v) => !v || z.string().email().safeParse(v).success, copy.emailInvalid),
      subject: z.string().trim().max(120).optional(),
      message: z.string().trim().min(10, copy.messageMin).max(2000, copy.messageMax),
      website: z.string().max(0).optional(),
    })
    .refine((data) => Boolean(data.phone?.trim() || data.email?.trim()), {
      message: copy.phoneOrEmailRequired,
      path: ['phone'],
    })
}

