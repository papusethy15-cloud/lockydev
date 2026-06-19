'use client'
import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, Check, MessageCircle, ShoppingCart,
  Clock, RefreshCw, Tag, ArrowRight, Star, Shield,
  ChevronDown, ZoomIn, X, Play, Globe, Code2,
  Smartphone, Search, Settings, Cpu, CheckCircle2,
  AlertCircle, Layers,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { useAuth } from '@/hooks/useAuth'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import { formatCurrency, cloudImg } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { Package, PackageElement } from '@/types'

// ── Category colours ──────────────────────────────────────────────────────────
const CAT: Record<string, { label: string; icon: React.FC<{ size?: number; style?: React.CSSProperties }>; color: string }> = {
  website:     { label: 'Website',     icon: Globe,       color: '#6C63FF' },
  webapp:      { label: 'Web App',     icon: Code2,       color: '#FF6584' },
  mobileapp:   { label: 'Mobile App',  icon: Smartphone,  color: '#10B981' },
  seo:         { label: 'SEO',         icon: Search,      color: '#F59E0B' },
  maintenance: { label: 'Maintenance', icon: Settings,    color: '#3B82F6' },
  uiux:        { label: 'UI/UX',       icon: Cpu,         color: '#EC4899' },
}

// ── Resolve active price based on billing type ────────────────────────────────
function resolvePrice(pkg: Package, billing: BillingOpt) {
  const base       = pkg.pricing?.basePrice        ?? 0
  const discounted = pkg.pricing?.discountedPrice   ?? 0
  const monthly    = pkg.subscriptionPricing?.monthly ?? 0
  const yearly     = pkg.subscriptionPricing?.yearly  ?? 0
  const type       = pkg.pricingType

  if (type === 'onetime')
    return { price: discounted > 0 ? discounted : base, period: '', original: discounted > 0 ? base : 0 }
  if (type === 'subscription') {
    if (billing === 'yearly' && yearly > 0)
      return { price: yearly, period: '/yr', original: monthly * 12 }
    return { price: monthly, period: '/mo', original: 0 }
  }
  // both
  if (billing === 'onetime')
    return { price: discounted > 0 ? discounted : base, period: '', original: discounted > 0 ? base : 0 }
  if (billing === 'yearly' && yearly > 0)
    return { price: yearly, period: '/yr', original: monthly * 12 }
  return { price: monthly, period: '/mo', original: 0 }
}

type BillingOpt = 'onetime' | 'monthly' | 'yearly'

// ── Lightbox for gallery ──────────────────────────────────────────────────────
function Lightbox({ images, index, onClose }: { images: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index)
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setCur(c => (c + 1) % images.length)
      if (e.key === 'ArrowLeft')  setCur(c => (c - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [images.length, onClose])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={onClose}
    >
      <button onClick={onClose} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
        <X size={18} />
      </button>
      <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '80vh', width: '100%', aspectRatio: '16/9' }} onClick={e => e.stopPropagation()}>
        <Image src={images[cur]} alt={`Gallery ${cur + 1}`} fill style={{ objectFit: 'contain' }} />
      </div>
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
          {images.map((_, i) => (
            <button key={i} onClick={e => { e.stopPropagation(); setCur(i) }}
              style={{ width: i === cur ? '1.75rem' : '0.5rem', height: '0.5rem', borderRadius: '999px', background: i === cur ? '#6C63FF' : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

// ── Element row ───────────────────────────────────────────────────────────────
function ElementRow({
  el, selected, onToggle, color,
}: {
  el: PackageElement
  selected: boolean
  onToggle: () => void
  color: string
}) {
  const renewalLabel = el.renewalPeriod === 'none' ? '' : el.renewalPeriod === 'monthly' ? '/mo' : '/yr'

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', padding: '0.875rem 1rem', background: selected ? `${color}08` : 'rgba(255,255,255,0.02)', border: `1px solid ${selected ? color + '30' : 'rgba(255,255,255,0.07)'}`, borderRadius: '12px', transition: 'all 0.2s' }}>
      {el.isOptional ? (
        <button onClick={onToggle} style={{ width: '1.25rem', height: '1.25rem', borderRadius: '5px', background: selected ? `linear-gradient(135deg,${color},${color}88)` : 'rgba(255,255,255,0.04)', border: `1px solid ${selected ? 'transparent' : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, marginTop: '0.15rem', transition: 'all 0.2s' }}>
          {selected && <Check size={9} style={{ color: '#fff' }} />}
        </button>
      ) : (
        <div style={{ width: '1.25rem', height: '1.25rem', borderRadius: '5px', background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.15rem' }}>
          <Check size={9} style={{ color }} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', color: '#F1F1F1' }}>{el.name}</span>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: el.isOptional && !selected ? '#4A4D6A' : '#F1F1F1' }}>
              {el.price > 0 ? formatCurrency(el.price) : 'Included'}
            </span>
            {el.renewal > 0 && (
              <span style={{ display: 'block', fontSize: '0.7rem', color: '#4A4D6A' }}>
                +{formatCurrency(el.renewal)}{renewalLabel} renewal
              </span>
            )}
          </div>
        </div>
        {el.description && (
          <p style={{ fontSize: '0.75rem', color: '#8B8FA8', margin: '0.2rem 0 0', lineHeight: 1.5 }}>{el.description}</p>
        )}
        {el.isOptional && (
          <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#4A4D6A', marginTop: '0.25rem', display: 'inline-block' }}>Optional add-on</span>
        )}
      </div>
    </div>
  )
}

// ── Related card ──────────────────────────────────────────────────────────────
function RelatedCard({ pkg }: { pkg: Package }) {
  const cfg = CAT[pkg.category] || CAT.website
  const price = pkg.pricing?.discountedPrice || pkg.pricing?.basePrice || pkg.subscriptionPricing?.monthly || 0
  return (
    <Link href={`/packages/${pkg.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
      <motion.div
        whileHover={{ y: -4, borderColor: `${cfg.color}30`, transition: { duration: 0.2 } }}
        style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden' }}
      >
        <div style={{ position: 'relative', aspectRatio: '16/9', background: `${cfg.color}10` }}>
          {pkg.thumbnail
            ? <Image src={cloudImg.thumbnail(pkg.thumbnail)} alt={pkg.name} fill style={{ objectFit: 'cover' }} sizes="(max-width:768px) 100vw,33vw" />
            : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><cfg.icon size={28} style={{ color: cfg.color, opacity: 0.35 }} /></div>
          }
        </div>
        <div style={{ padding: '1rem 1.125rem' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 600, color: cfg.color, display: 'block', marginBottom: '0.3rem' }}>{cfg.label}</span>
          <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9rem', color: '#F1F1F1', margin: '0 0 0.375rem' }}>{pkg.name}</p>
          {price > 0 && <p style={{ fontSize: '0.8rem', color: '#8B8FA8', margin: 0 }}>from {formatCurrency(price)}</p>}
        </div>
      </motion.div>
    </Link>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function PackageDetailClient({
  pkg, related,
}: {
  pkg: Package
  related: Package[]
}) {
  const router = useRouter()
  const { user, loading } = useAuth()
  const cfg    = CAT[pkg.category] || CAT.website
  const config = useSiteConfig()

  // Billing selection — only show options that exist
  const hasOnetime = pkg.pricingType === 'onetime' || pkg.pricingType === 'both'
  const hasMonthly = (pkg.pricingType === 'subscription' || pkg.pricingType === 'both') && (pkg.subscriptionPricing?.monthly || 0) > 0
  const hasYearly  = (pkg.pricingType === 'subscription' || pkg.pricingType === 'both') && (pkg.subscriptionPricing?.yearly  || 0) > 0

  const defaultBilling: BillingOpt = hasOnetime ? 'onetime' : hasMonthly ? 'monthly' : 'yearly'
  const [billing, setBilling] = useState<BillingOpt>(defaultBilling)

  // Optional elements selection
  const [selectedOptional, setSelectedOptional] = useState<Set<string>>(new Set())
  function toggleOptional(id: string) {
    setSelectedOptional(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // Gallery lightbox
  const allImages = [pkg.thumbnail, ...(pkg.gallery || [])].filter(Boolean) as string[]
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  // Elements breakdown expanded
  const [showElements, setShowElements] = useState(false)

  // Price calculation
  const { price, period, original } = resolvePrice(pkg, billing)
  const requiredElements  = (pkg.elements || []).filter(e => !e.isOptional)
  const optionalElements  = (pkg.elements || []).filter(e => e.isOptional)
  const selectedOptionals = optionalElements.filter(e => selectedOptional.has(e.id))
  const optionalTotal     = selectedOptionals.reduce((s, e) => s + e.price, 0)
  const subtotal          = price + optionalTotal
  const tax               = Math.round(subtotal * 0.18)
  const total             = subtotal + tax
  const savings           = original > 0 ? original - price : 0
  const savingsPct        = original > 0 ? Math.round((savings / original) * 100) : 0

  const waHref = waLink(config.whatsapp, WA_MESSAGES.packageEnquiry(config.companyName, pkg.name))

  return (
    <>
      {/* ── Lightbox ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <Lightbox images={allImages} index={lightboxIdx} onClose={() => setLightboxIdx(null)} />
        )}
      </AnimatePresence>

      {/* ── BREADCRUMB ──────────────────────────────────────────────── */}
      <section style={{ padding: '1.5rem 0 0' }}>
        <div className="container">
          <motion.nav variants={fadeUp} initial="hidden" animate="visible"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', flexWrap: 'wrap' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} />
            <Link href="/packages" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Packages</Link>
            <ChevronRight size={12} />
            <span style={{ color: '#F1F1F1' }}>{pkg.name}</span>
          </motion.nav>
        </div>
      </section>

      {/* ── HERO SECTION ────────────────────────────────────────────── */}
      <section style={{ padding: '2.5rem 0 4rem', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '-10rem', right: '-8rem', width: '38rem', height: '38rem', borderRadius: '50%', background: `radial-gradient(circle,${cfg.color}12 0%,transparent 65%)`, pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="pkg-detail-grid">

            {/* ── LEFT COLUMN ─────────────────────────────────────── */}
            <div style={{ minWidth: 0 }}>
              <motion.div variants={stagger} initial="hidden" animate="visible">
                {/* Category + badges */}
                <motion.div variants={fadeUp} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.3rem 0.875rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                    <cfg.icon size={13} />{cfg.label}
                  </span>
                  {pkg.isFeatured && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.875rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff' }}>
                      <Star size={11} fill="white" /> Most Popular
                    </span>
                  )}
                </motion.div>

                {/* Title */}
                <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(1.875rem,5vw,3rem)', lineHeight: 1.1, letterSpacing: '-0.025em', color: '#F1F1F1', marginBottom: '1.25rem' }}>
                  {pkg.name}
                </motion.h1>

                {/* Short desc */}
                {pkg.shortDescription && (
                  <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2vw,1.125rem)', lineHeight: 1.75, marginBottom: '1.75rem', maxWidth: '38rem' }}>
                    {pkg.shortDescription}
                  </motion.p>
                )}

                {/* Meta strip */}
                <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', paddingBottom: '1.75rem', borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: '2rem' }}>
                  {[
                    { icon: <Clock size={14} style={{ color: cfg.color }} />,         label: `${pkg.deliveryDays} day delivery`    },
                    { icon: <RefreshCw size={14} style={{ color: '#10B981' }} />,     label: `${pkg.revisions} revision${pkg.revisions !== 1 ? 's' : ''}` },
                    { icon: <Shield size={14} style={{ color: '#F59E0B' }} />,        label: 'Post-launch support'                  },
                    { icon: <CheckCircle2 size={14} style={{ color: '#3B82F6' }} />,  label: 'Lighthouse 90+'                       },
                  ].map(({ icon, label }) => (
                    <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                      {icon}{label}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ── Hero image ────────────────────────────────────── */}
              {pkg.thumbnail && (
                <motion.div variants={fadeUp} initial="hidden" animate="visible"
                  style={{ borderRadius: '20px', overflow: 'hidden', aspectRatio: '16/9', position: 'relative', marginBottom: '2rem', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.08)' }}
                  onClick={() => setLightboxIdx(0)}
                >
                  <Image src={cloudImg.hero(pkg.thumbnail)} alt={pkg.name} fill style={{ objectFit: 'cover', objectPosition: 'top' }} priority sizes="(max-width:1023px) 100vw, 65vw" />
                  <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', width: '2rem', height: '2rem', borderRadius: '8px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ZoomIn size={14} style={{ color: '#fff' }} />
                  </div>
                </motion.div>
              )}

              {/* ── Gallery ───────────────────────────────────────── */}
              {pkg.gallery?.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem', marginBottom: '2.5rem' }}>
                  {pkg.gallery.slice(0, 6).map((img, i) => (
                    <div key={i} style={{ borderRadius: '12px', overflow: 'hidden', aspectRatio: '16/10', position: 'relative', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.07)' }}
                      onClick={() => setLightboxIdx(i + 1)}>
                      <Image src={cloudImg.gallery(img)} alt={`${pkg.name} screenshot ${i + 1}`} fill style={{ objectFit: 'cover', objectPosition: 'top' }} sizes="33vw" />
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.3)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0)' }}>
                        <ZoomIn size={20} style={{ color: '#fff', opacity: 0, transition: 'opacity 0.2s' }} className="gallery-zoom-icon" />
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* ── Video ─────────────────────────────────────────── */}
              {pkg.videoUrl && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.25rem', color: '#F1F1F1', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Play size={16} style={{ color: cfg.color }} /> Demo Video
                  </h2>
                  <div style={{ borderRadius: '16px', overflow: 'hidden', aspectRatio: '16/9', background: '#12121F' }}>
                    <iframe src={pkg.videoUrl} style={{ width: '100%', height: '100%', border: 'none' }} allowFullScreen />
                  </div>
                </motion.div>
              )}

              {/* ── Full description ──────────────────────────────── */}
              {pkg.description && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.25rem', color: '#F1F1F1', marginBottom: '1.125rem' }}>About This Package</h2>
                  <div className="rich-text" dangerouslySetInnerHTML={{ __html: pkg.description }} />
                </motion.div>
              )}

              {/* ── Features ──────────────────────────────────────── */}
              {pkg.features?.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.25rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Check size={18} style={{ color: '#10B981' }} /> What&apos;s Included
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.625rem 2rem' }} className="features-grid">
                    {pkg.features.map((f, i) => (
                      <motion.div key={i} variants={fadeUp}
                        style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.875rem', color: '#8B8FA8', lineHeight: 1.55 }}>
                        <CheckCircle2 size={14} style={{ color: '#10B981', flexShrink: 0, marginTop: '0.15rem' }} />
                        {f}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ── Tech Stack ────────────────────────────────────── */}
              {pkg.techStack?.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.25rem', color: '#F1F1F1', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Tag size={16} style={{ color: cfg.color }} /> Tech Stack
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
                    {pkg.techStack.map(t => (
                      <span key={t} style={{ padding: '0.4rem 1rem', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500, background: `${cfg.color}10`, border: `1px solid ${cfg.color}25`, color: '#8B8FA8' }}>{t}</span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ── Element breakdown (expandable) ────────────────── */}
              {pkg.elements?.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '2.5rem' }}>
                  <button onClick={() => setShowElements(v => !v)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '1rem 1.25rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: showElements ? '14px 14px 0 0' : '14px', cursor: 'pointer', gap: '0.75rem' }}>
                    <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Layers size={16} style={{ color: cfg.color }} /> Cost Breakdown
                    </span>
                    <motion.div animate={{ rotate: showElements ? 180 : 0 }} transition={{ duration: 0.22 }}>
                      <ChevronDown size={18} style={{ color: '#8B8FA8' }} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showElements && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                        style={{ overflow: 'hidden', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderTop: 'none', borderRadius: '0 0 14px 14px', padding: '1rem 1.25rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                          {pkg.elements.map(el => (
                            <div key={el.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                              <div>
                                <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', color: '#F1F1F1', margin: 0 }}>{el.name}</p>
                                {el.isOptional && <span style={{ fontSize: '0.68rem', color: '#4A4D6A' }}>Optional</span>}
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <p style={{ fontWeight: 700, fontSize: '0.875rem', color: '#F1F1F1', margin: 0 }}>{el.price > 0 ? formatCurrency(el.price) : 'Included'}</p>
                                {el.renewal > 0 && (
                                  <p style={{ fontSize: '0.7rem', color: '#4A4D6A', margin: 0 }}>
                                    +{formatCurrency(el.renewal)}{el.renewalPeriod === 'monthly' ? '/mo' : '/yr'} renewal
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

            {/* ── RIGHT COLUMN: STICKY PRICING SIDEBAR ────────────── */}
            <div>
              <div style={{ position: 'sticky', top: '6rem', background: 'rgba(22,22,38,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', backdropFilter: 'blur(24px)', boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(108,99,255,0.08)' }}>
                {/* Top accent */}
                <div style={{ height: '2px', background: `linear-gradient(90deg,${cfg.color},${cfg.color}80)` }} />

                <div style={{ padding: '1.75rem' }}>
                  {/* Price display */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    {price > 0 ? (
                      <>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.375rem', marginBottom: '0.25rem' }}>
                          <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '2.5rem', lineHeight: 1, background: 'linear-gradient(135deg,#F1F1F1,#8B8FA8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            {formatCurrency(price)}
                          </span>
                          {period && <span style={{ color: '#8B8FA8', fontSize: '0.9375rem', marginBottom: '0.3rem' }}>{period}</span>}
                        </div>
                        {original > 0 && savings > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.875rem', color: '#8B8FA8', textDecoration: 'line-through' }}>{formatCurrency(original)}</span>
                            <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }}>
                              Save {savingsPct}%
                            </span>
                          </div>
                        )}
                        <p style={{ fontSize: '0.75rem', color: '#4A4D6A', marginTop: '0.375rem' }}>
                          + 18% GST • {pkg.deliveryDays} day delivery
                        </p>
                      </>
                    ) : (
                      <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.5rem', color: '#8B8FA8' }}>Get a Quote</p>
                    )}
                  </div>

                  {/* Billing type selector */}
                  {(hasOnetime || hasMonthly || hasYearly) && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4A4D6A', marginBottom: '0.625rem' }}>Billing Type</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {hasOnetime && (
                          <button onClick={() => setBilling('onetime')}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '12px', border: `1px solid ${billing === 'onetime' ? cfg.color + '45' : 'rgba(255,255,255,0.08)'}`, background: billing === 'onetime' ? `${cfg.color}10` : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', color: billing === 'onetime' ? '#F1F1F1' : '#8B8FA8' }}>One-Time Payment</span>
                            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: billing === 'onetime' ? '#F1F1F1' : '#8B8FA8' }}>
                              {formatCurrency(pkg.pricing?.discountedPrice || pkg.pricing?.basePrice || 0)}
                            </span>
                          </button>
                        )}
                        {hasMonthly && (
                          <button onClick={() => setBilling('monthly')}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '12px', border: `1px solid ${billing === 'monthly' ? cfg.color + '45' : 'rgba(255,255,255,0.08)'}`, background: billing === 'monthly' ? `${cfg.color}10` : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', color: billing === 'monthly' ? '#F1F1F1' : '#8B8FA8' }}>Monthly</span>
                            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: billing === 'monthly' ? '#F1F1F1' : '#8B8FA8' }}>
                              {formatCurrency(pkg.subscriptionPricing?.monthly || 0)}/mo
                            </span>
                          </button>
                        )}
                        {hasYearly && (
                          <button onClick={() => setBilling('yearly')}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '12px', border: `1px solid ${billing === 'yearly' ? cfg.color + '45' : 'rgba(255,255,255,0.08)'}`, background: billing === 'yearly' ? `${cfg.color}10` : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.2s', position: 'relative' }}>
                            <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', color: billing === 'yearly' ? '#F1F1F1' : '#8B8FA8' }}>
                              Yearly
                              {hasMonthly && pkg.subscriptionPricing?.monthly > 0 && (
                                <span style={{ marginLeft: '0.5rem', fontSize: '0.65rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '999px', background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }}>
                                  Save {Math.round(((pkg.subscriptionPricing.monthly * 12 - (pkg.subscriptionPricing?.yearly || 0)) / (pkg.subscriptionPricing.monthly * 12)) * 100)}%
                                </span>
                              )}
                            </span>
                            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: billing === 'yearly' ? '#F1F1F1' : '#8B8FA8' }}>
                              {formatCurrency(pkg.subscriptionPricing?.yearly || 0)}/yr
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Optional elements */}
                  {optionalElements.length > 0 && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4A4D6A', marginBottom: '0.625rem' }}>Optional Add-ons</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {optionalElements.map(el => (
                          <ElementRow key={el.id} el={el} selected={selectedOptional.has(el.id)} onToggle={() => toggleOptional(el.id)} color={cfg.color} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Price summary */}
                  {price > 0 && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#8B8FA8' }}>
                          <span>Package price</span><span>{formatCurrency(price)}{period}</span>
                        </div>
                        {optionalTotal > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#8B8FA8' }}>
                            <span>Add-ons</span><span>+{formatCurrency(optionalTotal)}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#8B8FA8' }}>
                          <span>GST (18%)</span><span>+{formatCurrency(tax)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.625rem', borderTop: '1px solid rgba(255,255,255,0.08)', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.1875rem', color: '#F1F1F1' }}>
                          <span>Total</span>
                          <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            {formatCurrency(total)}{period}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CTAs */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button
                      onClick={() => {
                        if (loading) return
                        if (!user) {
                          toast('Please sign in to continue', { icon: '🔐' })
                          router.push(`/login?redirect=/checkout/${pkg.slug}?billing=${billing}`)
                          return
                        }
                        router.push(`/checkout/${pkg.slug}?billing=${billing}`)
                      }}
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', padding: '0.9375rem', fontSize: '1rem', display: 'flex' }}
                    >
                      <ShoppingCart size={17} /> Buy Now
                    </button>
                    <a href={waHref} target="_blank" rel="noopener noreferrer"
                      className="btn btn-whatsapp"
                      style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', display: 'flex', fontSize: '0.9375rem' }}>
                      <MessageCircle size={16} /> Ask on WhatsApp
                    </a>
                  </div>

                  {/* Trust badges */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {[
                      { icon: <Shield size={11} style={{ color: '#10B981' }} />, label: 'Secure checkout' },
                      { icon: <Clock  size={11} style={{ color: '#6C63FF' }} />, label: `${pkg.deliveryDays}d delivery` },
                      { icon: <AlertCircle size={11} style={{ color: '#F59E0B' }} />, label: 'GST invoice' },
                    ].map(({ icon, label }) => (
                      <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: '#4A4D6A' }}>
                        {icon}{label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── RELATED PACKAGES ────────────────────────────────────────── */}
      {related.length > 0 && (
        <section style={{ padding: '4rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1' }}>
                More {cfg.label} Packages
              </h2>
              <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: '#6C63FF', textDecoration: 'none', fontWeight: 600 }}>
                All Packages <ArrowRight size={14} />
              </Link>
            </div>
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.25rem' }}
              className="related-pkg-grid">
              {related.map(p => <RelatedCard key={p.id} pkg={p} />)}
            </motion.div>
          </div>
        </section>
      )}

      <style>{`
        .pkg-detail-grid   { grid-template-columns: 1fr; }
        .features-grid     { grid-template-columns: 1fr; }
        .related-pkg-grid  { grid-template-columns: 1fr; }
        @media (min-width: 640px)  {
          .features-grid    { grid-template-columns: repeat(2,1fr) !important; }
          .related-pkg-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          .pkg-detail-grid  { grid-template-columns: 1fr 380px !important; }
          .related-pkg-grid { grid-template-columns: repeat(3,1fr) !important; }
        }
        .gallery-zoom-icon { opacity: 0; transition: opacity 0.2s; }
        div:hover > .gallery-zoom-icon { opacity: 1 !important; }

      `}</style>
    </>
  )
}
