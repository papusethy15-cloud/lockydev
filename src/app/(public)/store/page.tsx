import type { Metadata } from 'next'
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import StorePageClient from './StorePageClient'
import { serialize } from '@/lib/serialize'

export const metadata: Metadata = {
  title: 'Digital Store — Themes, Plugins & Apps | LockyDev',
  description:
    'Download premium website themes, plugins, app templates and scripts built by LockyDev. Professional-grade digital products with full documentation.',
}

export const dynamic = 'force-dynamic'

async function getProducts() {
  try {
    const snap = await getDocs(
      query(collection(db, 'digital_products'), where('isActive', '==', true))
    )
    return snap.docs
      .map(d => serialize({ id: d.id, ...d.data() }))
      .sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch { return [] }
}

export default async function StorePage() {
  const products = await getProducts()
  return <StorePageClient products={products as any[]} />
}
