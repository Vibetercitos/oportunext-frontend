import { useRef, type ChangeEvent } from 'react'

/** Small circular camera button, overlaid on an avatar or banner, that opens the file picker. */
export function ImageUploadButton({
  label,
  onSelect,
  className = '',
}: {
  label: string
  onSelect: (file: File) => void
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
        className={`focus-ring flex items-center justify-center rounded-full bg-ink text-white shadow-pop transition hover:brightness-110 ${className}`}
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
