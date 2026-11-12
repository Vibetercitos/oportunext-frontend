import type { ReactNode } from 'react'

function Block({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`admin-skeleton block rounded-lg ${className}`} />
}

function LoadingRegion({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return <div role="status" aria-label={label} aria-busy="true" className={className}>
    <span className="sr-only">{label}</span>{children}
  </div>
}

export function AdminListSkeleton({ label, rows = 5, roundAvatar = false }: { label: string; rows?: number; roundAvatar?: boolean }) {
  return <LoadingRegion label={label} className="mt-3 grid gap-2">
    {Array.from({ length: rows }, (_, index) => <div key={index} className="flex h-[70px] items-center gap-3 rounded-2xl border border-line/70 bg-surface p-3">
      <Block className={`size-10 shrink-0 ${roundAvatar ? '!rounded-full' : ''}`} />
      <div className="grid min-w-0 flex-1 gap-2"><Block className={`h-3.5 ${index % 3 === 1 ? 'w-3/5' : 'w-4/5'}`} /><Block className="h-3 w-2/3" /></div>
      <Block className="size-2.5 shrink-0 !rounded-full" />
    </div>)}
  </LoadingRegion>
}

export function AdminSplitDetailSkeleton({ label, organization = false }: { label: string; organization?: boolean }) {
  return <LoadingRegion label={label} className="grid content-start gap-5">
    <div className="flex items-center gap-4"><Block className={`size-16 shrink-0 ${organization ? '!rounded-xl' : '!rounded-full'}`} /><div className="grid flex-1 gap-3"><Block className="h-6 w-2/5" /><Block className="h-4 w-3/5" /></div><Block className="h-10 w-28" /></div>
    {organization && <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((value) => <div key={value} className="rounded-2xl border border-line bg-surface p-6"><Block className="h-8 w-12" /><Block className="mt-3 h-3 w-3/4" /></div>)}</div>}
    <div className="admin-detail-pair">{[0, 1].map((value) => <div key={value} className="min-h-52 rounded-2xl border border-line bg-surface p-6"><Block className="h-5 w-28" /><Block className="mt-7 h-3 w-full" /><Block className="mt-5 h-3 w-4/5" /><Block className="mt-5 h-3 w-3/5" /></div>)}</div>
    {!organization && <div className="rounded-2xl border border-line bg-surface p-6"><Block className="h-5 w-40" /><Block className="mt-7 h-3 w-4/5" /><Block className="mt-5 h-3 w-2/3" /></div>}
  </LoadingRegion>
}

export function AdminOverviewSkeleton({ label, organization = false }: { label: string; organization?: boolean }) {
  return <LoadingRegion label={label} className="grid gap-5">
    {organization && <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((value) => <div key={value} className="rounded-2xl border border-line bg-surface p-6"><Block className="h-8 w-12" /><Block className="mt-3 h-3 w-3/4" /></div>)}</div>}
    <div className="admin-detail-pair">{[0, 1].map((value) => <div key={value} className="min-h-48 rounded-2xl border border-line bg-surface p-6"><Block className="h-5 w-32" /><Block className="mt-7 h-3 w-full" /><Block className="mt-5 h-3 w-4/5" /></div>)}</div>
  </LoadingRegion>
}

export function AdminTableSkeleton() {
  return <LoadingRegion label="Cargando convocatorias…" className="bg-surface">
    <div className="grid grid-cols-[48px_2fr_1.35fr_1fr_0.8fr_0.7fr_120px] gap-4 border-b border-line px-7 py-4"><Block className="size-4" />{[0, 1, 2, 3, 4, 5].map((value) => <Block key={value} className="h-3 w-4/5" />)}</div>
    {Array.from({ length: 6 }, (_, index) => <div key={index} className="grid min-h-[60px] grid-cols-[48px_2fr_1.35fr_1fr_0.8fr_0.7fr_120px] items-center gap-4 border-b border-line px-7 py-3"><Block className="size-4" /><div className="flex gap-3"><Block className="h-9 w-2 !rounded-full" /><div className="grid flex-1 gap-2"><Block className={`h-3.5 ${index % 2 ? 'w-3/5' : 'w-4/5'}`} /><Block className="h-3 w-20" /></div></div><Block className="h-3.5 w-4/5" /><Block className="h-6 w-24" /><Block className="h-3 w-16" /><Block className="h-3 w-16" /><div className="flex gap-2"><Block className="size-8" /><Block className="size-8" /><Block className="size-8" /></div></div>)}
    <div className="flex justify-between border-b border-line px-7 py-5"><Block className="h-3 w-20" /><Block className="h-8 w-32" /></div>
  </LoadingRegion>
}

export function AdminReportsSkeleton() {
  return <LoadingRegion label="Cargando denuncias…" className="mt-7 grid gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
    <div className="grid content-start gap-3">{[0, 1, 2].map((value) => <div key={value} className="rounded-2xl border border-line bg-surface p-5"><Block className="h-6 w-24" /><Block className="mt-4 h-5 w-4/5" /><Block className="mt-3 h-3 w-3/5" /><Block className="mt-4 h-3 w-1/2" /></div>)}</div>
    <div className="overflow-hidden rounded-2xl border border-line bg-surface"><div className="border-b border-line p-6"><Block className="h-7 w-2/5" /><Block className="mt-4 h-3 w-1/2" /></div><div className="grid gap-3 p-6"><Block className="h-4 w-40" /><Block className="h-14 w-full" /><Block className="h-14 w-full" /><Block className="mt-3 h-24 w-full" /></div><div className="flex justify-end gap-3 border-t border-line p-5"><Block className="h-10 w-28" /><Block className="h-10 w-28" /></div></div>
  </LoadingRegion>
}

export function AdminOpportunityDetailSkeleton() {
  return <LoadingRegion label="Cargando convocatoria…" className="grid gap-6">
    <div className="grid gap-3"><Block className="h-6 w-28" /><Block className="h-8 w-3/5" /><Block className="h-4 w-2/5" /></div>
    <div className="grid gap-5 lg:grid-cols-2">{[0, 1].map((value) => <div key={value} className="min-h-64 rounded-2xl border border-line bg-surface p-6"><Block className="h-5 w-40" /><Block className="mt-7 h-3 w-full" /><Block className="mt-5 h-3 w-5/6" /><Block className="mt-5 h-3 w-3/4" /><Block className="mt-5 h-3 w-2/3" /></div>)}</div>
  </LoadingRegion>
}

export function AdminAuditSkeleton() {
  return <LoadingRegion label="Cargando auditoría…" className="mt-3 grid gap-4">{[0, 1].map((value) => <div key={value} className="flex items-center gap-3"><Block className="size-2 !rounded-full" /><Block className="h-3 w-4/5" /></div>)}</LoadingRegion>
}
