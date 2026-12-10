import { startTransition, useActionState, useEffect, useState, type FormEvent } from 'react'
import { CATEGORY_META, type CategoryValue, categoryOf } from '@/entities/categoria'
import { TextField } from '@/shared/ui'
import { profileApi } from '../api/profile-api'
import {
  availabilityOptions,
  documentTypes,
  interestOptions,
  type ProfileSkill,
  type SaveProfilePayload,
  type VolunteerProfile,
} from '../model/profile'
import { CvSkillSuggestions } from './CvSkillSuggestions'
import { ProfileLocationFields } from './ProfileLocationFields'
import { SkillTagInput } from './SkillTagInput'

const empty = (value: string | null | undefined) => value ?? ''

export const PROFILE_FORM_ID = 'perfil-form'

/** Result of the last save; while a save is running, `isPending` is true instead. */
interface SaveState {
  status: 'idle' | 'saved' | 'error'
  error: string | null
}

const SAVE_ERROR = 'No pudimos guardar el perfil. Revisa los campos e inténtalo otra vez.'

export function EditProfileForm({
  profile,
  onSaved,
  onStatusChange,
}: {
  profile: VolunteerProfile
  onSaved: (profile: VolunteerProfile) => void
  onStatusChange?: (status: 'idle' | 'saving' | 'saved' | 'error') => void
}) {
  // React 19 action: the save's result and its pending flag, without manual status state.
  const [saveState, saveProfile, isPending] = useActionState(
    async (_previous: SaveState, payload: SaveProfilePayload): Promise<SaveState> => {
      try {
        onSaved(await profileApi.save(payload))
        return { status: 'saved', error: null }
      } catch {
        return { status: 'error', error: SAVE_ERROR }
      }
    },
    { status: 'idle', error: null },
  )
  const status = isPending ? 'saving' : saveState.status
  const [selectedSkills, setSelectedSkills] = useState<ProfileSkill[]>(profile.skills)
  const [selectedInterests, setSelectedInterests] = useState<CategoryValue[]>(profile.interests)

  useEffect(() => {
    onStatusChange?.(status)
  }, [status, onStatusChange])

  function save(event: FormEvent<HTMLFormElement>) {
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

    startTransition(() => saveProfile(payload))
  }

  function toggleInterest(value: CategoryValue) {
    setSelectedInterests((current) =>
      current.includes(value)
        ? current.filter((interest) => interest !== value)
        : [...current, value],
    )
  }

  return (
    <form id={PROFILE_FORM_ID} className="grid gap-5" onSubmit={save}>
      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">Datos básicos</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextField label="Nombres" name="firstName" defaultValue={empty(profile.firstName)} required />
          <TextField label="Apellidos" name="lastName" defaultValue={empty(profile.lastName)} required />
          <label className="space-y-1 text-sm font-semibold text-ink">
            Tipo de documento
            <select
              name="documentType"
              defaultValue={profile.documentType ?? 'dni'}
              className="focus-ring block min-h-12 w-full rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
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
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">¿Dónde y cuándo puedes ayudar?</h2>
        <p className="mt-1 text-sm text-muted">Esto define qué convocatorias te quedan cerca.</p>
        <div className="mt-5">
          <ProfileLocationFields
            saved={{ department: profile.department, province: profile.province, district: profile.district }}
          />
        </div>
        <label className="mt-4 block space-y-1 text-sm font-semibold text-ink">
          Disponibilidad
          <select
            name="availability"
            defaultValue={profile.availability ?? ''}
            className="focus-ring block min-h-12 w-full max-w-sm rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
          >
            <option value="">Selecciona una opción</option>
            {availabilityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-xl border border-line bg-surface p-7">
        <h2 className="font-display text-xl font-bold">
          Lo que te mueve <span className="font-sans text-sm font-medium text-muted">· opcional, pero mejora tus recomendaciones</span>
        </h2>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-ink">Áreas que te interesan</p>
          <div className="flex flex-wrap gap-2">
            {interestOptions.map((interest) => (
              <button
                key={interest.value}
                type="button"
                onClick={() => toggleInterest(interest.value)}
                className={`focus-ring inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                  selectedInterests.includes(interest.value)
                    ? `border-transparent ${CATEGORY_META[categoryOf(interest.value)].classes}`
                    : 'border-dashed border-line text-muted hover:bg-paper'
                }`}
              >
                {selectedInterests.includes(interest.value) && <span className="size-2 rounded-full bg-current" />}
                {interest.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-ink">Habilidades</p>
          <SkillTagInput skills={selectedSkills} onChange={setSelectedSkills} />
          <CvSkillSuggestions skills={selectedSkills} onAdd={setSelectedSkills} />
        </div>

        <label className="mt-5 block space-y-1 text-sm font-semibold text-ink">
          Tu experiencia, en tus palabras
          <textarea
            name="experience"
            defaultValue={empty(profile.experience)}
            rows={3}
            className="focus-ring block w-full resize-none rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
          />
        </label>
        <label className="mt-4 block space-y-1 text-sm font-semibold text-ink">
          Bio corta
          <textarea
            name="bio"
            defaultValue={empty(profile.bio)}
            rows={2}
            className="focus-ring block w-full resize-none rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
          />
        </label>
      </section>

      {status === 'error' && <p role="alert" className="text-sm text-danger-text">{saveState.error}</p>}
      {status === 'saved' && <p role="status" className="text-sm text-success-text">Perfil guardado</p>}
    </form>
  )
}
