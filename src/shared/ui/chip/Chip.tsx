import type { ButtonHTMLAttributes } from 'react'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
}

export function Chip({ selected = false, className = '', children, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      className={`focus-ring inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition hover:-translate-y-0.5 ${
        selected
          ? 'border-brand bg-brand text-white'
          : 'border-line bg-surface text-muted hover:bg-paper'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
