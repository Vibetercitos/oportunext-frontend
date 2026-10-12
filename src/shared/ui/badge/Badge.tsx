import type { HTMLAttributes } from 'react'

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const TONES: Record<BadgeTone, string> = {
  success: 'bg-success-soft text-success-text before:bg-success',
  warning: 'bg-warning-soft text-warning-text before:bg-warning',
  danger: 'bg-danger-soft text-danger-text before:bg-danger',
  info: 'bg-info-soft text-info-text before:bg-info',
  neutral: 'bg-neutral-soft text-neutral-text before:bg-neutral',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  dot?: boolean
}

export function Badge({ tone = 'neutral', dot = true, className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${dot ? 'before:mr-2 before:size-2 before:rounded-full' : ''} ${TONES[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
