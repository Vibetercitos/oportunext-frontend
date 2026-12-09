import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { describeError, isApiError } from '@/shared/api'
import { CONSENT_TEXT, CONSENT_VERSION, ROUTES } from '@/shared/config'
import { applyFieldErrors } from '@/shared/lib/forms'
import { emailSchema, newPasswordSchema, personNameSchema } from '@/shared/lib/validation'
import {
  Alert,
  AuthLayout,
  Button,
  buttonClassName,
  CheckboxField,
  Divider,
  PasswordField,
  TabNav,
  TextField,
} from '@/shared/ui'
import { registerVolunteer } from '../api/register-volunteer'

const schema = z.object({
  firstName: personNameSchema('nombres'),
  lastName: personNameSchema('apellidos'),
  email: emailSchema,
  password: newPasswordSchema,
  confirmation: z.string(),
  consentAccepted: z.boolean().refine(Boolean, {
    message: 'Debes aceptar el tratamiento de tus datos para crear la cuenta.',
  }),
}).refine((values) => values.password === values.confirmation, {
  path: ['confirmation'],
  message: 'Las contraseñas no coinciden.',
})

type FormInput = z.input<typeof schema>
type FormValues = z.output<typeof schema>

const MESSAGES: Record<string, string> = {
  // Generic on purpose: it does not confirm that the email has an account.
  EMAIL_ALREADY_REGISTERED:
    'No pudimos crear la cuenta con ese correo. Si ya tienes una, inicia sesión o recupera tu contraseña.',
  CONSENT_VERSION_MISMATCH:
    'El texto del consentimiento cambió. Recarga la página para leer la versión vigente antes de registrarte.',
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const from = searchParams.get('from')
  const loginPath = from ? `${ROUTES.login}?from=${encodeURIComponent(from)}` : ROUTES.login
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmation: '', consentAccepted: false },
  })

  const onSubmit = handleSubmit(async ({ confirmation: _confirmation, ...values }) => {
    setFormError(null)
    try {
      await registerVolunteer({ ...values, consentVersion: CONSENT_VERSION })
      navigate(loginPath, {
        state: { notice: 'Tu cuenta fue creada. Ya puedes iniciar sesión.' },
      })
    } catch (error) {
      if (isApiError(error, 'VALIDATION_ERROR')) {
        if (applyFieldErrors(error, setError, ['firstName', 'lastName', 'email', 'password', 'consentAccepted'])) return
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
            { label: 'Iniciar sesión', to: loginPath },
          ]}
        />
      }
      title="Únete como postulante"
      description="Toma un minuto. Luego armas tu perfil y a postular."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert tone="error">{formError}</Alert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Nombres"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <TextField
            label="Apellidos"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>
        <TextField
          label="Correo"
          type="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Contraseña"
          showRequirements
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label="Repite la contraseña"
          autoComplete="new-password"
          error={errors.confirmation?.message}
          {...register('confirmation')}
        />
        <div className="space-y-3">
          <CheckboxField
            label="Acepto el tratamiento de mis datos personales y los términos de uso."
            error={errors.consentAccepted?.message}
            {...register('consentAccepted')}
          />
          <p className="text-xs text-muted">
            Lee la{' '}
            <Link to={ROUTES.privacy} target="_blank" className="font-semibold text-brand-deep underline">
              Política de privacidad
            </Link>{' '}
            y los{' '}
            <Link to={ROUTES.terms} target="_blank" className="font-semibold text-brand-deep underline">
              Términos y condiciones
            </Link>
            .
          </p>
          <details className="group rounded-sm border border-line bg-surface px-4 py-3 text-sm">
            <summary className="cursor-pointer font-medium text-brand-deep marker:text-brand">
              Resumen del tratamiento de datos (versión {CONSENT_VERSION})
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
      <Link to={loginPath} className={buttonClassName({ variant: 'outline', size: 'lg' })}>
        Iniciar sesión
      </Link>
    </AuthLayout>
  )
}
