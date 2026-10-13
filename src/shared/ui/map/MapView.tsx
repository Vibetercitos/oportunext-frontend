import 'leaflet/dist/leaflet.css'
import { divIcon, latLngBounds, type LeafletMouseEvent, type Marker as LeafletMarker } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { MAP_TILE_URL } from '@/shared/config'

export interface LatLng {
  lat: number
  lng: number
}

/** One of several numbered pins, e.g. the results of a search. */
export interface MapPoint {
  id: string
  position: LatLng
  /** Accessible name of the pin. */
  label: string
  number?: number
  /** Background class of the pin, e.g. the category color. */
  className?: string
}

export interface MapViewProps {
  /** Accessible name of the map. */
  label: string
  center: LatLng
  zoom?: number
  marker?: LatLng | null
  /** Background class of the pin, e.g. the category color. */
  markerClassName?: string
  /** Accessible name of the single pin. */
  markerLabel?: string
  /** The marker can be dragged, and a click on the map places it. */
  editable?: boolean
  onMarkerChange?: (position: LatLng) => void
  points?: MapPoint[]
  selectedId?: string | null
  onPointSelect?: (id: string) => void
  /** Shows the points and the marker together instead of following `center`. */
  fitToPoints?: boolean
  /** A radius around a point, e.g. "cerca de mí". */
  circle?: { center: LatLng; radiusKm: number } | null
  /** Size of the map, e.g. `h-80`. */
  className?: string
}

const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Follows the `center` prop: Leaflet only reads it when the map is created. */
function Recenter({ lat, lng, zoom }: LatLng & { zoom: number }) {
  const map = useMap()
  useEffect(() => {
    // Without animation: a pan still running when the map unmounts makes Leaflet throw.
    map.setView({ lat, lng }, zoom, { animate: false })
  }, [map, lat, lng, zoom])
  return null
}

/** Frames every position when they change (callers pass a memoized list). */
function FitBounds({ positions, zoom }: { positions: LatLng[]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length === 0) return
    map.fitBounds(latLngBounds(positions.map((p) => [p.lat, p.lng])), {
      padding: [40, 40],
      maxZoom: zoom,
      animate: false,
    })
  }, [map, positions, zoom])
  return null
}

function PlaceOnClick({ onPlace }: { onPlace: (position: LatLng) => void }) {
  useMapEvents({
    click: (event: LeafletMouseEvent) => onPlace({ lat: event.latlng.lat, lng: event.latlng.lng }),
  })
  return null
}

function pinIcon(className: string, number?: number, selected = false) {
  const size = number === undefined ? 24 : 32
  return divIcon({
    className: '',
    // The number is decorative: the pin's accessible name is its title.
    html: `<span aria-hidden="true" class="flex size-full items-center justify-center rounded-full border-[3px] border-white text-sm font-bold text-white shadow-soft ${className} ${
      selected ? 'ring-4 ring-ink' : ''
    }">${number ?? ''}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

/**
 * OpenStreetMap map (ADR-015) with an optional pin, several numbered pins and
 * a radius. Generic: it knows nothing about opportunities and never calls the API.
 */
export function MapView({
  label,
  center,
  zoom = 15,
  marker = null,
  markerClassName = 'bg-brand',
  markerLabel = 'Ubicación de la convocatoria',
  editable = false,
  onMarkerChange,
  points = [],
  selectedId = null,
  onPointSelect,
  fitToPoints = false,
  circle = null,
  className = 'h-80',
}: MapViewProps) {
  const icon = useMemo(() => pinIcon(markerClassName), [markerClassName])
  const framed = useMemo(
    () => [...points.map((point) => point.position), ...(marker ? [marker] : [])],
    [points, marker],
  )

  return (
    <div role="region" aria-label={label} className={`overflow-hidden rounded-xl border border-line ${className}`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="size-full">
        <TileLayer url={MAP_TILE_URL} attribution={ATTRIBUTION} />
        {fitToPoints && framed.length > 0 ? (
          <FitBounds positions={framed} zoom={zoom} />
        ) : (
          <Recenter {...(marker ?? center)} zoom={zoom} />
        )}
        {editable && onMarkerChange && <PlaceOnClick onPlace={onMarkerChange} />}
        {circle && (
          <Circle
            center={circle.center}
            radius={circle.radiusKm * 1000}
            pathOptions={{ color: '#0f766e', weight: 2, dashArray: '6 6', fillOpacity: 0.05 }}
          />
        )}
        {points.map((point) => (
          <Marker
            key={point.id}
            position={point.position}
            icon={pinIcon(point.className ?? 'bg-brand', point.number, point.id === selectedId)}
            title={point.label}
            zIndexOffset={point.id === selectedId ? 1000 : 0}
            eventHandlers={{ click: () => onPointSelect?.(point.id) }}
          />
        ))}
        {marker && (
          <Marker
            position={marker}
            icon={icon}
            draggable={editable}
            title={markerLabel}
            alt={markerLabel}
            eventHandlers={{
              dragend: (event) => {
                const { lat, lng } = (event.target as LeafletMarker).getLatLng()
                onMarkerChange?.({ lat, lng })
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  )
}
