import { useState, type FormEvent } from 'react'
import { Button, Chip, TextField } from '@/shared/ui'
import { profileApi } from '../api/profile-api'
import {
  availabilityOptions,
  documentTypes,
  interestOptions,
  skillSuggestions,
  type ProfileSkill,
  type SaveProfilePayload,
  type VolunteerProfile,
} from '../model/profile'

const empty = (value: string | null | undefined) => value ?? ''

export function EditProfileForm({
  profile,
  onSaved,
}: {
  profile: VolunteerProfile
  onSaved: (profile: VolunteerProfile) => void
}) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [selectedSkills, setSelectedSkills] = useState<ProfileSkill[]>(profile.skills)
  const [customSkill, setCustomSkill] = useState('')
  const [selectedInterests, setSelectedInterests] = useState<string[]>(profile.interests)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload: SaveProfilePayload = {
      firstName: String(form.get('firstName') ?? ''),
      lastName: String(form.get('lastName') ?? ''),
      documentType: String(form.get('documentType') ?? '') as SaveProfilePayload['documentType'],
      documentNumber: String(form.get('documentNumber') ?? ''),
      birthDate: String(form.get('birthDate') ?? '') || null,
      department: String(form.get('department') ?? '') || null,
      province: String(form.get('province') ?? '') || null,
      district: String(form.get('district') ?? '') || null,
      skills: selectedSkills,
      interests: selectedInterests,
      experience: String(form.get('experience') ?? '') || null,
      bio: String(form.get('bio') ?? '') || null,
      availability: (String(form.get('availability') ?? '') || null) as SaveProfilePayload['availability'],
    }

    setStatus('saving')
    setError(null)
    try {
      onSaved(await profileApi.save(payload))
      setStatus('saved')
    } catch {
      setStatus('error')
      setError('No pudimos guardar el perfil. Revisa los campos e inténtalo otra vez.')
    }
  }

  function toggleSkill(label: string, source: ProfileSkill['source']) {
    setSelectedSkills((current) =>
      current.some((skill) => skill.label === label)
        ? current.filter((skill) => skill.label !== label)
        : [...current, { label, source }],
    )
  }

  function addCustomSkill() {
    const label = customSkill.trim()
    if (!label) return
    toggleSkill(label, 'free_text')
    setCustomSkill('')
  }

  function toggleInterest(value: string) {
    setSelectedInterests((current) =>
      current.includes(value)
        ? current.filter((interest) => interest !== value)
        : [...current, value],
    )
  }

  return (
    <form className="grid gap-5 rounded-xl border border-line bg-surface p-5" onSubmit={save}>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Nombres" name="firstName" defaultValue={empty(profile.firstName)} required />
        <TextField label="Apellidos" name="lastName" defaultValue={empty(profile.lastName)} required />
        <label className="space-y-1 text-sm font-medium text-muted">
          Tipo de documento
          <select
            name="documentType"
            defaultValue={profile.documentType ?? 'dni'}
            className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
            required
          >
            {documentTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
        <TextField label="Número de documento" name="documentNumber" defaultValue={empty(profile.documentNumber)} required />
        <TextField label="Fecha de nacimiento" name="birthDate" type="date" defaultValue={empty(profile.birthDate)} />
        <label className="space-y-1 text-sm font-medium text-muted">
          Disponibilidad
          <select
            name="availability"
            defaultValue={profile.availability ?? ''}
            className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
          >
            <option value="">Selecciona una opción</option>
            {availabilityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <TextField label="Departamento" name="department" defaultValue={empty(profile.department)} />
        <TextField label="Provincia" name="province" defaultValue={empty(profile.province)} />
        <TextField label="Distrito" name="district" defaultValue={empty(profile.district)} />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Habilidades</p>
        <div className="flex flex-wrap gap-2">
          {skillSuggestions.map((skill) => (
            <Chip
              key={skill}
              selected={selectedSkills.some((item) => item.label === skill)}
              onClick={() => toggleSkill(skill, 'catalog')}
            >
              {skill}
            </Chip>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <TextField
            label="Habilidad libre"
            value={customSkill}
            onChange={(event) => setCustomSkill(event.target.value)}
            className="min-w-0"
          />
          <Button className="mt-6" fullWidth={false} variant="secondary" onClick={addCustomSkill}>
            Agregar
          </Button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Intereses</p>
        <div className="flex flex-wrap gap-2">
          {interestOptions.map((interest) => (
            <Chip
              key={interest.value}
              selected={selectedInterests.includes(interest.value)}
              onClick={() => toggleInterest(interest.value)}
            >
              {interest.label}
            </Chip>
          ))}
        </div>
      </div>

      <label className="space-y-1 text-sm font-medium text-muted">
        Experiencia
        <textarea
          name="experience"
          defaultValue={empty(profile.experience)}
          rows={4}
          className="focus-ring block w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand"
        />
      </label>
      <label className="space-y-1 text-sm font-medium text-muted">
        Bio
        <textarea
          name="bio"
          defaultValue={empty(profile.bio)}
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
