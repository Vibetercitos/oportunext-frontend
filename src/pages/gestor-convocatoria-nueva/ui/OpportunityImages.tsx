import { type ChangeEvent, type ReactNode, useRef, useState } from 'react'
import { type ImageKind, type Opportunity, OPPORTUNITY_LIMITS } from '@/entities/convocatoria'
import { describeError } from '@/shared/api'
import { Alert } from '@/shared/ui'
import { imageApi } from '../api/image-api'

export interface OpportunityImagesProps {
  opportunity: Opportunity | null
  /** Creates the draft when the first image arrives before any save. */
  ensureDraft: () => Promise<Opportunity | null>
  onChange: (opportunity: Opportunity) => void
  /** Category gradient shown while there is no main image. */
  gradientClass: string
}

const NOT_ALLOWED = 'Usa una imagen JPG, PNG o WebP de hasta 5 MB.'

function isAllowed(file: File): boolean {
  return (
    (OPPORTUNITY_LIMITS.imageTypes as readonly string[]).includes(file.type) &&
    file.size <= OPPORTUNITY_LIMITS.imageMaxBytes
  )
}

function FilePicker({
  label,
  onSelect,
  className,
  children,
}: {
  label: string
  onSelect: (file: File) => void
  className: string
  children: ReactNode
}) {
  const input = useRef<HTMLInputElement>(null)
  function select(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onSelect(file)
  }
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} className={className}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        onChange={select}
      />
    </>
  )
}

/** Main image and up to 6 gallery images, uploaded straight to Cloudinary. */
export function OpportunityImages({ opportunity, ensureDraft, onChange, gradientClass }: OpportunityImagesProps) {
  const [uploading, setUploading] = useState<ImageKind | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cover = opportunity?.coverImage ?? null
  const gallery = opportunity?.gallery ?? []
  const galleryFull = gallery.length >= OPPORTUNITY_LIMITS.galleryMaxCount

  async function upload(kind: ImageKind, file: File) {
    setError(null)
    if (!isAllowed(file)) return setError(NOT_ALLOWED)
    setUploading(kind)
    try {
      const draft = await ensureDraft()
      if (draft) onChange(await imageApi.upload(draft.id, kind, file))
    } catch (cause) {
      setError(cause instanceof Error && cause.message === 'UPLOAD_FAILED' ? NOT_ALLOWED : describeError(cause))
    } finally {
      setUploading(null)
    }
  }

  async function remove(imageId: string) {
    if (!opportunity) return
    setError(null)
    try {
      onChange(await imageApi.remove(opportunity.id, imageId))
    } catch (cause) {
      setError(describeError(cause))
    }
  }

  return (
    <div className="grid gap-3">
      <div className={`relative flex min-h-48 items-end overflow-hidden rounded-xl p-3 ${gradientClass}`}>
        {cover && <img src={cover.url} alt="Imagen principal" className="absolute inset-0 size-full object-cover" />}
        <span className="relative rounded-full bg-surface/90 px-3 py-1 text-xs font-bold">Imagen principal</span>
        <div className="absolute right-3 top-3 flex gap-2">
          <FilePicker
            label={cover ? 'Cambiar imagen principal' : 'Elegir imagen principal'}
            onSelect={(file) => void upload('cover', file)}
            className="focus-ring rounded-full bg-surface/90 px-3 py-1 text-xs font-bold hover:bg-surface"
          >
            {uploading === 'cover' ? 'Subiendo…' : cover ? 'Cambiar' : 'Elegir'}
          </FilePicker>
          {cover && (
            <button
              type="button"
              onClick={() => void remove(cover.id)}
              className="focus-ring rounded-full bg-surface/90 px-3 py-1 text-xs font-bold hover:bg-surface"
            >
              Quitar
            </button>
          )}
        </div>
      </div>

      {gallery.length > 0 && (
        <ul aria-label="Galería" className="grid grid-cols-3 gap-3">
          {gallery.map((image, index) => (
            <li key={image.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-paper">
              <img src={image.url} alt={`Imagen ${index + 1} de la galería`} className="size-full object-cover" />
              <button
                type="button"
                aria-label={`Quitar imagen ${index + 1} de la galería`}
                onClick={() => void remove(image.id)}
                className="focus-ring absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-surface/90 text-sm font-bold hover:bg-surface"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {galleryFull ? (
        <p className="text-center text-sm text-muted">La galería ya tiene las 6 imágenes permitidas.</p>
      ) : (
        <FilePicker
          label="Añadir imagen a la galería"
          onSelect={(file) => void upload('gallery', file)}
          className="focus-ring w-full rounded-xl border-[1.5px] border-dashed border-line py-3 text-sm font-semibold text-muted hover:bg-paper"
        >
          {uploading === 'gallery' ? 'Subiendo…' : '+ Añadir a la galería'}
        </FilePicker>
      )}
      <p className="text-xs text-faint">JPG, PNG o WebP de hasta 5 MB. Opcionales para publicar.</p>

      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
