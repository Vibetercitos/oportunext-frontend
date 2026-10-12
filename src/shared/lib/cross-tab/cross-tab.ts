/**
 * Coordination between browser tabs, without knowing what is coordinated.
 * `entities/session` uses it to serialize the refresh and propagate logout.
 */

/**
 * Runs `work` holding an exclusive lock shared by every tab of the origin.
 * Without navigator.locks (old browsers) it just runs `work`.
 */
export function withLock<T>(name: string, work: () => Promise<T>): Promise<T> {
  if (!('locks' in navigator)) return work()
  return navigator.locks.request(name, work)
}

/**
 * Calls `handler` when another tab changes a localStorage key. The browser
 * does not fire the event in the tab that made the change.
 */
export function onStorageKeyChange(
  key: string,
  handler: (newValue: string | null) => void,
): () => void {
  const listener = (event: StorageEvent) => {
    if (event.storageArea === localStorage && event.key === key) {
      handler(event.newValue)
    }
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}
