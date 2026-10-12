import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { describeError, isApiError } from '@/shared/api'
import { CONSENT_TEXT, CONSENT_VERSION, ROUTES } from '@/shared/config'
import { applyFieldErrors } from '@/shared/lib/forms'
import { emailSchema, newPasswordSchema } from '@/shared/lib/validation'
import { Alert, AuthCard, Button, CheckboxField, TextField } from '@/shared/ui'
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
    <AuthCard
      title="Crea tu cuenta de voluntario"
      description="Postula a convocatorias de voluntariado y sigue tus postulaciones."
      footer={
        <p>
          ¿Ya tienes una cuenta?{' '}
          <Link to={ROUTES.login} className="font-medium text-emerald-700 hover:underline">
            Inicia sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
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
          autoComplete="new-password"
          hint="Al menos 10 caracteres."
          error={errors.password?.message}
          {...register('password')}
        />
        <section
          aria-labelledby="consent-title"
          className="space-y-2 rounded-md bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-200"
        >
          <h2 id="consent-title" className="text-sm font-medium text-slate-800">
            Tratamiento de datos personales (versión {CONSENT_VERSION})
          </h2>
          {CONSENT_TEXT.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
        <CheckboxField
          label="Acepto el tratamiento de mis datos personales."
          error={errors.consentAccepted?.message}
          {...register('consentAccepted')}
        />
        <Button type="submit" loading={isSubmitting}>
          Crear cuenta
        </Button>
      </form>
    </AuthCard>
  )
}
