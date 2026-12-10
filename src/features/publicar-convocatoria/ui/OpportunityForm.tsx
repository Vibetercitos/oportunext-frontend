import { zodResolver } from '@hookform/resolvers/zod'
import { type ReactElement, type ReactNode, type TextareaHTMLAttributes, useId, useState } from 'react'
import { Controller, type Path, useForm, useWatch } from 'react-hook-form'
import { CATEGORY_META, CATEGORY_VALUES, type CategoryValue, categoryOf } from '@/entities/categoria'
import {
  type Modality,
  type Opportunity,
  type OpportunityLocationInput,
  TIME_SLOT_LABEL,
  TIME_SLOTS,
} from '@/entities/convocatoria'
import { describeError, isApiError } from '@/shared/api'
import { Alert, Button, SectionHeader, SegmentedControl, TextField } from '@/shared/ui'
import { opportunityApi } from '../api/opportunity-api'
import {
  FORM_FIELDS,
  formValuesOf,
  inputOf,
  messageOf,
  type OpportunityFormValues,
  opportunityFormSchema,
} from '../model/opportunity-form'
import { OpportunityPreview } from './OpportunityPreview'

/** Outside the component: React Compiler does not support conditional values inside try/catch. */
function savedMessage(status: string) {
  return status === 'draft' ? 'Borrador guardado.' : 'Cambios guardados.'
}

const SUGGESTED_SKILLS = ['Trabajo con niños', 'Lectura en voz alta', 'Paciencia', 'Comunicación', 'Enseñanza']

export interface ImagesSlot {
  opportunity: Opportunity | null
  /** Saves a draft first when the opportunity does not exist yet. */
  ensureDraft: () => Promise<Opportunity | null>
  onChange: (opportunity: Opportunity) => void
  gradientClass: string
}

export interface LocationSlot {
  value: OpportunityLocationInput | null
  onChange: (value: OpportunityLocationInput | null) => void
  /** "District · Province" of the chosen district, for the preview. */
  onPlaceChange: (place: string | null) => void
  errors: { districtCode?: string; address?: string; coordinates?: string }
  markerClassName: string
}

export interface OpportunityFormProps {
  opportunity: Opportunity | null
  organizationName: string
  /** After every save; `published` once it is visible to volunteers. */
  onSaved: (opportunity: Opportunity, action: 'draft' | 'published') => void
  renderImages: (slot: ImagesSlot) => ReactNode
  renderLocation: (slot: LocationSlot) => ReactElement
  renderImport?: (apply: (fields: ImportedFields) => number) => ReactNode
}

type ImportedFields = Partial<Pick<OpportunityFormValues, 'startDate' | 'endDate' | 'slots' | 'schedule' | 'requirements'>>

function TextArea({
  label,
  error,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`focus-ring block w-full resize-none rounded-sm border-[1.5px] bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand ${
          error ? 'border-danger' : 'border-line'
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}

function GroupError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-2 text-xs text-danger-text">
      {message}
    </p>
  ) : null
}

/**
 * "Crea tu convocatoria": sections of the mock, live preview, "Guardar
 * borrador" and "Publicar convocatoria". Images and location are slots the
 * page fills with their own features.
 */
export function OpportunityForm({
  opportunity,
  organizationName,
  onSaved,
  renderImages,
  renderLocation,
  renderImport,
}: OpportunityFormProps) {
  const [saved, setSaved] = useState(opportunity)
  const [place, setPlace] = useState<string | null>(
    opportunity?.location?.district
      ? `${opportunity.location.district} · ${opportunity.location.province}`
      : null,
  )
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState<'draft' | 'publish' | null>(null)
  const [otherSkill, setOtherSkill] = useState<string | null>(null)
  const ids = { category: useId(), skills: useId(), timeSlots: useId() }

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    trigger,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<OpportunityFormValues>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: formValuesOf(opportunity),
  })

  const values = useWatch({ control }) as OpportunityFormValues
  const categoryMeta = values.category ? CATEGORY_META[categoryOf(values.category as CategoryValue)] : null
  const locationErrors = (errors.location ?? {}) as Record<string, { message?: string } | undefined>

  function showError(error: unknown) {
    if (isApiError(error, 'VALIDATION_ERROR')) {
      let applied = false
      for (const { field, message } of error.fields) {
        if ((FORM_FIELDS as readonly string[]).includes(field)) {
          setError(field as Path<OpportunityFormValues>, { message: messageOf(field, message) })
          applied = true
        }
      }
      setNotice({ tone: 'error', text: applied ? 'Revisa los datos marcados.' : 'Revisa los datos de la convocatoria.' })
    } else if (isApiError(error, 'OPPORTUNITY_NOT_EDITABLE')) {
      setNotice({ tone: 'error', text: 'Esta convocatoria ya no se puede modificar: está cerrada o fue dada de baja.' })
    } else {
      setNotice({ tone: 'error', text: describeError(error) })
    }
  }

  async function save(formValues: OpportunityFormValues): Promise<Opportunity> {
    const input = inputOf(formValues)
    const result = saved ? await opportunityApi.update(saved.id, input) : await opportunityApi.create(input)
    if (!saved) onSaved(result, 'draft')
    setSaved(result)
    return result
  }

  const saveDraft = handleSubmit(async (formValues) => {
    setBusy('draft')
    setNotice(null)
    try {
      const result = await save(formValues)
      onSaved(result, 'draft')
      setNotice({ tone: 'success', text: savedMessage(result.status) })
    } catch (error) {
      showError(error)
    }
    setBusy(null)
  })

  const publish = handleSubmit(async (formValues) => {
    setBusy('publish')
    setNotice(null)
    try {
      const draft = await save(formValues)
      const published = await opportunityApi.publish(draft.id)
      setSaved(published)
      onSaved(published, 'published')
    } catch (error) {
      showError(error)
    }
    setBusy(null)
  })

  async function ensureDraft(): Promise<Opportunity | null> {
    if (saved) return saved
    if (!(await trigger('title'))) return null
    try {
      return await save(getValues())
    } catch (error) {
      showError(error)
      return null
    }
  }

  function applyImport(fields: ImportedFields) {
    const current = getValues()
    const start = current.startDate || fields.startDate
    const end = current.endDate || fields.endDate
    let filled = 0
    for (const field of ['startDate', 'endDate', 'slots', 'schedule', 'requirements'] as const) {
      const value = fields[field]
      if (!value || current[field].trim()) continue
      if ((field === 'startDate' || field === 'endDate') && start && end && start > end) continue
      setValue(field, value, { shouldDirty: true, shouldValidate: true })
      filled++
    }
    return filled
  }

  return (
    <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form className="grid min-w-0 grid-cols-1 gap-5" noValidate onSubmit={publish}>
        {renderImport?.(applyImport)}
        <section className="rounded-xl border border-line bg-surface p-7">
          <SectionHeader
            number={1}
            numberClass="bg-cat-alimentacion"
            title="Imágenes"
            hint="la imagen principal es lo primero que ve el postulante"
          />
          {renderImages({
            opportunity: saved,
            ensureDraft,
            onChange: setSaved,
            gradientClass: categoryMeta?.gradient ?? 'bg-neutral-soft',
          })}
        </section>

        <section className="rounded-xl border border-line bg-surface p-7">
          <SectionHeader number={2} numberClass="bg-cat-educacion" title="Lo esencial" />
          <div className="grid gap-4">
            <TextField data-onboarding-target="tour-opportunity-title" label="Título *" error={errors.title?.message} {...register('title')} />
            <TextArea label="Descripción *" rows={3} error={errors.description?.message} {...register('description')} />
            <div>
              <p id={ids.category} className="mb-2 text-sm font-semibold text-ink">
                Categoría *
              </p>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <div role="group" aria-labelledby={ids.category} className="flex flex-wrap gap-2">
                    {CATEGORY_VALUES.map((value) => {
                      const meta = CATEGORY_META[categoryOf(value)]
                      const selected = field.value === value
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => field.onChange(value)}
                          className={`focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                            selected ? `${meta.classes} border-current` : 'border-line bg-surface text-ink hover:bg-neutral-soft'
                          }`}
                        >
                          <span aria-hidden="true" className={`size-2.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </button>
                      )
                    })}
                  </div>
                )}
              />
              <GroupError id={`${ids.category}-error`} message={errors.category?.message} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-7">
          <SectionHeader
            number={3}
            numberClass="bg-cat-cultura"
            title="A quién buscas"
            hint="habilidades que esperas del postulante"
          />
          <p id={ids.skills} className="mb-2 text-sm font-semibold text-ink">
            Habilidades deseadas *
          </p>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => {
              const toggle = (skill: string) =>
                field.onChange(
                  field.value.includes(skill) ? field.value.filter((s) => s !== skill) : [...field.value, skill],
                )
              const options = [...SUGGESTED_SKILLS, ...field.value.filter((s) => !SUGGESTED_SKILLS.includes(s))]
              const addOther = () => {
                const skill = otherSkill?.trim()
                if (skill && !field.value.includes(skill)) field.onChange([...field.value, skill])
                setOtherSkill(null)
              }
              return (
                <div role="group" aria-labelledby={ids.skills} className="flex flex-wrap items-center gap-2">
                  {options.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      aria-pressed={field.value.includes(skill)}
                      onClick={() => toggle(skill)}
                      className={`focus-ring inline-flex min-h-9 items-center rounded-full border px-4 text-sm font-semibold transition ${
                        field.value.includes(skill)
                          ? 'border-cat-educacion bg-cat-educacion-soft text-cat-educacion-text'
                          : 'border-line text-muted hover:bg-paper'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                  {otherSkill === null ? (
                    <button
                      type="button"
                      onClick={() => setOtherSkill('')}
                      className="focus-ring inline-flex min-h-9 items-center rounded-full border-[1.5px] border-dashed border-line px-4 text-sm font-semibold text-muted hover:bg-paper"
                    >
                      + Otra
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <input
                        aria-label="Otra habilidad"
                        autoFocus
                        maxLength={40}
                        value={otherSkill}
                        onChange={(event) => setOtherSkill(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            addOther()
                          }
                        }}
                        className="focus-ring min-h-9 rounded-full border-[1.5px] border-line px-4 text-sm outline-none focus:border-brand"
                      />
                      <button type="button" onClick={addOther} className="text-sm font-semibold text-brand-deep">
                        Agregar
                      </button>
                    </span>
                  )}
                </div>
              )
            }}
          />
          <GroupError id={`${ids.skills}-error`} message={errors.skills?.message} />
          <div className="mt-5">
            <TextArea label="Requisitos *" rows={2} error={errors.requirements?.message} {...register('requirements')} />
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-7">
          <SectionHeader number={4} numberClass="bg-cat-ambiente" title="Detalles y modalidad" />
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Horario *" placeholder="Sábados, 9:00 a 12:00" error={errors.schedule?.message} {...register('schedule')} />
            <TextField label="Cupos *" type="number" min={1} max={1000} error={errors.slots?.message} {...register('slots')} />
            <TextField label="Inicio *" type="date" error={errors.startDate?.message} {...register('startDate')} />
            <TextField label="Cierre *" type="date" error={errors.endDate?.message} {...register('endDate')} />
          </div>
          <p id={ids.timeSlots} className="mb-2 mt-4 text-sm font-semibold text-ink">
            ¿Cuándo? * — para que te encuentren al filtrar por horario
          </p>
          <Controller
            control={control}
            name="timeSlots"
            render={({ field }) => (
              <div role="group" aria-labelledby={ids.timeSlots} className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => {
                  const selected = field.value.includes(slot)
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        field.onChange(selected ? field.value.filter((s) => s !== slot) : [...field.value, slot])
                      }
                      className={`focus-ring inline-flex min-h-9 items-center rounded-full border px-4 text-sm font-semibold transition ${
                        selected
                          ? 'border-cat-ambiente bg-cat-ambiente-soft text-cat-ambiente-text'
                          : 'border-line text-muted hover:bg-paper'
                      }`}
                    >
                      {TIME_SLOT_LABEL[slot]}
                    </button>
                  )
                })}
              </div>
            )}
          />
          <GroupError id={`${ids.timeSlots}-error`} message={errors.timeSlots?.message} />
          <p className="mb-2 mt-4 text-sm font-semibold text-ink">¿Cómo se participa? *</p>
          <Controller
            control={control}
            name="modality"
            render={({ field }) => (
              <SegmentedControl<Modality>
                label="Modalidad"
                options={[
                  { label: 'Presencial', value: 'in_person' },
                  { label: 'Virtual', value: 'remote' },
                  { label: 'Híbrida', value: 'hybrid' },
                ]}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <p className="mt-2 text-sm text-muted">
            Presencial o híbrida pedirán ubicación; virtual aparece cuando el postulante filtra por modalidad «Virtual».
          </p>
        </section>

        {values.modality !== 'remote' && (
          <section className="rounded-xl border border-line bg-surface p-7">
            <SectionHeader
              number={5}
              numberClass="bg-cat-salud"
              title="Ubicación"
              hint="pulsa Ubicar y ajusta el marcador si hace falta"
            />
            <Controller
              control={control}
              name="location"
              render={({ field }) =>
                renderLocation({
                  value: field.value,
                  onChange: (value) => {
                    clearErrors('location')
                    field.onChange(value)
                  },
                  onPlaceChange: setPlace,
                  errors: {
                    districtCode: locationErrors.districtCode?.message,
                    address: locationErrors.address?.message,
                    coordinates: locationErrors.coordinates?.message,
                  },
                  markerClassName: categoryMeta?.dot ?? 'bg-brand',
                })
              }
            />
          </section>
        )}
      </form>

      <aside className="h-fit space-y-4 lg:sticky lg:top-6">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
          <span aria-hidden="true">👁</span> Así la verán los postulantes
        </p>
        <OpportunityPreview
          title={values.title}
          category={values.category as CategoryValue | null}
          skills={values.skills}
          modality={values.modality}
          timeSlots={values.timeSlots}
          slots={values.slots}
          organizationName={organizationName}
          place={place}
          coverImage={saved?.coverImage ?? null}
          galleryCount={saved?.gallery.length ?? 0}
        />

        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

        <div className="rounded-xl bg-ink p-5 text-white">
          <p className="text-sm leading-6 text-white/80">
            Se publica al instante. Si algo no está bien, los postulantes pueden denunciarla y el admin la revisa.
          </p>
          <Button className="mt-4" disabled={busy !== null} onClick={() => void publish()}>
            {saved?.status === 'published'
              ? busy === 'publish'
                ? 'Guardando…'
                : 'Guardar cambios'
              : busy === 'publish'
                ? 'Publicando…'
                : 'Publicar convocatoria'}
          </Button>
          {saved?.status !== 'published' && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void saveDraft()}
              className="focus-ring mt-3 w-full text-center text-sm font-semibold text-white/80 hover:text-white disabled:opacity-60"
            >
              {busy === 'draft' ? 'Guardando…' : 'Guardar borrador'}
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
