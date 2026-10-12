export interface StatTileProps {
  value: string
  label: string
  tone?: 'light' | 'dark' | 'brand' | 'warning' | 'success'
}

const TONES = {
  light: 'border-line bg-surface text-ink',
  dark: 'border-ink bg-ink text-white',
  brand: 'border-brand-soft bg-brand-soft text-brand-deep',
  warning: 'border-warning-soft bg-warning-soft text-warning-text',
  success: 'border-success-soft bg-success-soft text-success-text',
} as const

export function StatTile({ value, label, tone = 'light' }: StatTileProps) {
  return (
    <div className={`rounded-lg border p-4 ${TONES[tone]}`}>
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide opacity-75">{label}</p>
    </div>
  )
}
