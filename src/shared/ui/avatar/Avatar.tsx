export interface AvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: 'size-9 text-sm',
  md: 'size-11 text-base',
  lg: 'size-16 text-xl',
} as const

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  return (
    <span
      aria-label={name}
      className={`inline-flex items-center justify-center rounded-full bg-brand-soft font-display font-bold text-brand-deep ${SIZES[size]} ${className}`}
    >
      {initials(name)}
    </span>
  )
}
