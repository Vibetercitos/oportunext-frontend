/** Variants and sizes of the button, shared by <Button> and links that look like buttons. */
export type ButtonVariant = 'primary' | 'dark' | 'accent' | 'outline' | 'ghost' | 'danger' | 'secondary'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-deep',
  dark: 'bg-ink text-white hover:bg-admin-panel-2',
  accent: 'bg-cat-animales text-ink hover:brightness-105',
  outline: 'border border-brand bg-transparent text-brand-deep hover:bg-brand-soft',
  ghost: 'bg-transparent text-muted hover:bg-paper',
  danger: 'border border-danger bg-white text-danger-text hover:bg-danger-soft',
  secondary: 'border border-line bg-white text-ink hover:bg-paper',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-10 rounded-sm px-4 py-2 text-sm',
  md: 'min-h-11 rounded-md px-5 py-3 text-[15px]',
  lg: 'min-h-12 rounded-md px-7 py-4 text-base',
}

/** Button look for elements that are not buttons, such as links. */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = true,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean } = {}): string {
  return `focus-ring inline-flex items-center justify-center gap-2 font-semibold no-underline transition active:translate-y-px ${fullWidth ? 'w-full' : ''} ${SIZES[size]} ${VARIANTS[variant]}`
}

