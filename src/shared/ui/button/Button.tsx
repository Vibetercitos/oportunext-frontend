import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'dark' | 'accent' | 'outline' | 'ghost' | 'danger' | 'secondary'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-deep',
  dark: 'bg-ink text-white hover:bg-admin-panel-2',
  accent: 'bg-cat-animales text-ink hover:brightness-105',
  outline: 'border border-brand bg-transparent text-brand-deep hover:bg-brand-soft',
  ghost: 'bg-transparent text-muted hover:bg-paper',
  danger: 'border border-danger bg-white text-danger-text hover:bg-danger-soft',
  secondary: 'border border-line bg-white text-ink hover:bg-paper',
}

const SIZES: Record<Size, string> = {
  sm: 'min-h-10 rounded-sm px-4 py-2 text-sm',
  md: 'min-h-11 rounded-md px-5 py-3 text-[15px]',
  lg: 'min-h-12 rounded-md px-7 py-4 text-base',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  /** Disables the button and shows the loading text while a request runs. */
  loading?: boolean
  loadingText?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  iconLeft,
  iconRight,
  loading = false,
  loadingText = 'Enviando…',
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`focus-ring inline-flex items-center justify-center gap-2 font-medium transition active:translate-y-px disabled:cursor-not-allowed disabled:bg-neutral-soft disabled:text-faint ${fullWidth ? 'w-full' : ''} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        loadingText
      ) : (
        <>
          {iconLeft}
          {children}
          {iconRight}
        </>
      )}
    </button>
  )
}
