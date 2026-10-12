import type { ReactNode } from 'react'

type Tone = 'info' | 'success' | 'error'

const TONES: Record<Tone, string> = {
  info: 'border-info/20 bg-info-soft text-info-text',
  success: 'border-success/20 bg-success-soft text-success-text',
  error: 'border-danger/20 bg-danger-soft text-danger-text',
}

export interface AlertProps {
  tone?: Tone
  children: ReactNode
}

/** Errors are announced by screen readers (role="alert"); the rest politely. */
export function Alert({ tone = 'info', children }: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-sm border px-4 py-3 text-sm ${TONES[tone]}`}
    >
      {children}
    </div>
  )
}
