import type { ReactNode } from 'react'
import { BRAND_TAGLINE, Logo } from '../logo/Logo'

export interface AuthLayoutProps {
  title: string
  description?: string
  /** Navigation above the title, e.g. "Crear cuenta / Iniciar sesión". */
  tabs?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/**
 * Access screens (login, registration, passwords) as in the design mock: a
 * dark panel with the category arches next to the form. On small screens only
 * the form is shown. The panel is decorative, so screen readers skip it.
 */
export function AuthLayout({ title, description, tabs, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,560px)_1fr]">
      <aside
        aria-hidden="true"
        data-testid="auth-brand-panel"
        className="relative hidden overflow-hidden bg-admin-panel px-14 py-12 text-white lg:flex lg:flex-col"
      >
        <Logo tone="light" />
        <p className="mt-2 text-sm font-semibold text-white/60">{BRAND_TAGLINE}</p>
        <span className="absolute top-10 right-0 h-[190px] w-[100px] rounded-t-full bg-cat-educacion" />
        <span className="absolute top-[130px] right-[120px] h-[150px] w-[110px] rounded-t-full bg-cat-animales" />
        <span className="absolute top-[250px] right-[30px] h-[120px] w-[90px] rounded-t-full bg-cat-alimentacion" />
        <div className="my-auto max-w-sm space-y-6 pt-48">
          <p className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight">
            Tu perfil
            <br />
            abre puertas.
          </p>
          <p className="text-[17px] leading-relaxed text-white/70">
            Becas, investigación, prácticas y voluntariados para crecer académicamente. Lo que hoy
            vive disperso, aquí, en un solo lugar.
          </p>
        </div>
        <span className="absolute -bottom-36 -left-28 size-72 rounded-full border border-white/15" />
        <div className="relative z-10 flex gap-8">
          <div>
            <p className="font-display text-2xl font-extrabold text-cat-animales">+120</p>
            <p className="text-sm text-white/60">convocatorias activas</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold text-cat-ambiente">24</p>
            <p className="text-sm text-white/60">organizaciones</p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-paper px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px] space-y-7">
          <div className="space-y-1 lg:hidden">
            <Logo />
            <p className="text-sm font-semibold text-muted">{BRAND_TAGLINE}</p>
          </div>
          {tabs}
          <header className="space-y-1.5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
              {title}
            </h1>
            {description && <p className="text-[15px] text-muted">{description}</p>}
          </header>
          {children}
          {footer && <div className="space-y-3 text-center text-sm text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
