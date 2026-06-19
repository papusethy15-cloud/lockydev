import type { Metadata } from 'next'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PortfolioPageClient from './PortfolioPageClient'
import type { PortfolioProject } from '@/types'

// ── Serialize Firestore Timestamps → plain values ─────────────────────────────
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

async function getProjects(): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(collection(db, 'portfolio'))
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as PortfolioProject)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch { return [] }
}

export const metadata: Metadata = {
  title: 'Portfolio | LockyDev — Web & App Development Agency',
  description: 'Browse our portfolio of websites, web apps, and mobile apps delivered for clients across India. Real projects, real results.',
}

export const dynamic = 'force-dynamic'

export default async function PortfolioPage() {
  const projects = await getProjects()
  return <PortfolioPageClient projects={projects} />
}
