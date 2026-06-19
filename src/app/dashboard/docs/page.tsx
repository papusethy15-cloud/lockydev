'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  FileText, ChevronRight, Search, BookOpen, Download, ExternalLink,
  Layout, Plug, Smartphone, Package, Zap, Star, Lock, Store,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientOrders } from '@/lib/firestore'
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Order } from '@/types'

// ── Types ────────────────────────────────────────────────────────────────────

interface DigitalProduct {
  id: string; name: string; slug: string; type: string
  shortDescription: string; thumbnail: string; version: string
  lastUpdated: string; hasDocumentation: boolean
  documentationTitle?: string; documentationContent?: string
  tags: string[]; techStack: string[]
}

interface PurchasedDoc {
  product: DigitalProduct
  purchasedAt: string
  orderId: string
  invoiceNumber: string
}

// ── Type icons ───────────────────────────────────────────────────────────────

const TYPE_ICON: Record<string, React.ReactNode> = {
  theme:    <Layout size={16} />,
  plugin:   <Plug size={16} />,
  app:      <Smartphone size={16} />,
  template: <Package size={16} />,
  script:   <Zap size={16} />,
  other:    <Package size={16} />,
}
const TYPE_COLOR: Record<string, string> = {
  theme: '#A78BFA', plugin: '#60A5FA', app: '#34D399',
  template: '#FBBF24', script: '#F472B6', other: '#94A3B8',
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function Sk({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
}

// ── Doc reader modal ──────────────────────────────────────────────────────────
function DocReader({ doc: purchased, onClose }: { doc: PurchasedDoc; onClose: () => void }) {
  const p = purchased.product
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      padding: '24px 16px', overflowY: 'auto',
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{
        width: '100%', maxWidth: 800,
        background: 'var(--bg-card)', borderRadius: 20,
        border: '1px solid rgba(255,255,255,0.08)',
        overflow: 'hidden', marginTop: 24, marginBottom: 24,
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {p.thumbnail && (
              <img src={p.thumbnail} alt={p.name} style={{ width: 48, height: 36, borderRadius: 8, objectFit: 'cover' }} />
            )}
            <div>
              <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: 0 }}>
                {p.documentationTitle || `${p.name} — Documentation`}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: '3px 0 0' }}>
                v{p.version} · Purchased on {new Date(purchased.purchasedAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{
            padding: '6px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
            background: 'transparent', color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Close
          </button>
        </div>

        {/* Tech stack */}
        {p.techStack?.length > 0 && (
          <div style={{ padding: '12px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {p.techStack.map((t: string) => (
              <span key={t} style={{
                fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                background: 'rgba(108,99,255,0.1)', color: '#6C63FF', border: '1px solid rgba(108,99,255,0.2)',
              }}>{t}</span>
            ))}
          </div>
        )}

        {/* Documentation content */}
        <div style={{ padding: '32px 24px' }}>
          {p.documentationContent ? (
            <div
              className="prose prose-invert prose-sm max-w-none"
              style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}
              dangerouslySetInnerHTML={{ __html: p.documentationContent }}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
              <FileText size={48} style={{ color: 'var(--text-faint)', margin: '0 auto 16px' }} />
              <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>
                Documentation Coming Soon
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                We're preparing detailed documentation for this product. Contact support for help.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Product card ─────────────────────────────────────────────────────────────
function DocCard({ purchased, onRead }: { purchased: PurchasedDoc; onRead: () => void }) {
  const p     = purchased.product
  const color = TYPE_COLOR[p.type] || '#94A3B8'
  const icon  = TYPE_ICON[p.type]  || <Package size={16} />

  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 20, overflow: 'hidden',
    }}>
      {/* Thumbnail */}
      {p.thumbnail && (
        <div style={{ width: '100%', height: 140, overflow: 'hidden', background: 'var(--bg-surface)' }}>
          <img src={p.thumbnail} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      <div style={{ padding: '16px 18px' }}>
        {/* Type badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
            background: `${color}18`, color,
          }}>
            {icon} {p.type.charAt(0).toUpperCase() + p.type.slice(1)}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>v{p.version}</span>
        </div>

        {/* Name */}
        <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', margin: '0 0 6px' }}>
          {p.name}
        </p>
        <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: '0 0 14px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {p.shortDescription}
        </p>

        {/* Tags */}
        {p.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {p.tags.slice(0, 3).map((t: string) => (
              <span key={t} style={{ fontSize: 10, color: 'var(--text-faint)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: 6 }}>{t}</span>
            ))}
          </div>
        )}

        {/* Meta */}
        <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-faint)', marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span>Purchased: {new Date(purchased.purchasedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          {p.lastUpdated && <span>Updated: {new Date(p.lastUpdated).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>}
        </div>

        {/* CTA */}
        {p.hasDocumentation ? (
          <button onClick={onRead} style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '9px 0', borderRadius: 12, background: 'rgba(108,99,255,0.12)',
            border: '1px solid rgba(108,99,255,0.25)', color: '#6C63FF',
            fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,99,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(108,99,255,0.12)'}>
            <BookOpen size={14} /> Read Documentation
          </button>
        ) : (
          <div style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '9px 0', borderRadius: 12, background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-faint)', fontSize: 12,
          }}>
            <Lock size={12} /> No documentation for this product
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DocsPage() {
  const { user } = useAuth()
  const [docs,     setDocs]     = useState<PurchasedDoc[]>([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [reading,  setReading]  = useState<PurchasedDoc | null>(null)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        // 1. Get all paid client orders
        const ordersSnap = await getDocs(
          query(collection(db, 'orders'), where('userId', '==', user.uid), where('paymentStatus', '==', 'paid'))
        )
        const orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order & { productId?: string; isDigitalProduct?: boolean }))

        // 2. For each order that is a digital product, fetch the product doc
        const purchasedDocs: PurchasedDoc[] = []
        const seen = new Set<string>()  // deduplicate by productId

        for (const order of orders) {
          // Support both: new orders (productId field) and legacy (isDigitalProduct flag + packageId)
          const lookupId = (order as any).productId || ((order as any).isDigitalProduct ? order.packageId : null)
          if (!lookupId || seen.has(lookupId)) continue
          try {
            const prodSnap = await getDoc(doc(db, 'digital_products', lookupId))
            if (prodSnap.exists()) {
              seen.add(lookupId)
              const p = { id: prodSnap.id, ...prodSnap.data() } as DigitalProduct
              purchasedDocs.push({
                product:       p,
                purchasedAt:   (order.createdAt as any)?.toDate?.()?.toISOString() || new Date().toISOString(),
                orderId:       order.id,
                invoiceNumber: order.invoiceNumber,
              })
            }
          } catch { /* product not found — skip */ }
        }
        setDocs(purchasedDocs)
      } catch (e) {
        console.error('DocsPage load error:', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const filtered = docs.filter(d => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      d.product.name.toLowerCase().includes(q) ||
      d.product.shortDescription.toLowerCase().includes(q) ||
      d.product.tags?.some((t: string) => t.toLowerCase().includes(q)) ||
      d.product.techStack?.some((t: string) => t.toLowerCase().includes(q))
    )
  })

  return (
    <>
      {reading && <DocReader doc={reading} onClose={() => setReading(null)} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>
              My Documentation
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
              {loading ? 'Loading…' : `${docs.length} product${docs.length !== 1 ? 's' : ''} with documentation access`}
            </p>
          </div>
          {/* Search */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search docs…"
              style={{ padding: '9px 14px 9px 36px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 220, fontFamily: 'inherit' }} />
          </div>
        </div>

        {/* Info banner */}
        <div style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(108,99,255,0.08)', border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <FileText size={18} style={{ color: '#6C63FF', flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Documentation Access</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0', lineHeight: 1.5 }}>
              Documentation is available for all purchased digital products (themes, plugins, apps). 
              <Link href="/store" style={{ color: '#6C63FF', marginLeft: 4, textDecoration: 'none', fontWeight: 600 }}>Browse the store →</Link>
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
                <Sk w="100%" h={140} />
                <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Sk w="60%" h={18} /><Sk w="100%" /><Sk w="80%" />
                </div>
              </div>
            ))}
          </div>
        ) : docs.length === 0 ? (
          <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '64px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <BookOpen size={28} style={{ color: '#6C63FF' }} />
            </div>
            <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>No Documentation Yet</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 20px', maxWidth: 300, lineHeight: 1.5 }}>
              Purchase themes, plugins, or app templates from our store to get access to their documentation here.
            </p>
            <Link href="/store" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', borderRadius: 12,
              background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)',
              color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none',
            }}>
              Browse Digital Store
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <p style={{ color: 'var(--text-muted)' }}>No results for "{search}"</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {filtered.map(d => (
              <DocCard key={`${d.orderId}-${d.product.id}`} purchased={d} onRead={() => setReading(d)} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
