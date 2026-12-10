import { useId, useRef, useState } from 'react'
import { OPPORTUNITY_LIMITS as LIMITS } from '@/entities/convocatoria'
import { Alert, Button } from '@/shared/ui'
import { extractPublicationFields, publicationVenue, PUBLICATION_FIELDS, type PublicationFields, SOURCE_TEXT_LIMIT } from '../model/publication-fields'

type Review = { fields: PublicationFields; place?: string; placeUnavailable?: boolean }

async function analyzePublication(file: File | null, text: string): Promise<{ review: Review } | { message: string }> {
  const { recognizePoster, recognizePlace } = await import('../model/publication-models')
  const source = (file ? await recognizePoster(file) : text.trim()).slice(0, SOURCE_TEXT_LIMIT)
  if (!source) return { message: 'No encontramos texto legible. Prueba otro afiche o pega el texto.' }

  const fields = extractPublicationFields(source)
  const venue = publicationVenue(source)
  let placeUnavailable = false
  const place = venue.context ? await recognizePlace(venue.context).catch(() => {
    placeUnavailable = true
    return undefined
  }) : venue.place
  if (Object.keys(fields).length || place) return { review: { fields, place, placeUnavailable } }
  return { message: placeUnavailable
    ? 'No se pudo analizar el lugar ni encontrar otros datos claros. Puedes completar el formulario manualmente.'
    : 'No encontramos datos claros. Puedes completar el formulario manualmente.' }
}

export function PublicationImport({ onApply }: { onApply: (fields: PublicationFields) => number }) {
  const id = useId()
  const fileInput = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [review, setReview] = useState<Review | null>(null)
  const [notice, setNotice] = useState<{ tone: 'info' | 'error' | 'success'; text: string } | null>(null)

  function resetReview() {
    setReview(null)
    setNotice(null)
  }

  async function analyze() {
    resetReview()
    if (file && (!file.size || file.size > LIMITS.imageMaxBytes || !(LIMITS.imageTypes as readonly string[]).includes(file.type))) {
      setNotice({ tone: 'error', text: 'Elige un afiche JPG, PNG o WebP de hasta 5 MB.' })
      return
    }
    setBusy(true)
    try {
      const result = await analyzePublication(file, text)
      if ('review' in result) setReview(result.review)
      else setNotice({ tone: 'info', text: result.message })
    } catch {
      setNotice({ tone: 'error', text: 'No pudimos leer el afiche. Prueba otro archivo, pega el texto o completa el formulario manualmente.' })
    }
    setBusy(false)
  }

  function apply() {
    if (!review) return
    const filled = onApply(review.fields)
    setNotice({ tone: filled ? 'success' : 'info', text: filled
      ? 'Sugerencias aplicadas a los campos vacíos. Revisa el formulario antes de guardar.'
      : 'Ninguna sugerencia pudo aplicarse a un campo vacío sin conflicto.' })
    setReview({ fields: {}, place: review.place })
  }

  const fields = Object.keys(review?.fields ?? {}) as (keyof PublicationFields)[]

  return (
    <details className="rounded-xl border border-line bg-surface p-7">
      <summary className="focus-ring cursor-pointer font-display text-xl font-bold text-ink">Importar desde una publicación</summary>
      <div className="mt-4 grid gap-4">
        <p className="text-sm text-muted">
          Pega el texto de una publicación o elige un afiche. El análisis se hace en tu navegador y no adjunta el archivo.
          La primera vez se descarga un modelo de unos 135 MB para detectar lugares.
        </p>
        <label className="grid gap-1 text-sm font-semibold text-ink" htmlFor={`${id}-text`}>
          Texto de la publicación
          <textarea
            id={`${id}-text`}
            className="focus-ring rounded-sm border border-line px-4 py-3 font-normal disabled:bg-paper"
            rows={4}
            maxLength={SOURCE_TEXT_LIMIT}
            disabled={busy || !!file}
            value={text}
            onChange={(event) => { setText(event.target.value); resetReview() }}
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-ink" htmlFor={`${id}-file`}>
          Afiche (JPG, PNG o WebP, hasta 5 MB)
          <input
            id={`${id}-file`}
            ref={fileInput}
            className="focus-ring max-w-full font-normal"
            type="file"
            accept={LIMITS.imageTypes.join(',')}
            disabled={busy}
            onChange={(event) => { setFile(event.target.files?.[0] ?? null); resetReview() }}
          />
        </label>
        {file && (
          <Button className="justify-self-start" fullWidth={false} size="sm" variant="outline" disabled={busy} onClick={() => {
            if (fileInput.current) fileInput.current.value = ''
            setFile(null)
            resetReview()
          }}>
            Quitar afiche
          </Button>
        )}
        <Button fullWidth={false} className="justify-self-start" loading={busy} loadingText="Analizando…" disabled={!file && !text.trim()} onClick={() => void analyze()}>
          Analizar publicación
        </Button>
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
        {review && (fields.length > 0 || review.place) && (
          <div className="grid gap-3 rounded-lg border border-line bg-paper p-4">
            <h2 className="font-semibold text-ink">Sugerencias para revisar</h2>
            <dl className="grid gap-2 text-sm">
              {fields.map((field) => (
                <div key={field}>
                  <dt className="font-semibold">{PUBLICATION_FIELDS[field]}</dt>
                  <dd className="whitespace-pre-wrap break-words">{review.fields[field]}</dd>
                </div>
              ))}
              {review.place && <div><dt className="font-semibold">Lugar (solo referencia)</dt><dd>{review.place}</dd></div>}
            </dl>
            {review.placeUnavailable && <p className="text-sm text-muted">No pudimos analizar el lugar. Puedes indicarlo manualmente.</p>}
            {fields.length > 0 && <Button fullWidth={false} className="justify-self-start" onClick={apply}>Aplicar a campos vacíos</Button>}
          </div>
        )}
      </div>
    </details>
  )
}
