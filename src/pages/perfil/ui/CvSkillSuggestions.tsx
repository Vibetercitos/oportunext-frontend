import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/shared/ui'
import { suggestSkillsFromCv, type CvSuggestionResult } from '../lib/cv-skills/suggest-from-cv'
import type { SkillSuggestion } from '../lib/cv-skills/suggest-skills'
import type { ProfileSkill } from '../model/profile'

type Status = 'idle' | 'reading' | CvSuggestionResult['status']

const MESSAGES: Partial<Record<Status, string>> = {
  not_pdf: 'El CV debe ser un archivo PDF.',
  no_text: 'No pudimos leer texto en tu CV; puede ser una imagen escaneada. Agrega tus habilidades a mano.',
  error: 'No pudimos leer el PDF. Prueba con otro archivo.',
}

/**
 * "Te sugerimos estas habilidades": reads the CV in the browser (it is never
 * uploaded) and suggests catalog skills. Added skills are saved with the form.
 */
export function CvSkillSuggestions({
  skills,
  onAdd,
}: {
  skills: ProfileSkill[]
  onAdd: (skills: ProfileSkill[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [suggestions, setSuggestions] = useState<SkillSuggestion[]>([])

  const selected = new Set(skills.map((skill) => skill.label.toLowerCase()))
  const pending = suggestions.filter((suggestion) => !selected.has(suggestion.label.toLowerCase()))
  const message = MESSAGES[status]

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setStatus('reading')
    setSuggestions([])
    const result = await suggestSkillsFromCv(
      file,
      skills.map((skill) => skill.label),
    )
    setStatus(result.status)
    if (result.status === 'ok') setSuggestions(result.suggestions)
  }

  function add(toAdd: SkillSuggestion[]) {
    onAdd([...skills, ...toAdd.map((suggestion) => ({ label: suggestion.label, source: 'catalog' as const }))])
  }

  return (
    <div className="mt-3 rounded-sm border border-dashed border-line bg-paper p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          ¿Tienes tu CV a mano? Lo leemos en tu navegador para sugerirte habilidades; el archivo no se sube.
        </p>
        <Button
          variant="secondary"
          fullWidth={false}
          loading={status === 'reading'}
          loadingText="Leyendo tu CV…"
          onClick={() => inputRef.current?.click()}
        >
          Sugerir desde mi CV
        </Button>
      </div>
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="application/pdf"
        aria-label="Elegir CV para sugerir habilidades"
        onChange={selectFile}
      />

      {message && (
        <p role="alert" className="mt-3 text-sm text-danger-text">
          {message}
        </p>
      )}

      {status === 'ok' && suggestions.length === 0 && (
        <p role="status" className="mt-3 text-sm text-muted">
          No encontramos habilidades nuevas del catálogo en tu CV.
        </p>
      )}

      {status === 'ok' && suggestions.length > 0 && (
        <section aria-label="Habilidades sugeridas" className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink">Te sugerimos estas habilidades</h3>
            {pending.length > 1 && (
              <button
                type="button"
                onClick={() => add(pending)}
                className="focus-ring text-sm font-semibold text-brand-deep hover:underline"
              >
                Agregar todas
              </button>
            )}
          </div>
          {pending.length === 0 ? (
            <p role="status" className="mt-2 text-sm text-success-text">
              Listo: agregaste todas las sugerencias. Guarda los cambios para conservarlas.
            </p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {pending.map((suggestion) => (
                <li key={suggestion.label}>
                  <button
                    type="button"
                    onClick={() => add([suggestion])}
                    title={`En tu CV: «${suggestion.evidence}»`}
                    className="focus-ring inline-flex flex-col items-start rounded-sm border border-line bg-surface px-3 py-1.5 text-left hover:border-brand"
                  >
                    <span className="text-sm font-semibold text-ink">+ {suggestion.label}</span>
                    <span className="text-xs text-muted">En tu CV: «{suggestion.evidence}»</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
