import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { startSession } from '@/entities/session'
import { describeError, isApiError } from '@/shared/api'
import { HOME_BY_ROLE, ROUTES } from '@/shared/config'
import { safeInternalPath } from '@/shared/lib/navigation'
import { emailSchema } from '@/shared/lib/validation'
import { Alert, AuthCard, Button, TextField } from '@/shared/ui'
import { login } from '../api/login'

const schema = z.object({
  email: emailSchema,
  // Only required: the policy applies when a password is created.
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const notice = (location.state as { notice?: string } | null)?.notice
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(null)
    try {
      const session = await login(email, password)
      startSession(session)
      const destination =
        safeInternalPath(searchParams.get('from')) ?? HOME_BY_ROLE[session.user.role]
      navigate(destination, { replace: true })
    } catch (error) {
      setFormError(
        // Same text for wrong credentials and inactive accounts.
        isApiError(error, 'INVALID_CREDENTIALS')
          ? 'Correo o contraseña incorrectos.'
          : describeError(error),
      )
    }
  })

  return (
    <AuthCard
      title="Inicia sesión"
      footer={
        <>
          <p>
            <Link
              to={ROUTES.forgotPassword}
              className="font-medium text-emerald-700 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </p>
          <p>
            ¿Quieres ser voluntario?{' '}
            <Link to={ROUTES.register} className="font-medium text-emerald-700 hover:underline">
              Crea tu cuenta
            </Link>
          </p>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {notice && !formError && <Alert tone="success">{notice}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField
          label="Correo"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting} loadingText="Ingresando…">
          Ingresar
        </Button>
      </form>
    </AuthCard>
  )
}
