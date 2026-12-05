import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { LEGAL_UPDATED_AT, ROUTES } from '@/shared/config'
import { Logo } from '@/shared/ui'

/** Reading layout shared by the privacy policy and the terms. */
export function LegalLayout({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-6 py-4">
          <Link to="/" aria-label="Ir al inicio">
            <Logo size="md" />
          </Link>
          <nav aria-label="Documentos legales" className="ml-auto flex gap-4 text-sm font-semibold">
            <Link to={ROUTES.privacy} className="text-muted hover:text-ink">Privacidad</Link>
            <Link to={ROUTES.terms} className="text-muted hover:text-ink">Términos</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted">Última actualización: {LEGAL_UPDATED_AT}</p>
        <div className="mt-6 text-lg text-muted">{intro}</div>
        <div className="legal-doc mt-10 space-y-10 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-ink [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </main>
    </div>
  )
}
