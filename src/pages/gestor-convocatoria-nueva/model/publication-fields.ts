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

function dateOf(value: string) {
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
  const lines = text.normalize('NFC').split(/\r?\n/).map((line) => line.trim())
  const valuesAfter = (label: RegExp) => lines.flatMap((line) => {
    const match = label.exec(line)
    return match ? [match[1].trim()] : []
  })

  const results: PublicationFields = {}
  const slots = unique(lines.flatMap((line) => {
    const match = /^(?:cupos(?: disponibles)?\s*:\s*(\d+)|(\d+)\s+cupos(?: disponibles)?)[.!]?$/.exec(line.toLowerCase())
    return match ? [String(Number(match[1] ?? match[2]))] : []
  }))
  if (slots && Number(slots) >= LIMITS.slotsMin && Number(slots) <= LIMITS.slotsMax) results.slots = slots

  const startDate = dateOf(unique(valuesAfter(/^(?:fecha de )?inicio\s*:\s*(.*)$/i)) ?? '')
  const endDate = dateOf(unique(valuesAfter(/^(?:(?:fecha de )?cierre|fin|inscripciones hasta)\s*:\s*(.*)$/i)) ?? '')
  if (!startDate || !endDate || startDate <= endDate) {
    if (startDate) results.startDate = startDate
    if (endDate) results.endDate = endDate
  }

  const schedule = bounded(unique(valuesAfter(/^horarios?\s*:\s*(.*)$/i)), LIMITS.scheduleMax)
  if (schedule) results.schedule = schedule

  const requirements = bounded(unique(lines.flatMap((line, index) => {
    const heading = /^requisitos?\s*:\s*(.*)$/i.exec(line)
    if (!heading) return []
    const items = heading[1] ? [heading[1]] : []
    for (let next = index + 1; /^[•*–-]\s+\S/.test(lines[next] ?? ''); next++) items.push(lines[next])
    return items.length ? [items.join('\n')] : []
  })), LIMITS.requirementsMax)
  if (requirements) results.requirements = requirements
  return results
}
