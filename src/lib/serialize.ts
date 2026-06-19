// Shared utility: convert Firestore Timestamps → ISO strings for client components
// Use this in every Next.js server page that fetches from Firestore

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serialize<T>(v: T): T {
  if (v === null || v === undefined) return v
  if (
    typeof v === 'object' &&
    'seconds' in (v as object) &&
    typeof (v as Record<string, unknown>).seconds === 'number'
  ) return new Date((v as { seconds: number }).seconds * 1000).toISOString() as unknown as T
  if (typeof v === 'object' && typeof (v as Record<string, unknown>).toJSON === 'function')
    return (v as { toJSON: () => T }).toJSON()
  if (Array.isArray(v)) return v.map(serialize) as unknown as T
  if (typeof v === 'object') {
    const r: Record<string, unknown> = {}
    for (const k of Object.keys(v as object)) r[k] = serialize((v as Record<string, unknown>)[k])
    return r as unknown as T
  }
  return v
}
