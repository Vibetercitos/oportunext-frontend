import { useEffect, useId, useState } from 'react'
import {
  FIELD_LABEL,
  type Modality,
  MODALITY_LABEL,
  OPPORTUNITY_FIELDS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_TYPE_LABEL,
  type OpportunityType,
  TIME_SLOT_LABEL,
  TIME_SLOTS,
  type TimeSlot,
} from '@/entities/convocatoria'
import { type Area, type District, locationApi } from '@/entities/ubicacion'
import { Chip, Toggle } from '@/shared/ui'
import { onlyVolunteering, RADII_KM, type SearchFilters, showsCauses } from '../model/search-filters'

const MODALITIES: Modality[] = ['in_person', 'remote', 'hybrid']

export interface SearchFiltersPanelProps {
  filters: SearchFilters
  onChange: (changes: Partial<SearchFilters>) => void
  onClear: () => void
  /** What "cerca de mí" is measuring from, already in words. */
  nearStatus: string | null
}

function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}

/** Choosing a type also drops the filters that no longer apply to it. */
function typeChange(filters: SearchFilters, type: OpportunityType): Partial<SearchFilters> {
  const types = toggle(filters.types, type)
  return {
    types,
    ...(onlyVolunteering(types) && { fields: [] }),
    ...(!showsCauses(types) && { categories: [] }),
  }
}

function Select({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string
  value: string
  options: Area[]
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-semibold text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="focus-ring block min-h-10 w-full rounded-sm border-[1.5px] border-line bg-surface px-3 text-sm text-ink outline-none focus:border-brand disabled:bg-paper disabled:text-faint"
      >
        <option value="">Todos</option>
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  )
}

/** Department → province → district of the INEI, loaded as they are chosen. */
function LocationFilter({ filters, onChange }: Pick<SearchFiltersPanelProps, 'filters' | 'onChange'>) {
  const [departments, setDepartments] = useState<Area[]>([])
  const [provinceList, setProvinceList] = useState<{ of: string; items: Area[] }>({ of: '', items: [] })
  const [districtList, setDistrictList] = useState<{ of: string; items: District[] }>({ of: '', items: [] })
  const provinces = provinceList.of === filters.department ? provinceList.items : []
  const districts = districtList.of === filters.province ? districtList.items : []

  useEffect(() => {
    locationApi.departments().then(setDepartments, () => {})
  }, [])

  useEffect(() => {
    if (!filters.department) return
    const department = filters.department
    locationApi.provinces(department).then((items) => setProvinceList({ of: department, items }), () => {})
  }, [filters.department])

  useEffect(() => {
    if (!filters.province) return
    const province = filters.province
    locationApi.districts(province).then((items) => setDistrictList({ of: province, items }), () => {})
  }, [filters.province])

  return (
    <div className="grid gap-3">
      <Select
        label="Departamento"
        value={filters.department}
        options={departments}
        onChange={(department) => onChange({ department, province: '', district: '' })}
      />
      <Select
        label="Provincia"
        value={filters.province}
        options={provinces}
        disabled={!filters.department}
        onChange={(province) => onChange({ province, district: '' })}
      />
      <Select
        label="Distrito"
        value={filters.district}
        options={districts}
        disabled={!filters.province}
        onChange={(district) => onChange({ district })}
      />
    </div>
  )
}

/** "Cerca de mí" and "Afinar" of the Descubrir mock. */
export function SearchFiltersPanel({ filters, onChange, onClear, nearStatus }: SearchFiltersPanelProps) {
  return (
    <aside className="h-fit space-y-5">
      <div className="rounded-[22px] bg-ink p-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Cerca de mí</h2>
          <Toggle checked={filters.near} onChange={(near) => onChange({ near })} label="Cerca de mí" hideLabel />
        </div>
        <p className="mt-2 text-sm leading-5 text-white/70">{nearStatus ?? 'Ordena por distancia desde donde estás.'}</p>
        {filters.near && (
          <div role="group" aria-label="Radio" className="mt-4 flex flex-wrap gap-2">
            {RADII_KM.map((radius) => (
              <button
                key={radius}
                type="button"
                aria-pressed={filters.radiusKm === radius}
                onClick={() => onChange({ radiusKm: radius })}
                className={`focus-ring min-h-9 rounded-xl px-3 text-sm font-bold ${filters.radiusKm === radius ? 'bg-brand text-white' : 'bg-white/10 text-white/75 hover:bg-white/20'}`}
              >
                {radius} km
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold">Afinar</p>
          <button
            type="button"
            onClick={onClear}
            className="focus-ring text-sm font-semibold text-brand-deep hover:underline"
          >
            Limpiar
          </button>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-muted">Tipo de oportunidad</p>
          <div role="group" aria-label="Tipo de oportunidad" className="flex flex-wrap gap-2">
            {OPPORTUNITY_TYPES.map((type) => <Chip key={type} selected={filters.types.includes(type)} aria-pressed={filters.types.includes(type)} onClick={() => onChange(typeChange(filters, type))}>{OPPORTUNITY_TYPE_LABEL[type]}</Chip>)}
          </div>
        </div>
        {!onlyVolunteering(filters.types) && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-muted">Área</p>
            <div role="group" aria-label="Área académica" className="flex flex-wrap gap-2">
              {OPPORTUNITY_FIELDS.map((field) => (
                <Chip
                  key={field}
                  selected={filters.fields.includes(field)}
                  aria-pressed={filters.fields.includes(field)}
                  onClick={() => onChange({ fields: toggle(filters.fields, field), page: 1 })}
                >
                  {FIELD_LABEL[field]}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-muted">Modalidad</p>
          <div role="group" aria-label="Modalidad" className="flex flex-wrap gap-2">
            {MODALITIES.map((modality) => (
              <Chip
                key={modality}
                selected={filters.modalities.includes(modality)}
                aria-pressed={filters.modalities.includes(modality)}
                onClick={() => onChange({ modalities: toggle(filters.modalities, modality) })}
              >
                {MODALITY_LABEL[modality]}
              </Chip>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-muted">Cuándo</p>
          <div role="group" aria-label="Cuándo" className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot: TimeSlot) => (
              <Chip
                key={slot}
                selected={filters.timeSlots.includes(slot)}
                aria-pressed={filters.timeSlots.includes(slot)}
                onClick={() => onChange({ timeSlots: toggle(filters.timeSlots, slot) })}
              >
                {TIME_SLOT_LABEL[slot]}
              </Chip>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-muted">Ubicación</p>
          <LocationFilter filters={filters} onChange={onChange} />
        </div>
      </div>
    </aside>
  )
}
