import { z } from 'zod'

/** Same character-based policy as the backend. */
export const PASSWORD_MIN_LENGTH = 10
export const PASSWORD_MAX_LENGTH = 64

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** Characters as the user sees them (an emoji or "á" is one), like the backend. */
export function characterCount(value: string): number {
  let count = 0
  for (const _segment of segmenter.segment(value)) count++
  return count
}

/** Same rule as the backend: 2 to 80 characters after collapsing spaces. */
export const personNameSchema = (label: string) =>
  z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, ' '))
    .pipe(
      z
        .string()
        .min(2, `Escribe tus ${label} (al menos 2 letras).`)
        .max(80, `Tus ${label} pueden tener hasta 80 caracteres.`),
    )

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Ingresa tu correo.')
  .pipe(z.email('Ingresa un correo válido.'))

/** For new passwords; the login only checks that one was written. */
export const newPasswordSchema = z
  .string()
  .refine((value) => characterCount(value) >= PASSWORD_MIN_LENGTH, {
    message: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
  })
  .refine((value) => characterCount(value) <= PASSWORD_MAX_LENGTH, {
    message: `La contraseña debe tener como máximo ${PASSWORD_MAX_LENGTH} caracteres.`,
  })
  .refine((value) => /\p{Lu}/u.test(value), {
    message: 'Incluye al menos una letra mayúscula.',
  })
  .refine((value) => /\p{Ll}/u.test(value), {
    message: 'Incluye al menos una letra minúscula.',
  })
  .refine((value) => /\p{Nd}/u.test(value), {
    message: 'Incluye al menos un número.',
  })
  .refine((value) => /[^\p{L}\p{N}\s]/u.test(value), {
    message: 'Incluye al menos un símbolo, como !, @ o #.',
  })
