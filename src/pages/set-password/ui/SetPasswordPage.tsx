import { useNavigate } from 'react-router'
import { PasswordLinkForm } from '@/features/password-link'
import { ROUTES } from '@/shared/config'
import { AuthLayout } from '@/shared/ui'

/** First password of a manager, from the link sent when the organization was created. */
export function SetPasswordPage() {
  const navigate = useNavigate()

  return (
    <AuthLayout
      title="Define tu contraseña"
      description="Con esta contraseña entrarás a OportuNext como gestor de tu organización."
    >
      <PasswordLinkForm
        type="set_password"
        submitLabel="Guardar contraseña"
        onDone={() =>
          navigate(ROUTES.login, {
            state: { notice: 'Tu contraseña fue definida. Ya puedes iniciar sesión.' },
          })
        }
      />
    </AuthLayout>
  )
}
