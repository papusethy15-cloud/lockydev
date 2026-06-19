import type { Metadata } from 'next'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { notFound } from 'next/navigation'
import { serialize } from '@/lib/serialize'
import ProductDetailClient from './ProductDetailClient'

export const dynamic = 'force-dynamic'

async function getProduct(slug: string) {
  try {
    const snap = await getDocs(
      query(collection(db, 'digital_products'), where('slug', '==', slug), limit(1))
    )
    if (snap.empty) return null
    return serialize({ id: snap.docs[0].id, ...snap.docs[0].data() })
  } catch { return null }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProduct(params.slug) as any
  if (!p) return { title: 'Product Not Found' }
  return {
    title: p.metaTitle || `${p.name} | LockyDev Store`,
    description: p.metaDescription || p.shortDescription,
    openGraph: {
      title: p.metaTitle || p.name,
      description: p.metaDescription || p.shortDescription,
      ...(p.ogImage || p.thumbnail ? { images: [{ url: p.ogImage || p.thumbnail }] } : {}),
    },
  }
}

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  // Get related products
  const relSnap = await getDocs(
    query(collection(db, 'digital_products'), where('isActive', '==', true), where('type', '==', (product as any).type), limit(4))
  )
  const related = relSnap.docs
    .map(d => serialize({ id: d.id, ...d.data() }))
    .filter((p: any) => p.id !== (product as any).id)
    .slice(0, 3)

  return <ProductDetailClient product={product as any} related={related as any[]} />
}
