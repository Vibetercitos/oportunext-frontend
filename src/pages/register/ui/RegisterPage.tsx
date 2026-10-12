import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { describeError, isApiError } from '@/shared/api'
import { CONSENT_TEXT, CONSENT_VERSION, ROUTES } from '@/shared/config'
import { applyFieldErrors } from '@/shared/lib/forms'
import { emailSchema, newPasswordSchema } from '@/shared/lib/validation'
import {
  Alert,
  AuthLayout,
  Button,
  buttonClassName,
  CheckboxField,
  Divider,
  TabNav,
  TextField,
} from '@/shared/ui'
import { registerVolunteer } from '../api/register-volunteer'

const schema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
  consentAccepted: z.boolean().refine(Boolean, {
    message: 'Debes aceptar el tratamiento de tus datos para crear la cuenta.',
  }),
})

type FormValues = z.infer<typeof schema>

const MESSAGES: Record<string, string> = {
  // Generic on purpose: it does not confirm that the email has an account.
  EMAIL_ALREADY_REGISTERED:
    'No pudimos crear la cuenta con ese correo. Si ya tienes una, inicia sesión o recupera tu contraseña.',
  CONSENT_VERSION_MISMATCH:
    'El texto del consentimiento cambió. Recarga la página para leer la versión vigente antes de registrarte.',
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', consentAccepted: false },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await registerVolunteer({ ...values, consentVersion: CONSENT_VERSION })
      navigate(ROUTES.login, {
        state: { notice: 'Tu cuenta fue creada. Ya puedes iniciar sesión.' },
      })
    } catch (error) {
      if (isApiError(error, 'VALIDATION_ERROR')) {
        if (applyFieldErrors(error, setError, ['email', 'password', 'consentAccepted'])) return
      }
      setFormError((isApiError(error) && MESSAGES[error.code]) || describeError(error))
    }
  })

  return (
    <AuthLayout
      tabs={
        <TabNav
          label="Acceso"
          items={[
            { label: 'Crear cuenta', to: ROUTES.register },
            { label: 'Iniciar sesión', to: ROUTES.login },
          ]}
        />
      }
      title="Únete como voluntario"
      description="Toma un minuto. Luego armas tu perfil y a postular."
    >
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
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 10 caracteres"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="space-y-3">
          <CheckboxField
            label="Acepto el tratamiento de mis datos personales."
            error={errors.consentAccepted?.message}
            {...register('consentAccepted')}
          />
          <details className="group rounded-sm border border-line bg-surface px-4 py-3 text-sm">
            <summary className="cursor-pointer font-medium text-brand-deep marker:text-brand">
              Leer la política de tratamiento de datos (versión {CONSENT_VERSION})
            </summary>
            <div className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              {CONSENT_TEXT.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </details>
        </div>
        <Button type="submit" size="lg" loading={isSubmitting}>
          Crear mi cuenta
        </Button>
      </form>
      <Divider label="¿ya tienes cuenta?" />
      <Link to={ROUTES.login} className={buttonClassName({ variant: 'outline', size: 'lg' })}>
        Iniciar sesión
      </Link>
    </AuthLayout>
  )
}
