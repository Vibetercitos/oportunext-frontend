import { OPPORTUNITY_LIMITS as LIMITS } from '@/entities/convocatoria'

export const SOURCE_TEXT_LIMIT = 4000

export const PUBLICATION_FIELDS = {
  startDate: 'Fecha de inicio',
  endDate: 'Fecha de cierre',
  slots: 'Cupos',
  schedule: 'Horario',
  requirements: 'Requisitos',
} as const

export type PublicationFields = Partial<Record<keyof typeof PUBLICATION_FIELDS, string>>

const MONTHS = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
const FIELD_SEPARATOR = String.raw`(?:\s*[:–—-]\s*|\s+)`
const WEEKDAY = String.raw`(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)`
const TIME = String.raw`(?:[01]?\d|2[0-3])(?::[0-5]\d\s*(?:[ap]\.?\s*m\.?)?|\s*[ap]\.?\s*m\.?)`
const TIME_RANGE = new RegExp(String.raw`^(?:(?:${WEEKDAY}s?|fines de semana)[\s,]+)?(?:de\s+)?${TIME}\s*(?:a|hasta|[-–—])\s*${TIME}(?:\s*h(?:rs?)?\.?)?$`, 'i')
const TIME_IN_AVAILABILITY = new RegExp(String.raw`(?:entre\s+([\p{L}]+\s*[-–—]\s*[\p{L}]+)\s*,\s*)?(${TIME}\s*(?:a|hasta|[-–—])\s*${TIME})(?!\d)`, 'iu')
const SINGLE_TIME = new RegExp(String.raw`^${TIME}$`, 'i')
const WRITTEN_DATE = String.raw`\d{1,2} de [a-z]+ de(?:l)? \d{4}`
const PERIOD = new RegExp(String.raw`^(?:duraci[oó]n\s*[:–—-]?\s*)?(?:del?\s+)?(${WRITTEN_DATE})\s+(?:al?|hasta(?: el)?|[-–—])\s+(${WRITTEN_DATE})\b`, 'i')
const BULLET = /^(?:[•*»›>–-]|[eE])\s+(?=\S)/
const REQUIREMENT_CUE = /^(?:(?:ser mayor de edad|estar cursando|conocimientos?|carta de presentaci[oó]n|traer\s+(?:el\s+)?dni|\d+\s+fotos?\s+tama[ñn]o)\b|carreras?\s*:|disponibilidad\s*:)/i
const VENUE = new RegExp(String.raw`^(?:lugar(?: del evento)?|sede|ubicaci[oó]n|direcci[oó]n)${FIELD_SEPARATOR}(.+)$`, 'i')
const EVENT_CONTEXT = /^(?:voluntariado|actividad|jornada|evento|taller|encuentro)\s+(?:presencial\s+)?en\s+(.+)$/i

function publicationLines(text: string) {
  return text.normalize('NFC').split(/\r?\n/).map((line) => line.trim().replace(/[^\S\r\n]+/g, ' '))
}

/** Prefer the stated venue. Otherwise, allow NER only on lines about where the activity happens. */
export function publicationVenue(text: string) {
  const explicit: string[] = []
  const contextual: string[] = []
  for (const line of publicationLines(text)) {
    const venue = VENUE.exec(line)?.[1].trim()
    if (venue && /\p{L}/u.test(venue) && !/^(?:por confirmar|a definir|virtual|en l[ií]nea)\b/i.test(venue)) {
      explicit.push(venue)
      continue
    }
    if (EVENT_CONTEXT.test(line)) contextual.push(line)
  }
  // Several labeled venues could belong to different dates or activities.
  return explicit.length
    ? { place: bounded(unique(explicit), LIMITS.addressMax) }
    : { context: contextual.join('\n') }
}

function dateOf(value: string) {
  value = value.replace(new RegExp(String.raw`^${WEEKDAY}[\s,]+`, 'i'), '').replace(/[.!]$/, '')
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value)
  const numeric = /^(\d{1,2})([/.-])(\d{1,2})\2(\d{4})$/.exec(value)
  const written = /^(\d{1,2}) de ([a-z]+) de(?:l)? (\d{4})$/i.exec(value)
  const year = Number(iso?.[1] ?? numeric?.[4] ?? written?.[3])
  const month = Number(iso?.[2] ?? numeric?.[3] ?? (MONTHS.indexOf(written?.[2].toLowerCase() ?? '') + 1))
  const day = Number(iso?.[3] ?? numeric?.[1] ?? written?.[1])
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return undefined
  const normalized = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const parsed = new Date(`${normalized}T00:00:00Z`)
  return parsed.getUTCDate() === day ? normalized : undefined
}

function unique(values: readonly string[]) {
  return new Set(values).size === 1 ? values[0] : undefined
}

function bounded(value: string | undefined, max: number) {
  return value && value.length <= max ? value : undefined
}

export function extractPublicationFields(text: string): PublicationFields {
  const lines = publicationLines(text)
  const content = lines.map((line) => line.replace(BULLET, ''))
  const valuesAfter = (label: RegExp) => lines.flatMap((line) => {
    const match = label.exec(line)
    return match ? [match[1].trim()] : []
  })

  const results: PublicationFields = {}
  const slots = unique(lines.flatMap((line) => {
    const match = /^(?:[¡!]?cupos(?: disponibles)?(?:\s*[:–—-]\s*|\s+)(\d+)|[¡!]?(?:solo\s+)?(\d+)\s+(?:cupos|vacantes)(?: disponibles)?)[.!]?$/.exec(line.toLowerCase())
    return match ? [String(Number(match[1] ?? match[2]))] : []
  }))
  if (slots && Number(slots) >= LIMITS.slotsMin && Number(slots) <= LIMITS.slotsMax) results.slots = slots

  const startDates = valuesAfter(new RegExp(String.raw`^(?:inicio|inicia(?: el)?|fecha(?: de inicio| del evento)?)${FIELD_SEPARATOR}(.+)$`, 'i'))
  const endDates = valuesAfter(new RegExp(String.raw`^(?:cierre|fecha de cierre|fin|finaliza(?: el)?|inscripciones hasta)${FIELD_SEPARATOR}((?:el\s+)?(?:${WEEKDAY}[\s,]+)?\d.+)$`, 'i'))
  // Posters often use “Sábado 16 de enero de 2027” as the date heading.
  const datedHeadings = lines.filter((line) => new RegExp(String.raw`^${WEEKDAY}[\s,]+`, 'i').test(line) && dateOf(line))
  const periods = content.flatMap((line) => {
    const match = PERIOD.exec(line)
    if (!match) return []
    const start = dateOf(match[1])
    const end = dateOf(match[2])
    return start && end && start <= end ? [`${start},${end}`] : []
  })
  const [periodStart, periodEnd] = (unique(periods) ?? '').split(',')
  const startDate = startDates.length || datedHeadings.length
    ? dateOf(unique(startDates.length ? startDates : datedHeadings) ?? '')
    : periodStart
  const endDate = endDates.length ? dateOf((unique(endDates) ?? '').replace(/^el\s+/i, '')) : periodEnd
  if (!startDate || !endDate || startDate <= endDate) {
    if (startDate) results.startDate = startDate
    if (endDate) results.endDate = endDate
  }

  const labeledSchedules = valuesAfter(new RegExp(String.raw`^(?:horarios?|hora)${FIELD_SEPARATOR}(.+)$`, 'i'))
  const scheduleCandidates = content.flatMap((line) => {
    if (TIME_RANGE.test(line) || SINGLE_TIME.test(line)) return [line]
    if (!/^disponibilidad\s*:/i.test(line)) return []
    const time = TIME_IN_AVAILABILITY.exec(line)
    return time ? [time[1] ? `${time[1]}, ${time[2]}` : time[2]] : []
  })
  const schedule = bounded(unique(labeledSchedules.length ? labeledSchedules : scheduleCandidates), LIMITS.scheduleMax)
  if (schedule) results.schedule = schedule

  const listedRequirements = lines.flatMap((line, index) => {
    const heading = /^requisitos?\s*(?::\s*(.*))?$/i.exec(line)
    if (!heading) return []
    const items = heading[1] ? [heading[1]] : []
    for (let next = index + 1; BULLET.test(lines[next] ?? ''); next++) items.push(lines[next])
    return items.length ? [items.join('\n')] : []
  })
  const inferredRequirements = content.filter((line) => REQUIREMENT_CUE.test(line))
  const requirements = bounded(listedRequirements.length ? unique(listedRequirements) : inferredRequirements.join('\n'), LIMITS.requirementsMax)
  if (requirements) results.requirements = requirements
  return results
}
