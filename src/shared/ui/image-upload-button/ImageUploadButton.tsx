import { useRef, type ChangeEvent } from 'react'

const VARIANTS = {
  /** Dark circular badge, overlaid on an avatar or logo. */
  solid: 'rounded-full bg-ink text-white shadow-pop hover:brightness-110',
  /** Borderless icon, for an empty slot such as a gallery "add" tile. */
  ghost: 'rounded-xl bg-transparent text-muted hover:text-ink',
} as const

/** Small camera button that opens the file picker, overlaid on an image or an empty slot. */
export function ImageUploadButton({
  label,
  onSelect,
  variant = 'solid',
  className = '',
}: {
  label: string
  onSelect: (file: File) => void
  variant?: keyof typeof VARIANTS
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onSelect(file)
  }

  return (
    <>
      <button
        type="button"
        title={label}
        onClick={() => inputRef.current?.click()}
        className={`focus-ring flex items-center justify-center transition ${VARIANTS[variant]} ${className}`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </button>
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label={label}
        onChange={selectFile}
      />
    </>
  )
}
