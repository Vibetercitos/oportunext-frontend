import type { ReactNode } from 'react'
import {
  FUNDING_LABEL,
  OPPORTUNITY_TYPE_LABEL,
  type OpportunityDetail,
  STUDY_LEVEL_LABEL,
} from '@/entities/convocatoria'
import { buttonClassName } from '@/shared/ui'

const DAY = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-brand-soft p-4 text-brand-deep">
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-1 font-display text-lg font-extrabold">{value}</p>
    </div>
  )
}

/**
 * Detail of an opportunity from an official source (ADR-023): oXtunity
 * summarizes it and links to the official call, where one applies.
 */
export function ExternalOpportunityDetail({ opportunity: o, back }: { opportunity: OpportunityDetail; back: ReactNode }) {
  const levels = o.studyLevels.map((level) => STUDY_LEVEL_LABEL[level]).join(', ')
  const deadline = o.endDate ? DAY.format(new Date(`${o.endDate}T00:00:00Z`)) : 'Ver convocatoria oficial'

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-8">
      {back}

      <header className="mt-5 rounded-[26px] border border-line bg-surface px-7 py-8 shadow-card">
        <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">
          {OPPORTUNITY_TYPE_LABEL[o.type]}
        </span>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight">{o.title}</h1>
        <p className="mt-2 font-semibold text-muted">{o.institutionName}</p>
      </header>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_348px]">
        <div className="grid h-fit gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Fact label="Cierre" value={deadline} />
            <Fact label="Destino" value={o.destinationCountry ?? 'Varios'} />
            <Fact label="Financiamiento" value={o.funding ? FUNDING_LABEL[o.funding] : 'Ver bases'} />
            <Fact label="Nivel" value={levels || 'Ver bases'} />
          </div>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-extrabold">De qué se trata</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-muted">{o.description}</p>
          </section>

          {(o.eligibility || o.requirements) && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="font-display text-2xl font-extrabold">A quién está dirigida</h2>
              {o.eligibility && <p className="mt-3 leading-7 text-muted">{o.eligibility}</p>}
              {o.requirements && (
                <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                  <span className="font-bold text-ink">Requisitos:</span> {o.requirements}
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="h-fit rounded-[20px] bg-ink p-6 text-white">
          <p className="text-xs font-bold uppercase tracking-wide text-white/70">Fuente oficial</p>
          {o.officialUrl && (
            <a
              href={o.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 ${buttonClassName({ variant: 'accent', size: 'lg', fullWidth: true })}`}
            >
              Postular en el sitio oficial ↗
            </a>
          )}
          <p className="mt-3 text-sm leading-5 text-white/70">
            Esta oportunidad la reunimos de su fuente oficial. Las bases, fechas y requisitos los define {o.institutionName};
            verifícalos allí antes de postular.
          </p>
        </aside>
      </div>
    </main>
  )
}
