import type { ReactNode } from 'react'
import { WordSticker, Sparkle, XSticker } from '../brand-stickers/BrandStickers'
import { BRAND_TAGLINE, Logo, MARK_X_PATH } from '../logo/Logo'

export interface AuthLayoutProps {
  title: string
  description?: string
  /** Navigation above the title, e.g. "Crear cuenta / Iniciar sesión". */
  tabs?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/**
 * Access screens (login, registration, passwords): a green brand panel with
 * the big "×" and the brand stickers next to the form. On small screens only
 * the form is shown. The panel is decorative, so screen readers skip it.
 */
export function AuthLayout({ title, description, tabs, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,560px)_1fr]">
      <aside
        aria-hidden="true"
        data-testid="auth-brand-panel"
        className="relative hidden overflow-hidden bg-brand-deep px-14 py-12 text-white lg:flex lg:flex-col"
      >
        <svg viewBox="0 0 40 40" className="absolute -bottom-24 -right-28 size-[420px] text-brand">
          <path d={MARK_X_PATH} stroke="currentColor" strokeWidth="9.5" strokeLinecap="round" fill="none" />
        </svg>
        <Logo tone="light" />
        <p className="mt-2 text-sm font-semibold text-white/70">{BRAND_TAGLINE}.</p>
        <div className="my-auto max-w-sm space-y-6 pt-16">
          <p className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight">
            Descubre.
            <br />
            Construye.
            <br />
            <span className="text-brand-soft">Conecta.</span>
          </p>
          <p className="text-[17px] leading-relaxed text-white/80">
            Becas, investigación, prácticas y voluntariados para crecer académicamente. Lo que hoy vive disperso,
            aquí, en un solo lugar.
          </p>
        </div>
        <div className="relative z-10 flex items-end gap-6">
          <XSticker className="size-24 -rotate-6" />
          <WordSticker underline className="mb-4 rotate-[-4deg] text-2xl">
            Sueña. Postula. Crece.
          </WordSticker>
          <Sparkle className="mb-16 size-5 text-cat-animales" />
        </div>
      </aside>

      <main className="flex items-center justify-center bg-paper px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px] space-y-7">
          <div className="space-y-1 lg:hidden">
            <Logo />
            <p className="text-sm font-semibold text-muted">{BRAND_TAGLINE}.</p>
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
