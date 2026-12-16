import { z } from 'zod'

export const nameSchema = z.string().trim().min(2, "Name must contain at least 2 characters")
  .max(50, "Name cannot exceed 50 characters")
  .refine(
    (value) => !/[\p{Cf}]/u.test(value),
    "Invisible formatting characters are not allowed"
  )
  .regex(
    /^[a-zA-Z ]+$/,
    "Only alphabets and spaces are allowed"
  );

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .max(254, 'Enter a valid email address.')
  .email('Enter a valid email address.')

export const loginPasswordSchema = z
  .string()
  .refine((password) => password.trim().length > 0, 'Password is required.')

export const registrationPasswordSchema = z
  .string()
  .refine((password) => password.trim().length > 0, 'Password is required.')
  .refine(
    (password) =>
      password.length >= 8 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9\s]/.test(password),
    'Use at least 8 characters, including uppercase, lowercase, a number, and a symbol.',
  )

export const registrationConfirmationSchema = z
  .object({
    password: z.string(),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine(
    ({ password, confirmPassword }) =>
      !confirmPassword || password === confirmPassword,
    {
      path: ['confirmPassword'],
      message: 'Passwords do not match.',
    },
  )

function getFirstValidationError<T>(schema: z.ZodType<T>, value: string) {
  const result = schema.safeParse(value)
  return result.success ? '' : result.error.issues[0]?.message ?? ''
}

export function validateRegistrationConfirmation(
  password: string,
  confirmPassword: string,
) {
  const result = registrationConfirmationSchema.safeParse({
    password,
    confirmPassword,
  })
  return result.success ? '' : result.error.issues[0]?.message ?? ''
}

export const validateName = (name: string) => getFirstValidationError(nameSchema, name)
export const validateEmail = (email: string) => getFirstValidationError(emailSchema, email)
export const validateLoginPassword = (password: string) =>
  getFirstValidationError(loginPasswordSchema, password)
export const validateRegistrationPassword = (password: string) =>
  getFirstValidationError(registrationPasswordSchema, password)
