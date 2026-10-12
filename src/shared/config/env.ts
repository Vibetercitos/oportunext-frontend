/** Public URL of oportunext-backend, injected at build time. */
export const API_URL: string =
  import.meta.env.VITE_API_URL || 'http://localhost:3000'

/** Map tiles (ADR-015); the build adds its origin to the CSP img-src. */
export const MAP_TILE_URL: string =
  import.meta.env.VITE_MAP_TILE_URL ||
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
