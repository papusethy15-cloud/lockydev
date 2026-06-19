import type { Metadata } from 'next'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import BlogPageClient from './BlogPageClient'
import type { BlogPost } from '@/types'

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

async function getPosts(): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'blogs'), where('isPublished', '==', true))
    )
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as BlogPost)
      .sort((a, b) => {
        const ta = a.publishedAt ? new Date(a.publishedAt as string).getTime() : 0
        const tb = b.publishedAt ? new Date(b.publishedAt as string).getTime() : 0
        return tb - ta
      })
  } catch { return [] }
}

export const metadata: Metadata = {
  title: 'Blog | LockyDev — Web Dev Insights & Tutorials',
  description:
    'Practical articles on Next.js, Firebase, SEO, Tailwind CSS, and building modern digital products for Indian businesses.',
}

export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const posts = await getPosts()
  return <BlogPageClient posts={posts} />
}
