import 'leaflet/dist/leaflet.css'
import { divIcon, type LeafletMouseEvent, type Marker as LeafletMarker } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { MAP_TILE_URL } from '@/shared/config'

export interface LatLng {
  lat: number
  lng: number
}

export interface MapViewProps {
  /** Accessible name of the map. */
  label: string
  center: LatLng
  zoom?: number
  marker?: LatLng | null
  /** Background class of the pin, e.g. the category color. */
  markerClassName?: string
  /** The marker can be dragged, and a click on the map places it. */
  editable?: boolean
  onMarkerChange?: (position: LatLng) => void
  /** Size of the map, e.g. `h-80`. */
  className?: string
}

const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Follows the `center` prop: Leaflet only reads it when the map is created. */
function Recenter({ lat, lng, zoom }: LatLng & { zoom: number }) {
  const map = useMap()
  useEffect(() => {
    // Without animation: a pan still running when the map unmounts makes Leaflet throw.
    map.setView({ lat, lng }, zoom, { animate: false })
  }, [map, lat, lng, zoom])
  return null
}

function PlaceOnClick({ onPlace }: { onPlace: (position: LatLng) => void }) {
  useMapEvents({
    click: (event: LeafletMouseEvent) =>
      onPlace({ lat: event.latlng.lat, lng: event.latlng.lng }),
  })
  return null
}

/**
 * OpenStreetMap map (ADR-015) with an optional pin. Generic: it knows nothing
 * about opportunities and never calls the API.
 */
export function MapView({
  label,
  center,
  zoom = 15,
  marker = null,
  markerClassName = 'bg-brand',
  editable = false,
  onMarkerChange,
  className = 'h-80',
}: MapViewProps) {
  const icon = useMemo(
    () =>
      divIcon({
        className: '',
        html: `<span class="block size-6 rounded-full border-[3px] border-white shadow-soft ${markerClassName}"></span>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      }),
    [markerClassName],
  )

  return (
    <div role="region" aria-label={label} className={`overflow-hidden rounded-xl border border-line ${className}`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="size-full">
        <TileLayer url={MAP_TILE_URL} attribution={ATTRIBUTION} />
        <Recenter {...(marker ?? center)} zoom={zoom} />
        {editable && onMarkerChange && <PlaceOnClick onPlace={onMarkerChange} />}
        {marker && (
          <Marker
            position={marker}
            icon={icon}
            draggable={editable}
            title="Ubicación de la convocatoria"
            alt="Ubicación de la convocatoria"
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
