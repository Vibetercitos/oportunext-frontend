import { type ReactNode, type SelectHTMLAttributes, useEffect, useId, useState } from 'react'
import type { OpportunityLocationInput } from '@/entities/convocatoria'
import { type Area, type District, locationApi } from '@/entities/ubicacion'
import { describeError } from '@/shared/api'
import { Alert, Button, MapView, TextField } from '@/shared/ui'
import { geocodeApi } from '../api/geocode-api'

export interface LocationPickerProps {
  value: OpportunityLocationInput | null
  onChange: (value: OpportunityLocationInput) => void
  /** "District · Province" of the chosen district. */
  onPlaceChange?: (place: string | null) => void
  errors?: { districtCode?: string; address?: string; coordinates?: string }
  markerClassName?: string
}

const EMPTY: OpportunityLocationInput = { districtCode: null, address: null, lat: null, lng: null }

function SelectField({
  label,
  error,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`focus-ring block min-h-12 w-full rounded-sm border-[1.5px] bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-brand disabled:bg-paper disabled:text-faint ${
          error ? 'border-danger' : 'border-line'
        }`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Department → province → district of the INEI, address, "Ubicar" and a map
 * whose marker the manager can move. Geocoding runs only on "Ubicar".
 */
export function LocationPicker({
  value,
  onChange,
  onPlaceChange,
  errors = {},
  markerClassName,
}: LocationPickerProps) {
  const location = value ?? EMPTY
  const districtCode = location.districtCode ?? ''
  const [departmentCode, setDepartmentCode] = useState(districtCode.slice(0, 2))
  const [provinceCode, setProvinceCode] = useState(districtCode.slice(0, 4))
  const [departments, setDepartments] = useState<Area[]>([])
  // Each list remembers the code it was loaded for, so a stale one is never shown.
  const [provinceList, setProvinceList] = useState<{ of: string; items: Area[] }>({ of: '', items: [] })
  const [districtList, setDistrictList] = useState<{ of: string; items: District[] }>({ of: '', items: [] })
  const provinces = provinceList.of === departmentCode ? provinceList.items : []
  const districts = districtList.of === provinceCode ? districtList.items : []
  const [locating, setLocating] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'success' | 'info' | 'error'; text: string } | null>(null)

  useEffect(() => {
    locationApi.departments().then(setDepartments, (error) => setNotice({ tone: 'error', text: describeError(error) }))
  }, [])

  useEffect(() => {
    if (!departmentCode) return
    locationApi.provinces(departmentCode).then(
      (items) => setProvinceList({ of: departmentCode, items }),
      (error) => setNotice({ tone: 'error', text: describeError(error) }),
    )
  }, [departmentCode])

  useEffect(() => {
    if (!provinceCode) return
    locationApi.districts(provinceCode).then(
      (items) => setDistrictList({ of: provinceCode, items }),
      (error) => setNotice({ tone: 'error', text: describeError(error) }),
    )
  }, [provinceCode])

  const district = districts.find((d) => d.code === districtCode) ?? null
  const province = provinces.find((p) => p.code === provinceCode) ?? null

  const place = district && province ? `${district.name} · ${province.name}` : null
  useEffect(() => {
    onPlaceChange?.(place)
  }, [place, onPlaceChange])

  const marker = location.lat !== null && location.lng !== null ? { lat: location.lat, lng: location.lng } : null
  const districtPoint = district?.lat != null && district.lng != null ? { lat: district.lat, lng: district.lng } : null
  const center = marker ?? districtPoint

  function change(next: Partial<OpportunityLocationInput>) {
    onChange({ ...location, ...next })
  }

  async function locate() {
    if (!districtCode || !location.address?.trim()) return
    setLocating(true)
    setNotice(null)
    try {
      const { location: point } = await geocodeApi.geocode(location.address.trim(), districtCode)
      if (point) {
        change(point)
        setNotice({ tone: 'success', text: 'Ubicamos la dirección. Si el marcador no está en el lugar exacto, muévelo.' })
      } else {
        setNotice({
          tone: 'info',
          text: 'No encontramos esa dirección. Haz clic en el mapa o arrastra el marcador hasta el lugar exacto.',
        })
      }
    } catch (error) {
      setNotice({ tone: 'error', text: describeError(error) })
    } finally {
      setLocating(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-3">
        <SelectField
          label="Departamento *"
          value={departmentCode}
          onChange={(event) => {
            setDepartmentCode(event.target.value)
            setProvinceCode('')
            change({ districtCode: null, lat: null, lng: null })
          }}
        >
          <option value="">Elige…</option>
          {departments.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Provincia *"
          value={provinceCode}
          disabled={!departmentCode}
          onChange={(event) => {
            setProvinceCode(event.target.value)
            change({ districtCode: null, lat: null, lng: null })
          }}
        >
          <option value="">Elige…</option>
          {provinces.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Distrito *"
          value={districtCode}
          disabled={!provinceCode}
          error={errors.districtCode}
          onChange={(event) => {
            setNotice(null)
            change({ districtCode: event.target.value || null, lat: null, lng: null })
          }}
        >
          <option value="">Elige…</option>
          {districts.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <TextField
          label="Dirección *"
          placeholder="Av. Tullumayo 123"
          maxLength={200}
          value={location.address ?? ''}
          error={errors.address}
          onChange={(event) => change({ address: event.target.value || null })}
        />
        <Button
          type="button"
          variant="secondary"
          fullWidth={false}
          loading={locating}
          loadingText="Ubicando…"
          disabled={!districtCode || !location.address?.trim()}
          onClick={() => void locate()}
        >
          Ubicar
        </Button>
      </div>

      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

      {center ? (
        <MapView
          label="Mapa de la ubicación"
          center={center}
          marker={marker}
          markerClassName={markerClassName}
          editable
          onMarkerChange={(point) => {
            setNotice(null)
            change(point)
          }}
        />
      ) : (
        <p className="rounded-xl border-[1.5px] border-dashed border-line p-6 text-center text-sm text-muted">
          Elige el distrito para ver el mapa.
        </p>
      )}
      {errors.coordinates && <p className="text-xs text-danger-text">{errors.coordinates}</p>}
    </div>
  )
}
