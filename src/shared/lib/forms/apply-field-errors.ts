import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/api'

/**
 * Shows the fields rejected by the backend (VALIDATION_ERROR) next to each
 * input. Returns false when none of them belongs to the form.
 */
export function applyFieldErrors<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  formFields: readonly Path<T>[],
): boolean {
  let applied = false
  for (const { field } of error.fields) {
    if ((formFields as readonly string[]).includes(field)) {
      setError(field as Path<T>, { message: 'Revisa este dato.' })
      applied = true
    }
  }
  return applied
}
