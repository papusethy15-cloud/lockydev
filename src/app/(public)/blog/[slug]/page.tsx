import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import BlogPostClient from './BlogPostClient'
import type { BlogPost } from '@/types'

function serialize<T>(v: T): T {
  if (v === null || v === undefined) return v
  if (typeof v === 'object' && 'seconds' in (v as object) && typeof (v as Record<string,unknown>).seconds === 'number')
    return new Date((v as {seconds:number}).seconds * 1000).toISOString() as unknown as T
  if (typeof v === 'object' && typeof (v as Record<string,unknown>).toJSON === 'function')
    return (v as {toJSON:()=>T}).toJSON()
  if (Array.isArray(v)) return v.map(serialize) as unknown as T
  if (typeof v === 'object') {
    const r: Record<string,unknown> = {}
    for (const k of Object.keys(v as object)) r[k] = serialize((v as Record<string,unknown>)[k])
    return r as unknown as T
  }
  return v
}

async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const snap = await getDocs(query(collection(db, 'blogs'), where('slug','==',slug), limit(1)))
    if (snap.empty) return null
    return serialize({ id: snap.docs[0].id, ...snap.docs[0].data() }) as BlogPost
  } catch { return null }
}

async function getRelated(category: string, currentId: string): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(query(collection(db, 'blogs'), where('isPublished','==',true)))
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }) as BlogPost)
      .filter(p => p.id !== currentId)
      .sort((a, b) => {
        // Same category first, then by date
        const sameCat = (a.category === category ? 0 : 1) - (b.category === category ? 0 : 1)
        if (sameCat !== 0) return sameCat
        const ta = a.publishedAt ? new Date(a.publishedAt as string).getTime() : 0
        const tb = b.publishedAt ? new Date(b.publishedAt as string).getTime() : 0
        return tb - ta
      })
      .slice(0, 3)
  } catch { return [] }
}

export async function generateMetadata({ params }: { params: Promise<{slug:string}> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: 'Post Not Found | LockyDev Blog' }
  return {
    title: post.metaTitle || `${post.title} | LockyDev Blog`,
    description: post.metaDescription || post.excerpt?.slice(0,160) || '',
    openGraph: {
      title: post.title,
      description: post.excerpt || '',
      images: post.thumbnail ? [{ url: post.thumbnail }] : [],
      type: 'article',
    },
  }
}

export const dynamic = 'force-dynamic'

export default async function BlogPostPage({ params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const related = await getRelated(post.category, post.id)
  return <BlogPostClient post={post} related={related} />
}
