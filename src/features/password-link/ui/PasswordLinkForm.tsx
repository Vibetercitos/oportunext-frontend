import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { type AccountLinkType, describeError, isApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { applyFieldErrors } from '@/shared/lib/forms'
import { newPasswordSchema } from '@/shared/lib/validation'
import { Alert, Button, PageSpinner, TextField } from '@/shared/ui'
import { setPasswordFromLink, verifyLink } from '../api/password-link-api'
import { useLinkToken } from '../lib/use-link-token'

const schema = z
  .object({
    password: newPasswordSchema,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'Las contraseñas no coinciden.',
  })

type FormValues = z.infer<typeof schema>
type LinkStatus = 'checking' | 'valid' | 'invalid' | 'unavailable'

export interface PasswordLinkFormProps {
  type: AccountLinkType
  onDone: () => void
  submitLabel: string
}

/**
 * Defines a password from a single-use link. The link is checked with the
 * backend before showing the form, so nobody types a password in vain.
 */
export function PasswordLinkForm({ type, onDone, submitLabel }: PasswordLinkFormProps) {
  const token = useLinkToken()
  const [status, setStatus] = useState<LinkStatus>(token ? 'checking' : 'invalid')
  const [message, setMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmation: '' },
  })

  useEffect(() => {
    if (!token) return
    let active = true
    verifyLink(token, type)
      .then(() => active && setStatus('valid'))
      .catch((error: unknown) => {
        if (!active) return
        if (isApiError(error) && error.status === 400) {
          setStatus('invalid')
        } else {
          setStatus('unavailable')
          setMessage(describeError(error))
        }
      })
    return () => {
      active = false
    }
  }, [token, type])

  const onSubmit = handleSubmit(async ({ password }) => {
    setMessage(null)
    try {
      await setPasswordFromLink(type, token!, password)
      onDone()
    } catch (error) {
      if (isApiError(error, 'INVALID_OR_EXPIRED_LINK')) {
        setStatus('invalid')
      } else if (
        isApiError(error, 'VALIDATION_ERROR') &&
        applyFieldErrors(error, setError, ['password'])
      ) {
        return
      } else {
        setMessage(describeError(error))
      }
    }
  })

  if (status === 'checking') return <PageSpinner label="Verificando el enlace…" />

  if (status === 'invalid') {
    return (
      <div className="space-y-4">
        <Alert tone="error">Este enlace ya no es válido: venció o ya se usó.</Alert>
        <p className="text-sm text-slate-600">
          Puedes pedir un enlace nuevo desde{' '}
          <Link to={ROUTES.forgotPassword} className="font-medium text-emerald-700 hover:underline">
            recuperar contraseña
          </Link>
          .
        </p>
      </div>
    )
  }

  if (status === 'unavailable') return <Alert tone="error">{message}</Alert>

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message && <Alert tone="error">{message}</Alert>}
      <TextField
        label="Nueva contraseña"
        type="password"
        autoComplete="new-password"
        hint="Al menos 10 caracteres."
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Repite la contraseña"
        type="password"
        autoComplete="new-password"
        error={errors.confirmation?.message}
        {...register('confirmation')}
      />
      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
