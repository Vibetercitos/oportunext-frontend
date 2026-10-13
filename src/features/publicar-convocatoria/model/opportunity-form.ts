import { z } from 'zod'
import type { CategoryValue } from '@/entities/categoria'
import {
  type Modality,
  type Opportunity,
  type OpportunityInput,
  type OpportunityLocationInput,
  OPPORTUNITY_LIMITS as LIMITS,
  TIME_SLOTS,
} from '@/entities/convocatoria'

/**
 * The form checks format and length only (same limits as the backend). The
 * publication rules — required data, dates, location — are the backend's,
 * which answers with `fields` that the form shows next to each input.
 */
export const opportunityFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Escribe el título.')
    .max(LIMITS.titleMax, `Máximo ${LIMITS.titleMax} caracteres.`),
  description: z.string().max(LIMITS.descriptionMax, `Máximo ${LIMITS.descriptionMax} caracteres.`),
  requirements: z.string().max(LIMITS.requirementsMax, `Máximo ${LIMITS.requirementsMax} caracteres.`),
  category: z.string().nullable(),
  skills: z
    .array(z.string().max(LIMITS.skillMax))
    .max(LIMITS.skillsMaxCount, `Máximo ${LIMITS.skillsMaxCount} habilidades.`),
  modality: z.enum(['in_person', 'hybrid', 'remote']),
  schedule: z.string().max(LIMITS.scheduleMax, `Máximo ${LIMITS.scheduleMax} caracteres.`),
  timeSlots: z.array(z.enum(TIME_SLOTS)),
  startDate: z.string(),
  endDate: z.string(),
  slots: z
    .string()
    .refine(
      (value) =>
        value === '' ||
        (Number.isInteger(Number(value)) && Number(value) >= LIMITS.slotsMin && Number(value) <= LIMITS.slotsMax),
      `Entre ${LIMITS.slotsMin} y ${LIMITS.slotsMax} cupos.`,
    ),
  location: z
    .object({
      districtCode: z.string().nullable(),
      address: z.string().max(LIMITS.addressMax, `Máximo ${LIMITS.addressMax} caracteres.`).nullable(),
      lat: z.number().nullable(),
      lng: z.number().nullable(),
    })
    .nullable(),
})

export type OpportunityFormValues = z.infer<typeof opportunityFormSchema>

export const EMPTY_FORM: OpportunityFormValues = {
  title: '',
  description: '',
  requirements: '',
  category: null,
  skills: [],
  modality: 'in_person',
  schedule: '',
  timeSlots: [],
  startDate: '',
  endDate: '',
  slots: '',
  location: null,
}

export function formValuesOf(opportunity: Opportunity | null): OpportunityFormValues {
  if (!opportunity) return EMPTY_FORM
  const location = opportunity.location
  return {
    title: opportunity.title,
    description: opportunity.description ?? '',
    requirements: opportunity.requirements ?? '',
    category: opportunity.category,
    skills: opportunity.skills,
    modality: opportunity.modality ?? 'in_person',
    schedule: opportunity.schedule ?? '',
    timeSlots: opportunity.timeSlots ?? [],
    startDate: opportunity.startDate ?? '',
    endDate: opportunity.endDate ?? '',
    slots: opportunity.slots === null ? '' : String(opportunity.slots),
    location: location && {
      districtCode: location.districtCode,
      address: location.address,
      lat: location.lat,
      lng: location.lng,
    },
  }
}

const orNull = (value: string) => (value.trim() ? value.trim() : null)

/** Body for `POST /opportunities` and `PATCH /opportunities/:id`. */
export function inputOf(values: OpportunityFormValues): OpportunityInput {
  return {
    title: values.title.trim(),
    description: orNull(values.description),
    requirements: orNull(values.requirements),
    category: values.category as CategoryValue | null,
    skills: values.skills,
    modality: values.modality as Modality,
    schedule: orNull(values.schedule),
    timeSlots: values.timeSlots,
    startDate: orNull(values.startDate),
    endDate: orNull(values.endDate),
    slots: values.slots === '' ? null : Number(values.slots),
    location: values.modality === 'remote' ? null : (values.location as OpportunityLocationInput | null),
  }
}

/** Fields of the backend's VALIDATION_ERROR this form can show. */
export const FORM_FIELDS = [
  'title',
  'description',
  'requirements',
  'category',
  'skills',
  'modality',
  'schedule',
  'timeSlots',
  'startDate',
  'endDate',
  'slots',
  'location.districtCode',
  'location.address',
  'location.coordinates',
] as const

const MESSAGES: Record<string, string> = {
  Required: 'Completa este dato para publicar.',
  'Must be on or after startDate': 'La fecha de cierre debe ser igual o posterior a la de inicio.',
  'Must not be in the past': 'La fecha de cierre ya pasó.',
  'Unknown district': 'Elige un distrito de la lista.',
  'Must be inside Peru': 'El marcador debe estar dentro del Perú.',
  'Unsupported value': 'Elige una opción de la lista.',
}

export function messageOf(field: string, message: string): string {
  if (field === 'location.coordinates' && message === 'Required') {
    return 'Ubica el marcador en el mapa.'
  }
  return MESSAGES[message] ?? 'Revisa este dato.'
}
