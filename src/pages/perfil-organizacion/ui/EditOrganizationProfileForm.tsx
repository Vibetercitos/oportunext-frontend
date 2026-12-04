import { useState, type FormEvent } from 'react'
import { CATEGORY_META, CATEGORY_OPTIONS, type CategoryValue, categoryOf } from '@/entities/categoria'
import { Avatar, ImageUploadButton, TextField } from '@/shared/ui'
import { organizationProfileApi } from '../api/organization-profile-api'
import { MAX_ORGANIZATION_CAUSES, type OrganizationProfile } from '../model/organization-profile'

const empty = (value: string | null | undefined) => value ?? ''

export const ORGANIZATION_FORM_ID = 'organizacion-form'

export function EditOrganizationProfileForm({
  profile,
  onSaved,
  onStatusChange,
  onUploadLogo,
  logoError,
}: {
  profile: OrganizationProfile
  onSaved: (profile: OrganizationProfile) => void
  onStatusChange?: (status: 'idle' | 'saving' | 'saved' | 'error') => void
  onUploadLogo: (file: File) => void
  logoError?: string | null
}) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [causes, setCauses] = useState<CategoryValue[]>(profile.causes)
  const [socialLinks, setSocialLinks] = useState(profile.socialLinks.length > 0 ? profile.socialLinks : [''])

  function setStatusAndNotify(next: typeof status) {
    setStatus(next)
    onStatusChange?.(next)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    // Built before the try: React Compiler does not support conditional values inside try/catch.
    const changes = {
      description: String(form.get('description') ?? '') || null,
      causes,
      department: String(form.get('department') ?? '') || null,
      province: String(form.get('province') ?? '') || null,
      district: String(form.get('district') ?? '') || null,
      socialLinks: socialLinks.map((link) => link.trim()).filter(Boolean),
    }
    setStatusAndNotify('saving')
    setError(null)
    try {
      const saved = await organizationProfileApi.save(profile.id, changes)
      onSaved(saved)
      setStatusAndNotify('saved')
    } catch {
      setStatusAndNotify('error')
      setError('No pudimos guardar el perfil. Revisa los campos e inténtalo otra vez.')
    }
  }

  function updateLink(index: number, value: string) {
    setSocialLinks((current) => current.map((link, i) => (i === index ? value : link)))
  }

  function removeLink(index: number) {
    setSocialLinks((current) => current.filter((_, i) => i !== index))
  }

  return (
    <form id={ORGANIZATION_FORM_ID} className="grid gap-5" onSubmit={save}>
      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">Identidad</h2>
        <div className="mt-4 flex items-center gap-5">
          <div className="relative inline-block shrink-0">
            {profile.logoUrl ? (
              <img src={profile.logoUrl} alt={profile.name} className="size-16 rounded-full object-cover" />
            ) : (
              <Avatar name={profile.name} size="lg" />
            )}
            <ImageUploadButton label="Cambiar logo" onSelect={onUploadLogo} className="absolute -bottom-1.5 -right-1.5 size-8" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">Nombre de la organización</p>
            <p className="mt-1 text-lg font-semibold">{profile.name}</p>
            {logoError && <p role="alert" className="mt-1 text-sm text-danger-text">{logoError}</p>}
          </div>
        </div>
        <label className="mt-5 block space-y-1 text-sm font-semibold text-ink">
          Descripción
          <textarea
            name="description"
            defaultValue={empty(profile.description)}
            rows={3}
            className="focus-ring block w-full resize-none rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
          />
        </label>
      </section>

      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">En qué trabajan</h2>
        <p className="mt-1 text-sm text-muted">
          Hasta {MAX_ORGANIZATION_CAUSES} causas en las que trabajan — ayudan a que los encuentren.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((option) => {
            const selected = causes.includes(option.value)
            const full = !selected && causes.length >= MAX_ORGANIZATION_CAUSES
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                disabled={full}
                onClick={() =>
                  setCauses((current) =>
                    selected ? current.filter((cause) => cause !== option.value) : [...current, option.value],
                  )
                }
                className={`focus-ring inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  selected
                    ? `border-transparent ${CATEGORY_META[categoryOf(option.value)].classes}`
                    : 'border-dashed border-line text-muted hover:bg-paper'
                }`}
              >
                {selected && <span className="size-2 rounded-full bg-current" />}
                {option.label}
              </button>
            )
          })}
        </div>
        {causes.length >= MAX_ORGANIZATION_CAUSES && (
          <p className="mt-2 text-xs text-muted">Ya elegiste {MAX_ORGANIZATION_CAUSES}. Quita una para elegir otra.</p>
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">Ubicación</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <TextField label="Departamento" name="department" defaultValue={empty(profile.department)} />
          <TextField label="Provincia" name="province" defaultValue={empty(profile.province)} />
          <TextField label="Distrito" name="district" defaultValue={empty(profile.district)} />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">Redes y contacto</h2>
        <div className="mt-4 grid gap-3">
          {socialLinks.map((link, index) => (
            <div key={index} className="flex gap-2">
              <TextField
                label={`Enlace ${index + 1}`}
                value={link}
                onChange={(event) => updateLink(index, event.target.value)}
                placeholder="https://instagram.com/tuorganizacion"
                className="min-w-0"
              />
              <button
                type="button"
                onClick={() => removeLink(index)}
                aria-label={`Quitar enlace ${index + 1}`}
                className="focus-ring shrink-0 rounded-sm border-[1.5px] border-line px-3 text-sm font-semibold text-muted transition hover:bg-paper"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSocialLinks((current) => [...current, ''])}
            className="focus-ring justify-self-start rounded-full border-[1.5px] border-dashed border-line px-4 py-2 text-sm font-semibold text-muted transition hover:bg-paper"
          >
            + Añadir enlace
          </button>
        </div>
      </section>

      {error && <p role="alert" className="text-sm text-danger-text">{error}</p>}
      {status === 'saved' && <p role="status" className="text-sm text-success-text">Perfil guardado</p>}
    </form>
  )
}
