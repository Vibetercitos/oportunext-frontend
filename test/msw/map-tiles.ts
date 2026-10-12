import { http, HttpResponse } from 'msw'

/** 1x1 transparent PNG. */
const EMPTY_PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  ),
  (char) => char.charCodeAt(0),
)

/** Map tiles never reach OpenStreetMap from the tests. */
export const mapTileHandlers = [
  http.get('https://tile.openstreetmap.org/:z/:x/:y', () =>
    HttpResponse.arrayBuffer(EMPTY_PNG.buffer, {
      headers: { 'Content-Type': 'image/png' },
    }),
  ),
]
