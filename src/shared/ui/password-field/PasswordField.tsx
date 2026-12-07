import { type InputHTMLAttributes, type Ref, useId, useState } from 'react'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/shared/lib/validation'

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  showRequirements?: boolean
  ref?: Ref<HTMLInputElement>
}

export function PasswordField({
  label,
  error,
  showRequirements = false,
  id,
  className = '',
  ...props
}: PasswordFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = error ? `${inputId}-error` : undefined
  const [visible, setVisible] = useState(false)

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {showRequirements && (
          <details className="group relative">
            <summary
              aria-label="Requisitos de contraseña"
              className="flex size-5 cursor-pointer list-none items-center justify-center rounded-full border border-brand text-xs font-bold text-brand-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-soft [&::-webkit-details-marker]:hidden"
            >
              ?
            </summary>
            <div
              role="tooltip"
              className="absolute bottom-full left-0 z-20 mb-2 hidden w-64 rounded-sm border border-line bg-surface p-3 text-xs leading-relaxed text-ink shadow-pop group-hover:block group-focus-within:block group-open:block"
            >
              Usa entre {PASSWORD_MIN_LENGTH} y {PASSWORD_MAX_LENGTH} caracteres. Combina al menos una letra mayúscula, una minúscula, un número y un símbolo (por ejemplo, !, @ o #).
            </div>
          </details>
        )}
      </div>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`block min-h-12 w-full rounded-sm border-[1.5px] bg-surface px-4 py-3 pr-12 text-[15px] text-ink outline-none transition placeholder:text-faint focus-visible:ring-4 ${
            error
              ? 'border-danger focus-visible:ring-danger-soft'
              : 'border-line focus:border-brand focus-visible:ring-brand-soft'
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-sm text-muted hover:text-brand-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-soft"
        >
          {visible ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
              <path d="M3 3l18 18M10.6 5.2A10.8 10.8 0 0 1 12 5c5 0 9 4 10 7a12.8 12.8 0 0 1-3.1 4.2M6.3 6.3C4.2 7.7 2.7 9.8 2 12c1 3 5 7 10 7 1.5 0 2.9-.4 4.1-1" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} className="text-xs text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}
