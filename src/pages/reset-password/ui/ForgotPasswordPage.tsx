import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { describeError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { emailSchema } from '@/shared/lib/validation'
import { Alert, AuthLayout, Button, TextField } from '@/shared/ui'
import { requestPasswordReset } from '../api/request-password-reset'

const schema = z.object({ email: emailSchema })

type FormValues = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '' } })

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null)
    try {
      await requestPasswordReset(email)
      setSent(true)
    } catch (error) {
      setFormError(describeError(error))
    }
  })

  return (
    <AuthLayout
      title="Recupera tu contraseña"
      description="Te enviaremos un enlace para crear una nueva contraseña. Vence en 30 minutos."
      footer={
        <p>
          <Link to={ROUTES.login} className="font-medium">
            Volver a iniciar sesión
          </Link>
        </p>
      }
    >
      {sent ? (
        // Same message whether the account exists or not.
        <Alert tone="success">
          Si existe una cuenta con ese correo, te enviamos un enlace para cambiar la contraseña.
          Revisa tu bandeja de entrada.
        </Alert>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {formError && <Alert tone="error">{formError}</Alert>}
          <TextField
            label="Correo"
            type="email"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" size="lg" loading={isSubmitting}>
            Enviar enlace
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
