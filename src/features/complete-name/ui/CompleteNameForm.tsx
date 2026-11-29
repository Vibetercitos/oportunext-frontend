import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { updateSessionUser } from '@/entities/session'
import { describeError, isApiError } from '@/shared/api'
import { applyFieldErrors } from '@/shared/lib/forms'
import { personNameSchema } from '@/shared/lib/validation'
import { Alert, AuthLayout, Button, TextField } from '@/shared/ui'
import { renameAccount } from '../api/rename-account'

const schema = z.object({
  firstName: personNameSchema('nombres'),
  lastName: personNameSchema('apellidos'),
})

type FormInput = z.input<typeof schema>
type FormValues = z.output<typeof schema>

/**
 * Accounts created before the registration asked for names complete them
 * once; then the session no longer needs it and the requested screen shows.
 */
export function CompleteNameForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      updateSessionUser(await renameAccount(values))
    } catch (error) {
      if (isApiError(error, 'VALIDATION_ERROR') && applyFieldErrors(error, setError, ['firstName', 'lastName'])) {
        return
      }
      setFormError(describeError(error))
    }
  })

  return (
    <AuthLayout
      title="¿Cómo te llamas?"
      description="Tu nombre se muestra a las organizaciones y en el panel. Solo te lo pedimos una vez."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField label="Nombres" autoComplete="given-name" error={errors.firstName?.message} {...register('firstName')} />
        <TextField label="Apellidos" autoComplete="family-name" error={errors.lastName?.message} {...register('lastName')} />
        <Button type="submit" size="lg" loading={isSubmitting}>
          Guardar y continuar
        </Button>
      </form>
    </AuthLayout>
  )
}
