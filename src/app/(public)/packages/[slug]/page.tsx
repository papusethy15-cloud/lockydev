import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PackageDetailClient from './PackageDetailClient'
import type { Package } from '@/types'

// ── Serialize Firestore Timestamps ────────────────────────────────────────────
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
    for (const k of Object.keys(v as object))
      r[k] = serialize((v as Record<string, unknown>)[k])
    return r as unknown as T
  }
  return v
}

async function getPackage(slug: string): Promise<Package | null> {
  try {
    const snap = await getDocs(
      query(collection(db, 'packages'), where('slug', '==', slug), limit(1))
    )
    if (snap.empty) return null
    return serialize({ id: snap.docs[0].id, ...snap.docs[0].data() }) as Package
  } catch { return null }
}

async function getRelatedPackages(category: string, currentId: string): Promise<Package[]> {
  try {
    const snap = await getDocs(collection(db, 'packages'))
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as Package)
      .filter(p => p.isActive !== false && p.category === category && p.id !== currentId)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .slice(0, 3)
  } catch { return [] }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) return { title: 'Package Not Found | LockyDev' }
  return {
    title: pkg.metaTitle || `${pkg.name} | LockyDev`,
    description: pkg.metaDescription || pkg.shortDescription,
    openGraph: {
      title: pkg.name,
      description: pkg.shortDescription,
      images: pkg.ogImage
        ? [{ url: pkg.ogImage }]
        : pkg.thumbnail
        ? [{ url: pkg.thumbnail }]
        : [],
    },
  }
}

export const dynamic = 'force-dynamic'

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) notFound()
  const related = await getRelatedPackages(pkg.category, pkg.id)
  return <PackageDetailClient pkg={pkg} related={related} />
}
