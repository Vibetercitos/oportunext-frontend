import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { startSession } from '@/entities/session'
import { describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { postLoginPath } from '@/shared/lib/navigation'
import { emailSchema } from '@/shared/lib/validation'
import {
  Alert,
  AuthLayout,
  Button,
  buttonClassName,
  Divider,
  TabNav,
  TextField,
} from '@/shared/ui'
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
  const from = searchParams.get('from')
  const registerPath = from ? `${ROUTES.register}?from=${encodeURIComponent(from)}` : ROUTES.register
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
      navigate(postLoginPath(searchParams.get('from'), session.user.role), { replace: true })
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
    <AuthLayout
      tabs={
        <TabNav
          label="Acceso"
          items={[
            { label: 'Crear cuenta', to: registerPath },
            { label: 'Iniciar sesión', to: ROUTES.login },
          ]}
        />
      }
      title="Inicia sesión"
      description="Qué bueno verte de nuevo."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {notice && !formError && <Alert tone="success">{notice}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField
          label="Correo"
          type="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="space-y-2">
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <p className="text-right text-sm">
            <Link to={ROUTES.forgotPassword} className="font-medium">
              ¿Olvidaste tu contraseña?
            </Link>
          </p>
        </div>
        <Button type="submit" size="lg" loading={isSubmitting} loadingText="Ingresando…">
          Ingresar
        </Button>
      </form>
      <Divider label="¿aún no tienes cuenta?" />
      <Link to={registerPath} className={buttonClassName({ variant: 'outline', size: 'lg' })}>
        Crear cuenta de voluntario
      </Link>
    </AuthLayout>
  )
}
