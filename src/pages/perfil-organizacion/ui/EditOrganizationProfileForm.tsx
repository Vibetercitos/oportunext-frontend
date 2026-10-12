import { useState, type FormEvent } from 'react'
import { describeError } from '@/shared/api'
import { Button, TextField } from '@/shared/ui'
import { organizationProfileApi } from '../api/organization-profile-api'
import { categoryOptions, type OrganizationProfile } from '../model/organization-profile'

const empty = (value: string | null | undefined) => value ?? ''

export function EditOrganizationProfileForm({
  profile,
  onSaved,
}: {
  profile: OrganizationProfile
  onSaved: (profile: OrganizationProfile) => void
}) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [socialLinks, setSocialLinks] = useState(profile.socialLinks.join('\n'))

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    setStatus('saving')
    setError(null)
    try {
      const saved = await organizationProfileApi.save(profile.id, {
        description: String(form.get('description') ?? '') || null,
        category: String(form.get('category') ?? '') || null,
        department: String(form.get('department') ?? '') || null,
        province: String(form.get('province') ?? '') || null,
        district: String(form.get('district') ?? '') || null,
        socialLinks: socialLinks
          .split('\n')
          .map((link) => link.trim())
          .filter(Boolean),
      })
      onSaved(saved)
      setStatus('saved')
    } catch (caught) {
      setStatus('error')
      setError(describeError(caught))
    }
  }

  return (
    <form className="grid gap-5 rounded-xl border border-line bg-surface p-5" onSubmit={save}>
      <label className="space-y-1 text-sm font-medium text-muted">
        Descripción
        <textarea
          name="description"
          defaultValue={empty(profile.description)}
          rows={4}
          className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
        />
      </label>

      <label className="space-y-1 text-sm font-medium text-muted">
        Rubro
        <select
          name="category"
          defaultValue={profile.category ?? ''}
          className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
        >
          <option value="">Selecciona una opción</option>
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 md:grid-cols-3">
        <TextField label="Departamento" name="department" defaultValue={empty(profile.department)} />
        <TextField label="Provincia" name="province" defaultValue={empty(profile.province)} />
        <TextField label="Distrito" name="district" defaultValue={empty(profile.district)} />
      </div>

      <label className="space-y-1 text-sm font-medium text-muted">
        Redes sociales (una por línea)
        <textarea
          value={socialLinks}
          onChange={(event) => setSocialLinks(event.target.value)}
          rows={3}
          className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
        />
      </label>

      {error && <p role="alert" className="text-sm text-danger-text">{error}</p>}
      {status === 'saved' && <p role="status" className="text-sm text-success-text">Perfil guardado</p>}
      <Button type="submit" loading={status === 'saving'} loadingText="Guardando…" fullWidth={false}>
        Guardar cambios
      </Button>
    </form>
  )
}
