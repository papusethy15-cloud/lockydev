import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PortfolioDetailClient from './PortfolioDetailClient'
import type { PortfolioProject } from '@/types'

function serialize<T>(v: T): T {
  if (v === null || v === undefined) return v
  if (typeof v === 'object' && 'seconds' in (v as object) && typeof (v as Record<string,unknown>).seconds === 'number')
    return new Date((v as { seconds: number }).seconds * 1000).toISOString() as unknown as T
  if (typeof v === 'object' && typeof (v as Record<string,unknown>).toJSON === 'function')
    return (v as { toJSON: () => T }).toJSON()
  if (Array.isArray(v)) return v.map(serialize) as unknown as T
  if (typeof v === 'object') {
    const r: Record<string,unknown> = {}
    for (const k of Object.keys(v as object)) r[k] = serialize((v as Record<string,unknown>)[k])
    return r as unknown as T
  }
  return v
}

async function getProject(slug: string): Promise<PortfolioProject | null> {
  try {
    const snap = await getDocs(query(collection(db, 'portfolio'), where('slug', '==', slug), limit(1)))
    if (snap.empty) return null
    return serialize({ id: snap.docs[0].id, ...snap.docs[0].data() }) as PortfolioProject
  } catch { return null }
}

async function getRelated(category: string, currentId: string): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(collection(db, 'portfolio'))
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as PortfolioProject)
      .filter(p => p.category === category && p.id !== currentId)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .slice(0, 3)
  } catch { return [] }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) return { title: 'Project Not Found | LockyDev' }
  return {
    title: `${project.title} | LockyDev Portfolio`,
    description: project.description?.slice(0, 160) || `A ${project.category} project by LockyDev.`,
    openGraph: { images: project.thumbnail ? [{ url: project.thumbnail }] : [] },
  }
}

export const dynamic = 'force-dynamic'

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [project, related] = await Promise.all([
    getProject(slug),
    getProject(slug).then(p => p ? getRelated(p.category, p.id) : []),
  ])
  if (!project) notFound()
  return <PortfolioDetailClient project={project} related={related} />
}
