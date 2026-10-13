import { http, HttpResponse } from 'msw'

/** 1x1 transparent PNG. */
const EMPTY_PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  ),
  (char) => char.charCodeAt(0),
)

const png = () => HttpResponse.arrayBuffer(EMPTY_PNG.buffer, { headers: { 'Content-Type': 'image/png' } })

/**
 * Map tiles and Cloudinary images never leave the tests. They are answered
 * for every test, also for images that finish loading after a test ends.
 */
export const mapTileHandlers = [
  http.get('https://tile.openstreetmap.org/:z/:x/:y', png),
  http.get('https://res.cloudinary.com/*', png),
]
