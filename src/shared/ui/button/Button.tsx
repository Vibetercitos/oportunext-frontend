import type { ButtonHTMLAttributes, ReactNode } from 'react'

import {
  type ButtonSize,
  type ButtonVariant,
  buttonClassName,
} from './button-class-name'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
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
      className={`${buttonClassName({ variant, size, fullWidth })} disabled:cursor-not-allowed disabled:bg-neutral-soft disabled:text-faint ${className}`}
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
