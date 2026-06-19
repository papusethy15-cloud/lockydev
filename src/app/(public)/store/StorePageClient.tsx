'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Layout, Plug, Smartphone, Package, Star, Download,
  Search, ExternalLink, ShoppingCart, FileText, Zap, Filter,
  ArrowRight, CheckCircle2, Shield, RefreshCw,
} from 'lucide-react'
import { fadeUp, stagger, viewportOnce } from '@/lib/animations'
import { formatCurrency } from '@/lib/utils'

// ── Design tokens (matches globals.css CSS variables) ──────────────────────
const T = {
  primary:    '#6C63FF',
  secondary:  '#FF6584',
  success:    '#10B981',
  warning:    '#F59E0B',
  danger:     '#EF4444',
  bgPage:     '#0A0A14',
  bgSurface:  '#12121F',
  bgCard:     '#1A1A2E',
  bgHover:    '#1E1E35',
  border:     'rgba(255,255,255,0.08)',
  borderMd:   'rgba(255,255,255,0.12)',
  textPrimary:'#F1F1F1',
  textMuted:  '#8B8FA8',
  textFaint:  '#4A4D6A',
  gradient:   'linear-gradient(135deg,#6C63FF,#FF6584)',
  fontHead:   'var(--font-jakarta,"Plus Jakarta Sans",sans-serif)',
  fontBody:   'var(--font-inter,"Inter",sans-serif)',
}

type ProductType = 'theme' | 'plugin' | 'app' | 'template' | 'script' | 'other'

interface DigitalProduct {
  id: string; name: string; slug: string; type: ProductType
  shortDescription: string; description: string; thumbnail: string
  previewImages: string[]; demoUrl?: string
  price: number; salePrice?: number; currency: string
  isActive: boolean; isFeatured: boolean; tags: string[]
  techStack: string[]; version: string; lastUpdated: string
  downloadCount: number; rating: number; hasDocumentation: boolean
}

const TYPE_META: Record<ProductType, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  theme:    { label: 'Theme',    icon: <Layout size={13} />,     color: '#A78BFA', bg: 'rgba(167,139,250,0.12)' },
  plugin:   { label: 'Plugin',   icon: <Plug size={13} />,       color: '#60A5FA', bg: 'rgba(96,165,250,0.12)'  },
  app:      { label: 'App',      icon: <Smartphone size={13} />, color: '#34D399', bg: 'rgba(52,211,153,0.12)'  },
  template: { label: 'Template', icon: <Package size={13} />,    color: '#FBBF24', bg: 'rgba(251,191,36,0.12)'  },
  script:   { label: 'Script',   icon: <Zap size={13} />,        color: '#F472B6', bg: 'rgba(244,114,182,0.12)' },
  other:    { label: 'Other',    icon: <Package size={13} />,    color: '#94A3B8', bg: 'rgba(148,163,184,0.12)' },
}

const TYPE_FILTERS = [
  { value: '', label: 'All' },
  { value: 'theme',    label: 'Themes'    },
  { value: 'plugin',   label: 'Plugins'   },
  { value: 'app',      label: 'Apps'      },
  { value: 'template', label: 'Templates' },
  { value: 'script',   label: 'Scripts'   },
]

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ p, index }: { p: DigitalProduct; index: number }) {
  const [hovered, setHovered] = useState(false)
  const tm           = TYPE_META[p.type] || TYPE_META.other
  const displayPrice = p.salePrice && p.salePrice < p.price ? p.salePrice : p.price
  const hasDiscount  = p.salePrice && p.salePrice < p.price
  const discount     = hasDiscount ? Math.round(((p.price - p.salePrice!) / p.price) * 100) : 0

  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', flexDirection: 'column',
        borderRadius: 20, overflow: 'hidden',
        border: `1px solid ${hovered ? 'rgba(108,99,255,0.3)' : T.border}`,
        background: hovered ? 'rgba(108,99,255,0.04)' : T.bgCard,
        transition: 'all 0.25s ease',
      }}>
      {/* Thumbnail */}
      <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden', background: T.bgSurface }}>
        {p.thumbnail
          ? <img src={p.thumbnail} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: hovered ? 'scale(1.05)' : 'scale(1)', transition: 'transform 0.5s ease' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg,rgba(108,99,255,0.1),rgba(255,101,132,0.1))` }}>
              <Package size={40} color={T.textFaint} />
            </div>
        }
        {/* Badges */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
          {p.isFeatured && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: T.warning, color: '#000', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, fontFamily: T.fontHead }}>
              <Star size={8} fill="currentColor" /> Featured
            </span>
          )}
          {hasDiscount && (
            <span style={{ background: T.danger, color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20 }}>{discount}% OFF</span>
          )}
        </div>
        {/* Demo overlay */}
        {p.demoUrl && hovered && (
          <a href={p.demoUrl} target="_blank" rel="noopener noreferrer"
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', textDecoration: 'none' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#1a1a2e', fontSize: 13, fontWeight: 600, padding: '10px 20px', borderRadius: 12, fontFamily: T.fontHead }}>
              <ExternalLink size={14} /> Live Preview
            </span>
          </a>
        )}
      </div>

      {/* Body */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '18px 20px' }}>
        {/* Type + docs badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, color: tm.color, background: tm.bg, fontFamily: T.fontHead }}>
            {tm.icon} {tm.label}
          </span>
          {p.hasDocumentation && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#3B82F6', background: 'rgba(59,130,246,0.1)', padding: '3px 8px', borderRadius: 20 }}>
              <FileText size={9} /> Docs
            </span>
          )}
        </div>

        {/* Name */}
        <h3 style={{ fontFamily: T.fontHead, fontWeight: 700, fontSize: 15, color: hovered ? T.primary : T.textPrimary, marginBottom: 8, transition: 'color 0.2s', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {p.name}
        </h3>
        <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.6, flex: 1, marginBottom: 14, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {p.shortDescription}
        </p>

        {/* Tech stack */}
        {p.techStack?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {p.techStack.slice(0, 3).map(t => (
              <span key={t} style={{ fontSize: 10, color: T.textFaint, background: T.bgSurface, border: `1px solid ${T.border}`, padding: '2px 8px', borderRadius: 6 }}>{t}</span>
            ))}
            {p.techStack.length > 3 && <span style={{ fontSize: 10, color: T.textFaint }}>+{p.techStack.length - 3}</span>}
          </div>
        )}

        {/* Stats row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11, color: T.textFaint, marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${T.border}` }}>
          {p.rating > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: T.warning, fontWeight: 600 }}>
              <Star size={11} fill="currentColor" /> {p.rating.toFixed(1)}
            </span>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Download size={11} /> {p.downloadCount || 0}</span>
          <span>v{p.version}</span>
        </div>

        {/* Price + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 18, color: T.textPrimary, margin: 0 }}>
              {formatCurrency(displayPrice, p.currency)}
            </p>
            {hasDiscount && (
              <p style={{ fontSize: 11, color: T.textFaint, textDecoration: 'line-through', margin: '2px 0 0' }}>{formatCurrency(p.price, p.currency)}</p>
            )}
          </div>
          <Link href={`/store/${p.slug}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: T.primary, color: '#fff', fontSize: 12, fontWeight: 600, padding: '8px 16px', borderRadius: 12, textDecoration: 'none', fontFamily: T.fontHead, transition: 'opacity 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
            <ShoppingCart size={13} /> Buy Now
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

// ── Featured hero card ────────────────────────────────────────────────────────
function FeaturedCard({ p }: { p: DigitalProduct }) {
  const tm           = TYPE_META[p.type] || TYPE_META.other
  const displayPrice = p.salePrice && p.salePrice < p.price ? p.salePrice : p.price

  return (
    <motion.div variants={fadeUp}
      style={{
        position: 'relative', overflow: 'hidden', borderRadius: 24,
        border: '1px solid rgba(108,99,255,0.25)',
        background: 'linear-gradient(135deg,rgba(108,99,255,0.1),rgba(26,26,46,0.8),rgba(255,101,132,0.06))',
        padding: '28px 32px', display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap',
      }}>
      {/* Glow orb */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 240, height: 240, background: 'radial-gradient(circle,rgba(108,99,255,0.15),transparent 70%)', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
      {/* Thumbnail */}
      {p.thumbnail && (
        <div style={{ width: 240, flexShrink: 0, borderRadius: 16, overflow: 'hidden', aspectRatio: '16/10' }}>
          <img src={p.thumbnail} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20, flex: 1, minWidth: 240, position: 'relative' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: T.warning, color: '#000', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, fontFamily: T.fontHead }}>
              <Star size={9} fill="currentColor" /> Featured
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, color: tm.color, background: tm.bg }}>
              {tm.icon} {tm.label}
            </span>
          </div>
          <h3 style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 22, color: T.textPrimary, margin: '0 0 8px' }}>{p.name}</h3>
          <p style={{ color: T.textMuted, fontSize: 14, lineHeight: 1.65, marginBottom: 16, maxWidth: 400 }}>{p.shortDescription}</p>
          {p.techStack?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {p.techStack.slice(0, 5).map(t => (
                <span key={t} style={{ fontSize: 11, color: T.textFaint, background: T.bgCard, border: `1px solid ${T.border}`, padding: '3px 10px', borderRadius: 8 }}>{t}</span>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 28, color: T.textPrimary, margin: 0 }}>{formatCurrency(displayPrice, p.currency)}</p>
            {p.salePrice && p.salePrice < p.price && (
              <p style={{ fontSize: 13, color: T.textFaint, textDecoration: 'line-through', margin: '2px 0 0' }}>{formatCurrency(p.price, p.currency)}</p>
            )}
          </div>
          <Link href={`/store/${p.slug}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: T.primary, color: '#fff', fontFamily: T.fontHead, fontWeight: 600, fontSize: 14, padding: '12px 24px', borderRadius: 14, textDecoration: 'none', boxShadow: '0 8px 24px rgba(108,99,255,0.3)' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
            <ShoppingCart size={15} /> Buy Now <ArrowRight size={14} />
          </Link>
          {p.demoUrl && (
            <a href={p.demoUrl} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: T.textMuted, border: `1px solid ${T.border}`, padding: '11px 16px', borderRadius: 14, textDecoration: 'none' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(108,99,255,0.4)'; e.currentTarget.style.color = T.primary }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.textMuted }}>
              <ExternalLink size={13} /> Preview
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ── Main Store Page ───────────────────────────────────────────────────────────
export default function StorePageClient({ products }: { products: DigitalProduct[] }) {
  const [search,     setSearch]     = useState('')
  const [filterType, setFilterType] = useState('')

  const featured = useMemo(() => products.filter(p => p.isFeatured).slice(0, 3), [products])
  const filtered = useMemo(() =>
    products.filter(p => {
      const q = search.toLowerCase()
      const matchSearch = !search ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.tags?.some((t: string) => t.toLowerCase().includes(q)) ||
        p.techStack?.some((t: string) => t.toLowerCase().includes(q))
      const matchType = !filterType || p.type === filterType
      return matchSearch && matchType
    }),
  [products, search, filterType])

  const totalDownloads = products.reduce((a, p) => a + (p.downloadCount || 0), 0)
  const docsCount      = products.filter(p => p.hasDocumentation).length

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section style={{ padding: '7rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        {/* Background glows */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '56rem', height: '28rem', background: 'radial-gradient(ellipse,rgba(108,99,255,0.12) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '5rem', left: '20%', width: '20rem', height: '20rem', background: 'radial-gradient(circle,rgba(255,101,132,0.06),transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '3rem', right: '20%', width: '18rem', height: '18rem', background: 'radial-gradient(circle,rgba(108,99,255,0.07),transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

        <div className="container" style={{ maxWidth: '60rem', textAlign: 'center', position: 'relative' }}>
          <motion.div variants={stagger} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>

            {/* Eyebrow */}
            <motion.div variants={fadeUp}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(108,99,255,0.12)', border: '1px solid rgba(108,99,255,0.25)', color: T.primary, fontSize: 13, fontWeight: 600, padding: '8px 18px', borderRadius: 99, fontFamily: T.fontHead }}>
              <ShoppingCart size={14} /> Digital Products Store
            </motion.div>

            {/* Heading */}
            <motion.h1 variants={fadeUp}
              style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 'clamp(2.5rem,7vw,4.5rem)', lineHeight: 1.08, letterSpacing: '-0.03em', margin: 0 }}>
              <span style={{ color: T.textPrimary }}>Premium Themes,</span><br />
              <span style={{ background: T.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Plugins &amp; Apps</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p variants={fadeUp}
              style={{ color: T.textMuted, fontSize: 'clamp(1rem,2.5vw,1.125rem)', lineHeight: 1.75, maxWidth: '38rem', margin: 0 }}>
              Professional-grade digital products built by LockyDev. Every purchase includes full documentation, version updates, and priority support.
            </motion.p>

            {/* Stats bar */}
            <motion.div variants={fadeUp}
              style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2.5rem', padding: '1.5rem 2.5rem', borderRadius: 20, background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.border}`, backdropFilter: 'blur(12px)' }}>
              {[
                { label: 'Products',    value: String(products.length)   },
                { label: 'Downloads',   value: String(totalDownloads)     },
                { label: 'With Docs',   value: String(docsCount)          },
                { label: 'Avg. Rating', value: '4.9★'                     },
              ].map((s, i) => (
                <div key={s.label} style={{ textAlign: 'center', position: 'relative' }}>
                  {i > 0 && <div style={{ position: 'absolute', left: '-1.25rem', top: '50%', transform: 'translateY(-50%)', width: 1, height: 32, background: T.border }} />}
                  <p style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 24, color: T.primary, margin: 0 }}>{s.value}</p>
                  <p style={{ fontSize: 11, color: T.textFaint, margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Featured products ─────────────────────────────────────── */}
      {featured.length > 0 && (
        <section style={{ padding: '0 0 3rem' }}>
          <div className="container">
            <motion.div variants={stagger} initial="hidden" whileInView="visible" {...viewportOnce} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <motion.h2 variants={fadeUp} style={{ fontFamily: T.fontHead, fontWeight: 700, fontSize: 20, color: T.textPrimary, margin: 0 }}>⭐ Featured Products</motion.h2>
              {featured.map(p => <FeaturedCard key={p.id} p={p} />)}
            </motion.div>
          </div>
        </section>
      )}

      {/* ── Filter & Search ───────────────────────────────────────── */}
      <section style={{ padding: '0 0 1.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
              <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: T.textFaint, pointerEvents: 'none' }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search products, tech stack…"
                style={{ width: '100%', background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 14, padding: '10px 14px 10px 40px', fontSize: 13, color: T.textPrimary, outline: 'none', fontFamily: T.fontBody, boxSizing: 'border-box' }}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(108,99,255,0.4)'}
                onBlur={e => e.currentTarget.style.borderColor = T.border}
              />
            </div>
            {/* Type filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Filter size={13} color={T.textFaint} />
              {TYPE_FILTERS.map(f => (
                <button key={f.value} onClick={() => setFilterType(f.value)}
                  style={{
                    padding: '7px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', border: 'none', fontFamily: T.fontHead, transition: 'all 0.15s',
                    background: filterType === f.value ? T.primary : T.bgCard,
                    color: filterType === f.value ? '#fff' : T.textMuted,
                    outline: filterType === f.value ? 'none' : `1px solid ${T.border}`,
                  }}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Products grid ─────────────────────────────────────────── */}
      <section style={{ padding: '0 0 5rem' }}>
        <div className="container">
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '6rem 0' }}>
              <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Package size={32} color={T.primary} />
              </div>
              <p style={{ fontFamily: T.fontHead, fontWeight: 700, fontSize: 20, color: T.textPrimary, margin: '0 0 8px' }}>No products found</p>
              <p style={{ color: T.textFaint, fontSize: 14, margin: 0 }}>Try a different search or filter</p>
              {(search || filterType) && (
                <button onClick={() => { setSearch(''); setFilterType('') }}
                  style={{ marginTop: 16, background: 'none', border: 'none', color: T.primary, fontSize: 14, cursor: 'pointer', textDecoration: 'underline', fontFamily: T.fontBody }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <p style={{ color: T.textFaint, fontSize: 13, marginBottom: 24 }}>
                {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                {filterType ? ` · ${TYPE_META[filterType as ProductType]?.label}s` : ''}
                {search ? ` matching "${search}"` : ''}
              </p>
              <motion.div variants={stagger} initial="hidden" whileInView="visible" {...viewportOnce}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 }}>
                {filtered.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
              </motion.div>
            </>
          )}
        </div>
      </section>

      {/* ── Why Buy ───────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', borderTop: `1px solid ${T.border}`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,transparent,rgba(108,99,255,0.04),transparent)', pointerEvents: 'none' }} />
        <div className="container" style={{ maxWidth: '56rem', position: 'relative' }}>
          <motion.div variants={stagger} initial="hidden" whileInView="visible" {...viewportOnce}>
            <motion.div variants={fadeUp} style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 'clamp(1.8rem,4vw,2.5rem)', color: T.textPrimary, margin: '0 0 10px', letterSpacing: '-0.02em' }}>Why Buy From LockyDev?</h2>
              <p style={{ color: T.textMuted, fontSize: 15, margin: 0 }}>Everything you need, included from day one</p>
            </motion.div>
            <motion.div variants={stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 20 }}>
              {[
                { icon: <FileText size={22} color={T.primary} />, title: 'Full Documentation', desc: 'Step-by-step installation guides, API references, video walkthroughs — all accessible in your client dashboard after purchase.' },
                { icon: <RefreshCw size={22} color={T.primary} />, title: 'Free Updates Forever', desc: 'Products are actively maintained. Bug fixes, new features, and compatibility updates delivered at no extra cost.' },
                { icon: <Shield size={22} color={T.primary} />, title: 'Commercial License', desc: 'Use in your client projects, startups, or SaaS. One purchase covers unlimited personal and commercial use.' },
              ].map((f, i) => (
                <motion.div key={f.title} variants={fadeUp} custom={i}
                  style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 20, padding: '28px 24px', textAlign: 'center', transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(108,99,255,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = T.border}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>{f.icon}</div>
                  <h3 style={{ fontFamily: T.fontHead, fontWeight: 700, fontSize: 16, color: T.textPrimary, margin: '0 0 10px' }}>{f.title}</h3>
                  <p style={{ color: T.textFaint, fontSize: 13, lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section style={{ padding: '0 0 5rem' }}>
        <div className="container" style={{ maxWidth: '44rem' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" {...viewportOnce}
            style={{ textAlign: 'center', background: 'linear-gradient(135deg,rgba(108,99,255,0.12),rgba(26,26,46,0.9),rgba(255,101,132,0.08))', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 28, padding: '3.5rem 2.5rem' }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={24} color={T.primary} />
            </div>
            <h2 style={{ fontFamily: T.fontHead, fontWeight: 800, fontSize: 'clamp(1.4rem,4vw,1.875rem)', color: T.textPrimary, margin: '0 0 12px', letterSpacing: '-0.02em' }}>Need a custom solution?</h2>
            <p style={{ color: T.textMuted, fontSize: 14, margin: '0 0 24px', lineHeight: 1.65 }}>
              Browse our service packages for fully custom websites, apps, and web solutions tailored to your business.
            </p>
            <Link href="/packages"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: T.primary, color: '#fff', fontFamily: T.fontHead, fontWeight: 600, fontSize: 14, padding: '13px 28px', borderRadius: 14, textDecoration: 'none', boxShadow: '0 8px 24px rgba(108,99,255,0.35)' }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
              View Service Packages <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
