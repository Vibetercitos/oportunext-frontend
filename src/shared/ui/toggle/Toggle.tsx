export interface ToggleProps {
  checked: boolean
  label: string
  onChange: (checked: boolean) => void
}

export function Toggle({ checked, label, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="focus-ring inline-flex items-center gap-3 rounded-full text-sm font-medium text-muted"
    >
      <span
        className={`relative inline-flex h-7 w-12 rounded-full transition ${
          checked ? 'bg-brand' : 'bg-neutral-soft'
        }`}
      >
        <span
          className={`absolute top-1 size-5 rounded-full bg-white shadow-soft transition ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </span>
      {label}
    </button>
  )
}
