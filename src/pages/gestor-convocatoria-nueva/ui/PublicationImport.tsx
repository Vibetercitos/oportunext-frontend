import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react'
import { OPPORTUNITY_LIMITS as LIMITS } from '@/entities/convocatoria'
import { Alert, Button } from '@/shared/ui'
import { extractPublicationFields, publicationVenue, PUBLICATION_FIELDS, type PublicationFields, SOURCE_TEXT_LIMIT } from '../model/publication-fields'

type Review = { fields: PublicationFields; place?: string; placeUnavailable?: boolean }

async function readPoster(file: File) {
  const { recognizePoster } = await import('../model/publication-models')
  return (await recognizePoster(file)).slice(0, SOURCE_TEXT_LIMIT)
}

async function analyzePublication(text: string): Promise<{ review: Review } | { message: string }> {
  const source = text.trim()
  if (!source) return { message: 'No encontramos texto legible en el afiche.' }

  const fields = extractPublicationFields(source)
  const venue = publicationVenue(source)
  let placeUnavailable = false
  const place = venue.context ? await import('../model/publication-models').then(({ recognizePlace }) => recognizePlace(venue.context)).catch(() => {
    placeUnavailable = true
    return undefined
  }) : venue.place
  if (Object.keys(fields).length || place) return { review: { fields, place, placeUnavailable } }
  return { message: placeUnavailable
    ? 'No se pudo analizar el lugar ni encontrar otros datos claros. Puedes completar el formulario manualmente.'
    : 'No encontramos datos claros. Revisa el texto o completa el formulario manualmente.' }
}

export function PublicationImport({ onApply }: { onApply: (fields: PublicationFields) => number }) {
  const id = useId()
  const fileInput = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [posterText, setPosterText] = useState<string | null>(null)
  const [poster, setPoster] = useState<{ file: File; url: string } | null>(null)
  const [previewFailed, setPreviewFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [review, setReview] = useState<Review | null>(null)
  const [notice, setNotice] = useState<{ tone: 'info' | 'error' | 'success'; text: string } | null>(null)

  const previewUrl = poster?.url
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function resetReview() {
    setReview(null)
    setNotice(null)
  }

  function selectPoster(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!file.size || file.size > LIMITS.imageMaxBytes || !(LIMITS.imageTypes as readonly string[]).includes(file.type)) {
      setNotice({ tone: 'error', text: 'Elige un afiche JPG, PNG o WebP de hasta 5 MB.' })
      return
    }
    setPreviewFailed(false)
    setPosterText(null)
    setPoster({ file, url: URL.createObjectURL(file) })
    resetReview()
  }

  async function analyze() {
    resetReview()
    const fileToRead = posterText === null ? poster?.file : undefined
    let source = posterText ?? text
    let detected: string | null = null
    setBusy(true)
    try {
      if (fileToRead) {
        source = await readPoster(fileToRead)
        detected = source
      }
      const result = await analyzePublication(source)
      if ('review' in result) setReview(result.review)
      else setNotice({ tone: 'info', text: result.message })
    } catch {
      setNotice({ tone: 'error', text: 'No pudimos leer el afiche. Prueba otro archivo, pega el texto o completa el formulario manualmente.' })
    }
    if (detected !== null) setPosterText(detected)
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
  const hasPosterText = posterText !== null

  return (
    <details className="min-w-0 rounded-xl border border-line bg-surface p-4 sm:p-7">
      <summary className="focus-ring cursor-pointer font-display text-xl font-bold text-ink">Importar desde una publicación</summary>
      <div className="mt-4 grid gap-4">
        <p className="text-sm text-muted">
          Pega el texto de una publicación o elige un afiche. El análisis se hace en tu navegador y no adjunta el archivo.
          La primera vez se descarga un modelo de unos 135 MB para detectar lugares.
        </p>
        <div className="grid gap-3">
          {poster && (
            <figure className="flex min-w-0 flex-wrap items-center gap-3">
              {!previewFailed && (
                <img
                  key={poster.url}
                  src={poster.url}
                  alt="Vista previa del afiche"
                  onError={() => setPreviewFailed(true)}
                  className="h-28 w-24 max-w-full rounded-sm bg-paper object-contain sm:h-32 sm:w-28"
                />
              )}
              <figcaption className="min-w-0 flex-1 text-sm text-ink [overflow-wrap:anywhere]">
                <span className="block font-semibold">Afiche seleccionado</span>
                <span className="block">{poster.file.name}</span>
                {previewFailed && <span className="block text-muted">Vista previa no disponible.</span>}
              </figcaption>
            </figure>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              id={`${id}-pick`}
              variant="outline"
              fullWidth={false}
              aria-describedby={`${id}-formats`}
              disabled={busy}
              iconLeft={<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" /></svg>}
              onClick={() => fileInput.current?.click()}
            >
              {poster ? 'Cambiar afiche' : 'Subir afiche'}
            </Button>
            {poster && (
              <Button fullWidth={false} variant="ghost" disabled={busy} onClick={() => {
                setPoster(null)
                setPosterText(null)
                resetReview()
                document.getElementById(`${id}-pick`)?.focus()
              }}>
                Quitar afiche
              </Button>
            )}
          </div>
          <input
            ref={fileInput}
            hidden
            type="file"
            aria-label="Afiche (JPG, PNG o WebP, hasta 5 MB)"
            accept={LIMITS.imageTypes.join(',')}
            disabled={busy}
            onChange={selectPoster}
          />
          <p id={`${id}-formats`} className="text-sm text-muted">JPG, PNG o WebP · Hasta 5 MB</p>
        </div>
        {!poster && (
          <div className="grid gap-1 border-t border-line pt-4">
            <label className="text-sm font-semibold text-ink" htmlFor={`${id}-text`}>Texto de la publicación</label>
            <textarea
              id={`${id}-text`}
              className="focus-ring w-full rounded-sm border border-line px-4 py-3 text-sm text-ink disabled:bg-paper"
              placeholder="O pega aquí el texto de la publicación"
              rows={4}
              maxLength={SOURCE_TEXT_LIMIT}
              disabled={busy}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                resetReview()
              }}
            />
          </div>
        )}
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
        {!hasPosterText && (
          <Button fullWidth={false} className="w-full sm:w-auto sm:justify-self-start" loading={busy} loadingText="Analizando…" disabled={!poster && !text.trim()} onClick={() => void analyze()}>
            Analizar publicación
          </Button>
        )}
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
        {hasPosterText && (
          <details key={poster?.url} className="min-w-0 border-t border-line pt-2">
            <summary className="focus-ring w-fit cursor-pointer rounded-sm py-2 text-sm font-semibold text-brand-deep hover:underline">
              Corregir texto detectado
            </summary>
            <div className="mt-2 grid gap-2">
              <label htmlFor={`${id}-detected`} className="text-sm font-semibold text-ink">Texto detectado en el afiche</label>
              <p id={`${id}-text-hint`} className="text-sm text-muted">La lectura automática puede contener errores. Corrige o añade lo que falte y vuelve a analizar.</p>
              <textarea
                id={`${id}-detected`}
                aria-describedby={`${id}-text-hint`}
                className="focus-ring min-h-48 w-full resize-y rounded-sm border border-line px-4 py-3 text-sm leading-relaxed text-ink disabled:bg-paper sm:min-h-56"
                placeholder="Escribe los datos que ves en el afiche"
                maxLength={SOURCE_TEXT_LIMIT}
                disabled={busy}
                value={posterText}
                onChange={(event) => {
                  setPosterText(event.target.value)
                  resetReview()
                }}
              />
              <Button variant="outline" fullWidth={false} className="w-full sm:w-auto sm:justify-self-start" loading={busy} loadingText="Analizando…" disabled={!posterText.trim()} onClick={() => void analyze()}>
                Volver a analizar texto
              </Button>
            </div>
          </details>
        )}
        {hasPosterText && notice?.tone === 'info' && !review && (
          <Button variant="ghost" fullWidth={false} className="justify-self-start" onClick={(event) => {
            const title = event.currentTarget.form?.elements.namedItem('title')
            if (title instanceof HTMLElement) title.focus()
          }}>
            Completar formulario manualmente
          </Button>
        )}
      </div>
    </details>
  )
}
