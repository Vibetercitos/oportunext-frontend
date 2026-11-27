import { useEffect, useId, useState } from 'react'
import { type Area, locationApi } from '@/entities/ubicacion'
import { Alert } from '@/shared/ui'

export interface ProfileLocation {
  department: string | null
  province: string | null
  district: string | null
}

/** Same comparison as the backend: no case, no accents. */
const normalize = (name: string) => name.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toUpperCase()
const byName = (items: Area[], name: string | null) => (name ? items.find((item) => normalize(item.name) === normalize(name)) : undefined)

const SELECT_CLASS =
  'focus-ring block min-h-12 w-full rounded-sm border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand disabled:bg-paper disabled:text-faint'

function LocationSelect({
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
  onChange: (code: string) => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={SELECT_CLASS}>
        <option value="">Selecciona</option>
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  )
}

/**
 * Department → province → district from the backend's INEI catalog, so the
 * Matching IA can always find the profile's district (update-perfil-ubicacion).
 * The form reads the chosen names from hidden inputs named like the API
 * fields. Until the volunteer touches the lists, the saved location is sent
 * back unchanged: a hand-written one that is not in the catalog is kept, not
 * erased, and a catalog that fails to load does not block saving.
 */
export function ProfileLocationFields({ saved }: { saved: ProfileLocation }) {
  const [departments, setDepartments] = useState<Area[]>([])
  const [provinces, setProvinces] = useState<Area[]>([])
  const [districts, setDistricts] = useState<Area[]>([])
  const [codes, setCodes] = useState({ department: '', province: '', district: '' })
  const [touched, setTouched] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unmatched' | 'failed'>('loading')

  // Preselect the saved location, matching each level by name.
  useEffect(() => {
    let active = true
    async function preselect() {
      const departmentList = await locationApi.departments()
      if (!active) return
      setDepartments(departmentList)
      const hasSaved = Boolean(saved.department || saved.province || saved.district)
      const department = byName(departmentList, saved.department)
      if (!department) return setStatus(hasSaved ? 'unmatched' : 'ready')
      const provinceList = await locationApi.provinces(department.code)
      if (!active) return
      setProvinces(provinceList)
      const province = byName(provinceList, saved.province)
      if (!province) return setStatus('unmatched')
      const districtList = await locationApi.districts(province.code)
      if (!active) return
      setDistricts(districtList)
      const district = byName(districtList, saved.district)
      if (!district) return setStatus('unmatched')
      setCodes({ department: department.code, province: province.code, district: district.code })
      setStatus('ready')
    }
    preselect().catch(() => active && setStatus('failed'))
    return () => {
      active = false
    }
  }, [saved.department, saved.province, saved.district])

  function chooseDepartment(code: string) {
    setTouched(true)
    setCodes({ department: code, province: '', district: '' })
    setProvinces([])
    setDistricts([])
    if (code) locationApi.provinces(code).then(setProvinces, () => setStatus('failed'))
  }

  function chooseProvince(code: string) {
    setTouched(true)
    setCodes((current) => ({ ...current, province: code, district: '' }))
    setDistricts([])
    if (code) locationApi.districts(code).then(setDistricts, () => setStatus('failed'))
  }

  function chooseDistrict(code: string) {
    setTouched(true)
    setCodes((current) => ({ ...current, district: code }))
  }

  const nameOf = (items: Area[], code: string) => items.find((item) => item.code === code)?.name ?? ''
  // A preselected location goes back with the catalog's spelling.
  const sent = touched || codes.district
    ? {
        department: nameOf(departments, codes.department),
        province: nameOf(provinces, codes.province),
        district: nameOf(districts, codes.district),
      }
    : { department: saved.department ?? '', province: saved.province ?? '', district: saved.district ?? '' }
  const savedText = [saved.district, saved.province, saved.department].filter(Boolean).join(', ')

  return (
    <div className="space-y-3">
      {status === 'failed' && (
        <Alert tone="error">No pudimos cargar las ubicaciones. Puedes guardar el resto del perfil; tu ubicación no cambia.</Alert>
      )}
      {status === 'unmatched' && !touched && (
        <Alert tone="info">
          Tenías escrito «{savedText}», que no encontramos en la lista. Elige tu distrito para que te recomendemos convocatorias cercanas.
        </Alert>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <LocationSelect
          label="Departamento"
          value={codes.department}
          options={departments}
          disabled={status === 'loading' || status === 'failed'}
          onChange={chooseDepartment}
        />
        <LocationSelect
          label="Provincia"
          value={codes.province}
          options={provinces}
          disabled={!codes.department || status === 'failed'}
          onChange={chooseProvince}
        />
        <LocationSelect
          label="Distrito"
          value={codes.district}
          options={districts}
          disabled={!codes.province || status === 'failed'}
          onChange={chooseDistrict}
        />
      </div>
      <input type="hidden" name="department" value={sent.department} />
      <input type="hidden" name="province" value={sent.province} />
      <input type="hidden" name="district" value={sent.district} />
    </div>
  )
}
