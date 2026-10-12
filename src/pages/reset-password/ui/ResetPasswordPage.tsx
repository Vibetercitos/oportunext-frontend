import { useNavigate } from 'react-router'
import { PasswordLinkForm } from '@/features/password-link'
import { ROUTES } from '@/shared/config'
import { AuthLayout } from '@/shared/ui'

/** New password from the 30-minute recovery link. */
export function ResetPasswordPage() {
  const navigate = useNavigate()

  return (
    <AuthLayout
      title="Crea una nueva contraseña"
      description="Al cambiarla se cerrarán tus sesiones abiertas en otros dispositivos."
    >
      <PasswordLinkForm
        type="password_reset"
        submitLabel="Cambiar contraseña"
        onDone={() =>
          navigate(ROUTES.login, {
            state: {
              notice: 'Tu contraseña fue cambiada. Inicia sesión con la nueva contraseña.',
            },
          })
        }
      />
    </AuthLayout>
  )
}
