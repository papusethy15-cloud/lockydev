import type { Metadata } from 'next'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PackagesPageClient from './PackagesPageClient'
import type { Package } from '@/types'

// ── Serialize Firestore Timestamps → plain values ─────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serialize<T>(v: T): T {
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

// ── Fetch all active packages ─────────────────────────────────────────────────
async function getPackages(): Promise<Package[]> {
  try {
    const snap = await getDocs(collection(db, 'packages'))
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as Package)
      .filter(p => p.isActive !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch { return [] }
}

export const metadata: Metadata = {
  title: 'Packages & Pricing | LockyDev — Web & App Development Agency',
  description:
    'Transparent fixed pricing for websites, web apps, mobile apps, SEO, and maintenance. No hidden fees. Browse all packages from LockyDev.',
}

export const dynamic = 'force-dynamic'

export default async function PackagesPage() {
  const packages = await getPackages()
  return <PackagesPageClient packages={packages} />
}
