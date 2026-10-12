/**
 * Returns `target` only if it is a path inside the app: it starts with "/" and
 * not with "//" or "/\" (which browsers treat as another site).
 */
export function safeInternalPath(target: string | null | undefined): string | null {
  if (!target || !target.startsWith('/')) return null
  if (target.startsWith('//') || target.startsWith('/\\')) return null
  return target
}
