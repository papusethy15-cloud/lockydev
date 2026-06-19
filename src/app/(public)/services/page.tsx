import type { Metadata } from 'next'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import ServicesPageClient from './ServicesPageClient'
import type { Package } from '@/types'

// ── Recursively convert any non-plain value into a plain JSON-safe value ───────
// Firestore Timestamps have a toJSON() method — Next.js forbids passing these
// directly from Server → Client components. We must serialize first.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serialize<T>(value: T): T {
  if (value === null || value === undefined) return value
  // Firestore Timestamp — has seconds + nanoseconds
  if (
    typeof value === 'object' &&
    'seconds' in (value as object) &&
    'nanoseconds' in (value as object) &&
    typeof (value as Record<string, unknown>).seconds === 'number'
  ) {
    // Convert to ISO string so it's a plain string on the client
    return new Date(
      (value as { seconds: number }).seconds * 1000
    ).toISOString() as unknown as T
  }
  // Any object with toJSON — flatten it
  if (
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof (value as Record<string, unknown>).toJSON === 'function'
  ) {
    return (value as { toJSON: () => T }).toJSON()
  }
  // Plain array
  if (Array.isArray(value)) {
    return value.map(serialize) as unknown as T
  }
  // Plain object — recurse into every key
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(value as object)) {
      result[key] = serialize((value as Record<string, unknown>)[key])
    }
    return result as unknown as T
  }
  // Primitive — safe as-is
  return value
}

// ── Fetch services collection ─────────────────────────────────────────────────
async function getServicesData(): Promise<Record<string, unknown>[]> {
  try {
    const snap = await getDocs(collection(db, 'services'))
    return snap.docs.map(d => serialize({ id: d.id, ...d.data() }))
  } catch {
    return []
  }
}

// ── Fetch packages grouped by category ───────────────────────────────────────
async function getPackagesByCategory(): Promise<Record<string, Package[]>> {
  try {
    const snap = await getDocs(collection(db, 'packages'))
    const all = snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as Package)
      .filter(p => p.isActive !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))

    const grouped: Record<string, Package[]> = {}
    for (const pkg of all) {
      if (!grouped[pkg.category]) grouped[pkg.category] = []
      grouped[pkg.category].push(pkg)
    }
    return grouped
  } catch {
    return {}
  }
}

// ── Metadata ──────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: 'Services | LockyDev — Web & App Development Agency',
  description:
    'From business websites to full-stack web apps and mobile apps — explore all digital services offered by LockyDev.',
}

export const dynamic = 'force-dynamic'

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function ServicesPage() {
  const [services, packagesByCategory] = await Promise.all([
    getServicesData(),
    getPackagesByCategory(),
  ])
  return (
    <ServicesPageClient
      services={services}
      packagesByCategory={packagesByCategory}
    />
  )
}
