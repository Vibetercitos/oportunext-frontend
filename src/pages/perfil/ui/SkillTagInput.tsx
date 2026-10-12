import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { skillSuggestions, type ProfileSkill } from '../model/profile'

const MAX_SUGGESTIONS = 6

export function SkillTagInput({
  skills,
  onChange,
}: {
  skills: ProfileSkill[]
  onChange: (skills: ProfileSkill[]) => void
}) {
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const selectedLabels = useMemo(() => new Set(skills.map((s) => s.label.toLowerCase())), [skills])

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return []
    return skillSuggestions
      .filter((skill) => skill.toLowerCase().includes(trimmed) && !selectedLabels.has(skill.toLowerCase()))
      .slice(0, MAX_SUGGESTIONS)
  }, [query, selectedLabels])

  function addSkill(label: string, source: ProfileSkill['source']) {
    const clean = label.trim()
    if (!clean || selectedLabels.has(clean.toLowerCase())) return
    onChange([...skills, { label: clean, source }])
    setQuery('')
    setHighlighted(0)
    setOpen(false)
  }

  function removeSkill(label: string) {
    onChange(skills.filter((skill) => skill.label !== label))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlighted((current) => Math.min(current + 1, suggestions.length - 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((current) => Math.max(current - 1, 0))
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      const picked = suggestions[highlighted]
      if (picked) {
        addSkill(picked, 'catalog')
      } else if (query.trim()) {
        addSkill(query, 'free_text')
      }
      return
    }
    if (event.key === 'Backspace' && !query && skills.length > 0) {
      removeSkill(skills[skills.length - 1]!.label)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-sm border-[1.5px] border-line bg-surface p-2 focus-within:border-brand">
        {skills.map((skill) => (
          <span
            key={skill.label}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft py-1.5 pl-3.5 pr-2 text-sm font-semibold text-brand-deep"
          >
            {skill.label}
            <button
              type="button"
              aria-label={`Quitar ${skill.label}`}
              onClick={() => removeSkill(skill.label)}
              className="focus-ring flex size-5 items-center justify-center rounded-full text-brand-deep/70 hover:bg-brand/20 hover:text-brand-deep"
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setHighlighted(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={handleKeyDown}
          placeholder={skills.length === 0 ? 'Escribe una habilidad y presiona Enter' : 'Agregar otra…'}
          className="min-w-[160px] flex-1 border-none bg-transparent px-1 py-1 text-[15px] text-ink outline-none placeholder:text-faint"
        />
      </div>
      {open && suggestions.length > 0 && (
        <ul id={listboxId} role="listbox" className="relative z-10 mt-1 grid gap-0.5 rounded-sm border border-line bg-surface p-1 shadow-pop">
          {suggestions.map((skill, index) => (
            <li key={skill} role="option" aria-selected={index === highlighted}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => addSkill(skill, 'catalog')}
                className={`block w-full rounded-sm px-3 py-2 text-left text-sm font-medium ${
                  index === highlighted ? 'bg-brand-soft text-brand-deep' : 'text-ink hover:bg-paper'
                }`}
              >
                {skill}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && query.trim() && suggestions.length === 0 && (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => addSkill(query, 'free_text')}
          className="focus-ring mt-1 block rounded-sm border border-dashed border-line px-3 py-2 text-left text-sm font-medium text-muted hover:bg-paper"
        >
          + Agregar "{query.trim()}"
        </button>
      )}
    </div>
  )
}
