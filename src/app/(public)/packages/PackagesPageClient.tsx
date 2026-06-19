'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, ArrowRight, CheckCircle2, ChevronDown,
  Package, Globe, Code2, Smartphone, Search, Settings, Cpu,
  Zap, Clock, RefreshCw, ShieldCheck, Tag,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from '@/components/public/SectionHeading'
import BillingToggle from '@/components/public/BillingToggle'
import PricingCard from '@/components/public/PricingCard'
import CTABanner from '@/components/public/CTABanner'
import type { Package as PkgType, PackageCategory } from '@/types'
import type { BillingOption } from '@/components/public/BillingToggle'

// ── Category config ──────────────────────────────────────────────────────────
const CAT_CONFIG: Record<string, { label: string; icon: React.FC<{ size?: number; style?: React.CSSProperties }>; color: string }> = {
  all:         { label: 'All Packages', icon: Package,    color: '#6C63FF' },
  website:     { label: 'Website',      icon: Globe,       color: '#6C63FF' },
  webapp:      { label: 'Web App',      icon: Code2,       color: '#FF6584' },
  mobileapp:   { label: 'Mobile App',   icon: Smartphone,  color: '#10B981' },
  seo:         { label: 'SEO',          icon: Search,      color: '#F59E0B' },
  maintenance: { label: 'Maintenance',  icon: Settings,    color: '#3B82F6' },
  uiux:        { label: 'UI/UX',        icon: Cpu,         color: '#EC4899' },
}

// ── FAQ accordion ─────────────────────────────────────────────────────────────
function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div style={{ border: `1px solid ${open ? 'rgba(108,99,255,0.25)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', background: open ? 'rgba(108,99,255,0.04)' : '#1A1A2E', overflow: 'hidden', transition: 'all 0.25s' }}>
      <button onClick={onToggle} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1.25rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: open ? '#6C63FF' : '#F1F1F1', lineHeight: 1.4, transition: 'color 0.2s' }}>{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22 }} style={{ flexShrink: 0 }}>
          <ChevronDown size={18} style={{ color: open ? '#6C63FF' : '#4A4D6A' }} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
            <p style={{ padding: '0 1.5rem 1.25rem', color: '#8B8FA8', fontSize: '0.9rem', lineHeight: 1.75, margin: 0 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ category }: { category: string }) {
  const cfg = CAT_CONFIG[category] || CAT_CONFIG.all
  return (
    <motion.div variants={fadeUp} style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 2rem' }}>
      <div style={{ width: '4rem', height: '4rem', borderRadius: '20px', background: `${cfg.color}12`, border: `1px solid ${cfg.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
        <cfg.icon size={24} style={{ color: cfg.color }} />
      </div>
      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.125rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>No packages in this category yet</h3>
      <p style={{ color: '#8B8FA8', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Check back soon or browse all packages.</p>
      <Link href="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}>
        Request a Custom Quote <ArrowRight size={14} />
      </Link>
    </motion.div>
  )
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function StatPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
      {icon}
      <span style={{ fontSize: '0.8125rem', color: '#8B8FA8', fontWeight: 500 }}>{label}</span>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function PackagesPageClient({ packages }: { packages: PkgType[] }) {
  const [category, setCategory] = useState<PackageCategory | 'all'>('all')
  const [billing, setBilling]   = useState<BillingOption>('onetime')
  const [openFaq, setOpenFaq]   = useState<number | null>(null)

  // Derive available categories from actual DB data
  const availableCategories = useMemo(() => {
    const cats = new Set(packages.map(p => p.category))
    return [
      { key: 'all' as const },
      ...['website','webapp','mobileapp','seo','uiux','maintenance']
        .filter(c => cats.has(c as PackageCategory))
        .map(c => ({ key: c as PackageCategory })),
    ]
  }, [packages])

  // Determine which billing options actually exist in the data
  const hasOnetime      = packages.some(p => p.pricingType === 'onetime' || p.pricingType === 'both')
  const hasSubscription = packages.some(p => p.pricingType === 'subscription' || p.pricingType === 'both')
  const hasMonthly      = packages.some(p => (p.subscriptionPricing?.monthly || 0) > 0)
  const hasYearly       = packages.some(p => (p.subscriptionPricing?.yearly  || 0) > 0)

  const filtered = useMemo(() =>
    packages.filter(p => category === 'all' || p.category === category),
    [packages, category]
  )

  // Find the featured card index (the isFeatured one, or middle if none)
  const featuredIdx = useMemo(() => {
    const fi = filtered.findIndex(p => p.isFeatured)
    return fi >= 0 ? fi : filtered.length === 3 ? 1 : -1
  }, [filtered])

  const FAQs = [
    { q: 'Is GST included in the prices shown?',      a: 'No. All displayed prices are exclusive of GST (18%). GST will be added at checkout and shown on your invoice.' },
    { q: 'Can I upgrade my plan later?',              a: 'Yes. You can upgrade at any time and we will prorate the difference. Contact us on WhatsApp or email.' },
    { q: 'What payment methods do you accept?',       a: 'We accept UPI, debit/credit cards, net banking via Razorpay (India) and all cards via Stripe (international).' },
    { q: 'Do you offer custom quotes?',               a: 'Absolutely. If none of our packages fit your exact requirements, contact us and we will put together a custom proposal within 24 hours.' },
    { q: 'Are there any recurring costs?',            a: 'Some packages include optional renewal elements like domain, hosting, or maintenance. These are shown as transparent line items at checkout — no surprises.' },
    { q: 'What is included after delivery?',          a: 'Every package includes a post-launch support window (1–6 months depending on the plan) for bug fixes. For ongoing changes, see our Maintenance packages.' },
  ]

  return (
    <>
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        {/* Orbs */}
        <div style={{ position: 'absolute', top: '-12rem', right: '-10rem', width: '42rem', height: '42rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.14) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-8rem', left: '-6rem', width: '32rem', height: '32rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.09) 0%,transparent 65%)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>Packages</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible" style={{ textAlign: 'center', maxWidth: '46rem', margin: '0 auto' }}>
            <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
              Pricing
            </motion.span>

            <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4rem)', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: '1.25rem' }}>
              <span style={{ color: '#F1F1F1' }}>Choose Your </span>
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Perfect Plan</span>
            </motion.h1>

            <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, marginBottom: '2.5rem' }}>
              Transparent, fixed pricing. No hidden fees. Every package includes design, development, testing, and deployment.
            </motion.p>

            {/* Trust pills */}
            <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <StatPill icon={<ShieldCheck size={14} style={{ color: '#10B981' }} />} label="No hidden fees" />
              <StatPill icon={<Clock size={14} style={{ color: '#6C63FF' }} />} label="Fixed delivery timelines" />
              <StatPill icon={<RefreshCw size={14} style={{ color: '#FF6584' }} />} label="Post-launch support included" />
              <StatPill icon={<Tag size={14} style={{ color: '#F59E0B' }} />} label="GST excluded from prices" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── FILTERS + CARDS ─────────────────────────────────────────────── */}
      <section style={{ paddingBottom: '5rem' }}>
        <div className="container">

          {/* Category tabs + billing toggle */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', marginBottom: '3rem' }}>
            {/* Category tabs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
              {availableCategories.map(({ key }) => {
                const cfg = CAT_CONFIG[key] || CAT_CONFIG.all
                const active = category === key
                return (
                  <button
                    key={key}
                    onClick={() => setCategory(key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.4rem',
                      padding: '0.5rem 1.125rem', borderRadius: '12px',
                      fontSize: '0.875rem', fontWeight: 600,
                      border: `1px solid ${active ? cfg.color + '50' : 'rgba(255,255,255,0.08)'}`,
                      background: active ? `${cfg.color}15` : 'rgba(255,255,255,0.03)',
                      color: active ? cfg.color : '#8B8FA8',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    <cfg.icon size={13} />
                    {cfg.label}
                  </button>
                )
              })}
            </div>

            {/* Billing toggle — only show if data has subscriptions */}
            {(hasOnetime || hasSubscription) && (
              <BillingToggle
                value={billing}
                onChange={setBilling}
                showOnetime={hasOnetime}
                showMonthly={hasMonthly}
                showYearly={hasYearly}
              />
            )}

            {/* Package count badge */}
            <p style={{ fontSize: '0.8125rem', color: '#4A4D6A', fontWeight: 500 }}>
              Showing <span style={{ color: '#F1F1F1', fontWeight: 600 }}>{filtered.length}</span> package{filtered.length !== 1 ? 's' : ''}
              {category !== 'all' && <span> in <span style={{ color: CAT_CONFIG[category]?.color || '#6C63FF' }}>{CAT_CONFIG[category]?.label}</span></span>}
            </p>
          </div>

          {/* Package grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={category}
              variants={stagger}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(1,1fr)', gap: '1.5rem' }}
              className="pkg-grid"
            >
              {filtered.length === 0 ? (
                <EmptyState category={category} />
              ) : (
                filtered.map((pkg, i) => (
                  <PricingCard
                    key={pkg.id}
                    pkg={pkg}
                    billing={billing}
                    featured={i === featuredIdx}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ── WHAT'S INCLUDED ─────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container">
          <SectionHeading eyebrow="Every Package Includes" title="Built-In From Day One" titleGradient="Day One" subtitle="No matter which package you choose, these are always included — no upsells." className="mb-14" />

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1rem' }}
            className="included-grid"
          >
            {[
              { icon: <Zap size={18} style={{ color: '#6C63FF' }} />,          color: '#6C63FF', title: 'Mobile-First Design',           desc: 'Every project is designed and tested on mobile first. Pixel-perfect across all screen sizes.' },
              { icon: <Search size={18} style={{ color: '#F59E0B' }} />,        color: '#F59E0B', title: 'On-Page SEO',                    desc: 'Meta tags, structured data, sitemaps, and Core Web Vitals optimised before handoff.' },
              { icon: <ShieldCheck size={18} style={{ color: '#10B981' }} />,   color: '#10B981', title: 'SSL & Security',                  desc: 'HTTPS enforced, dependencies audited, Firebase security rules reviewed on every deploy.' },
              { icon: <RefreshCw size={18} style={{ color: '#FF6584' }} />,     color: '#FF6584', title: 'Post-Launch Support',             desc: 'Dedicated support window after delivery. Bug fixes and performance issues covered, free.' },
              { icon: <Code2 size={18} style={{ color: '#3B82F6' }} />,         color: '#3B82F6', title: 'Clean, Documented Code',          desc: 'TypeScript throughout. Commented components. You own the repository, always.' },
              { icon: <CheckCircle2 size={18} style={{ color: '#EC4899' }} />,  color: '#EC4899', title: 'Lighthouse 90+ Score',           desc: 'Performance, accessibility, SEO, and best practices — all above 90 before we ship.' },
            ].map(({ icon, color, title, desc }) => (
              <motion.div key={title} variants={fadeUp}
                style={{ display: 'flex', gap: '1rem', padding: '1.25rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', alignItems: 'flex-start' }}
                whileHover={{ borderColor: `${color}25`, transition: { duration: 0.2 } }}
              >
                <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                <div>
                  <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: '#F1F1F1', marginBottom: '0.25rem' }}>{title}</p>
                  <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW PRICING WORKS ───────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container" style={{ maxWidth: '56rem' }}>
          <SectionHeading eyebrow="Transparency" title="How Our Pricing Works" titleGradient="Pricing Works" subtitle="No black-box quotes. Every package is broken down into named cost elements." className="mb-12" />

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' }}
            className="pricing-how-grid"
          >
            {[
              { step: '01', color: '#6C63FF', title: 'Browse & Select',    desc: 'Choose the package that fits your project scope and billing preference.' },
              { step: '02', color: '#FF6584', title: 'Transparent Checkout', desc: 'See every cost element — domain, hosting, development — before you pay.' },
              { step: '03', color: '#10B981', title: 'Invoice Auto-Generated', desc: 'Tax-compliant PDF invoice sent to your email and available in your dashboard.' },
            ].map(({ step, color, title, desc }) => (
              <motion.div key={step} variants={fadeUp}
                style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '1.5rem', position: 'relative', overflow: 'hidden' }}
              >
                <div style={{ position: 'absolute', top: '0.875rem', right: '1rem', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '3.5rem', lineHeight: 1, color: 'rgba(255,255,255,0.03)', userSelect: 'none' }}>{step}</div>
                <div style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color, marginBottom: '0.625rem' }}>Step {step}</div>
                <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.65, margin: 0 }}>{desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* GST note */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '1rem 1.25rem', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '14px' }}
          >
            <Tag size={15} style={{ color: '#F59E0B', flexShrink: 0, marginTop: '0.1rem' }} />
            <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.65, margin: 0 }}>
              <strong style={{ color: '#F1F1F1' }}>GST (18%) is excluded</strong> from all listed prices and added at checkout. Your invoice will show the full breakdown: base price, applicable elements, subtotal, GST (CGST + SGST or IGST), and grand total.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.4)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ maxWidth: '52rem' }}>
          <SectionHeading eyebrow="FAQ" title="Pricing FAQs" titleGradient="FAQs" subtitle="Answers to the most common questions before purchasing." className="mb-12" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {FAQs.map(({ q, a }, i) => (
              <FaqItem key={q} q={q} a={a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      <CTABanner />

      {/* Responsive grid styles */}
      <style>{`
        .pkg-grid { grid-template-columns: 1fr !important; }
        .included-grid { grid-template-columns: 1fr !important; }
        .pricing-how-grid { grid-template-columns: 1fr !important; }
        @media (min-width: 640px) {
          .included-grid { grid-template-columns: repeat(2,1fr) !important; }
          .pricing-how-grid { grid-template-columns: repeat(3,1fr) !important; }
        }
        @media (min-width: 768px) {
          .pkg-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          .pkg-grid { grid-template-columns: repeat(3,1fr) !important; }
          .included-grid { grid-template-columns: repeat(3,1fr) !important; }
        }
      `}</style>
    </>
  )
}
