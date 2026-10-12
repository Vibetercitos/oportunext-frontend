import { describe, expect, it, vi } from 'vitest'
import { onStorageKeyChange, withLock } from './cross-tab'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('withLock', () => {
  it('ejecuta los trabajos con el mismo nombre uno después de otro', async () => {
    const events: string[] = []
    const work = (id: string) => async () => {
      events.push(`start ${id}`)
      await sleep(20)
      events.push(`end ${id}`)
      return id
    }

    const results = await Promise.all([
      withLock('test-lock', work('a')),
      withLock('test-lock', work('b')),
    ])

    expect(results).toEqual(['a', 'b'])
    expect(events).toEqual(['start a', 'end a', 'start b', 'end b'])
  })
})

describe('onStorageKeyChange', () => {
  const dispatch = (key: string, newValue: string | null) =>
    window.dispatchEvent(
      new StorageEvent('storage', { key, newValue, storageArea: localStorage }),
    )

  it('avisa los cambios de la clave hechos en otra pestaña', () => {
    const handler = vi.fn()
    const stop = onStorageKeyChange('watched', handler)

    dispatch('watched', null)
    dispatch('other', 'x')
    stop()
    dispatch('watched', 'after-stop')

    expect(handler).toHaveBeenCalledExactlyOnceWith(null)
  })
})
