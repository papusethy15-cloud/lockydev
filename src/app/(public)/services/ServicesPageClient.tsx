'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Globe, Code2, Smartphone, Search, Settings, Cpu,
  ArrowRight, ChevronRight, CheckCircle2, MessageCircle,
  Zap, Clock, RefreshCw, Star, Package, ChevronDown,
  Target, Layers, Shield,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import SectionHeading from '@/components/public/SectionHeading'
import CTABanner from '@/components/public/CTABanner'
import type { Package as PkgType } from '@/types'

// ── Static service definitions (icon + color mapped by category) ──────────────
const SERVICE_META: Record<string, { Icon: React.FC<{ size?: number; style?: React.CSSProperties }>; color: string; gradient: string }> = {
  website:     { Icon: Globe,       color: '#6C63FF', gradient: 'linear-gradient(135deg,#6C63FF,#8B85FF)' },
  webapp:      { Icon: Code2,       color: '#FF6584', gradient: 'linear-gradient(135deg,#FF6584,#FF9BAD)' },
  mobileapp:   { Icon: Smartphone,  color: '#10B981', gradient: 'linear-gradient(135deg,#10B981,#34D399)' },
  seo:         { Icon: Search,      color: '#F59E0B', gradient: 'linear-gradient(135deg,#F59E0B,#FCD34D)' },
  maintenance: { Icon: Settings,    color: '#3B82F6', gradient: 'linear-gradient(135deg,#3B82F6,#93C5FD)' },
  uiux:        { Icon: Cpu,         color: '#EC4899', gradient: 'linear-gradient(135deg,#EC4899,#F9A8D4)' },
}

// ── Fallback static services (used if Firestore is empty) ─────────────────────
const STATIC_SERVICES = [
  {
    id: 'website', category: 'website', title: 'Business Website',
    description: 'A professional website is the foundation of your digital presence. We build fast, SEO-optimised sites that convert visitors into paying customers.',
    features: ['Mobile-first responsive design', 'Core Web Vitals optimised', 'On-page SEO setup', 'Contact forms with email alerts', 'Google Analytics & Search Console', 'CMS-powered content management'],
    cta: '/packages',
  },
  {
    id: 'webapp', category: 'webapp', title: 'Web Application',
    description: 'From SaaS dashboards to internal tools — we build scalable full-stack web apps with React, Next.js and Firebase.',
    features: ['Firebase Auth & Firestore database', 'Real-time data with Firestore listeners', 'Payment integration (Razorpay / Stripe)', 'Role-based access control', 'Cloud Functions & serverless APIs', 'Cloudinary media management'],
    cta: '/packages',
  },
  {
    id: 'mobileapp', category: 'mobileapp', title: 'Mobile App',
    description: 'Cross-platform mobile apps for iOS and Android built with React Native — one codebase, two platforms, full performance.',
    features: ['React Native cross-platform', 'Firebase backend integration', 'Push notifications', 'Offline-first architecture', 'App Store & Play Store submission', 'Biometric authentication'],
    cta: '/packages',
  },
  {
    id: 'seo', category: 'seo', title: 'SEO Services',
    description: 'Technical SEO, content strategy, and performance improvements that move your site up Google — sustainably.',
    features: ['Technical SEO audit', 'Core Web Vitals fixes', 'Schema / JSON-LD markup', 'Keyword research & mapping', 'Backlink analysis', 'Monthly SEO reports'],
    cta: '/packages',
  },
  {
    id: 'maintenance', category: 'maintenance', title: 'Maintenance Plan',
    description: 'Keep your site fast, secure, and updated with our ongoing maintenance packages — so you never have to worry.',
    features: ['Monthly security patches', 'Performance monitoring', 'Uptime monitoring & alerts', 'Content updates included', 'Priority support', 'Monthly health report'],
    cta: '/packages',
  },
  {
    id: 'uiux', category: 'uiux', title: 'API & Integrations',
    description: 'Connect your product with the tools your business runs on — payments, CRMs, analytics, messaging, and more.',
    features: ['Payment gateway setup', 'WhatsApp Business API', 'SMS / email automation', 'CRM integration', 'Analytics & event tracking', 'Third-party API custom wrappers'],
    cta: '/contact',
  },
]

const PROCESS = [
  { step: '01', title: 'Discovery',  Icon: Target,   color: '#6C63FF', desc: 'We learn your goals, audience, and timeline in a free 30-min consultation. No sales pressure — just clarity.' },
  { step: '02', title: 'Design',     Icon: Layers,   color: '#FF6584', desc: 'Wireframes and high-fidelity Figma designs created collaboratively. We iterate until every pixel is right.' },
  { step: '03', title: 'Build',      Icon: Code2,    color: '#10B981', desc: 'Sprint-based development with daily progress updates and a live preview link you can share with your team.' },
  { step: '04', title: 'Test',       Icon: Shield,   color: '#F59E0B', desc: 'Cross-device & browser testing, Lighthouse audits, and performance checks before anything goes live.' },
  { step: '05', title: 'Launch',     Icon: Zap,      color: '#3B82F6', desc: 'Production deployment with uptime monitoring, SSL, and performance tracking from day one.' },
  { step: '06', title: 'Support',    Icon: RefreshCw,color: '#EC4899', desc: 'Post-launch support, feature iterations, and maintenance — we stay with you long after delivery.' },
]

const FAQS = [
  { q: 'How long does a website take to build?',        a: 'A standard business website takes 10–21 days. Web apps typically take 4–8 weeks depending on complexity. We always provide a detailed timeline during onboarding.' },
  { q: 'Do you work with clients outside India?',       a: 'Yes! We work with clients globally. We communicate in English and support international payment via Stripe in USD.' },
  { q: 'Can I update content myself after launch?',     a: 'Yes. All our websites include a lightweight CMS so you can update text, images, and blog posts without any technical knowledge.' },
  { q: 'What happens if I need changes after launch?',  a: 'All packages include a revision window after launch. For ongoing changes, our maintenance plans cover monthly content updates and priority support.' },
  { q: 'Do you offer hosting?',                         a: 'We deploy on Vercel (frontend) and Firebase (backend), both industry-standard platforms. Hosting costs are transparent and typically ₹0–₹2,000/month depending on traffic.' },
  { q: 'How do I get started?',                         a: "Browse our packages and click 'Buy Now', or reach out on WhatsApp for a free quote. We'll guide you through onboarding and kick-start your project within 48 hours." },
]

const STATS = [
  { value: '50+', label: 'Projects shipped',  icon: <Package size={18} style={{ color: '#6C63FF' }} /> },
  { value: '30+', label: 'Happy clients',     icon: <Star    size={18} style={{ color: '#F59E0B', fill: '#F59E0B' }} /> },
  { value: '14d', label: 'Avg. delivery',     icon: <Clock   size={18} style={{ color: '#10B981' }} /> },
  { value: '4.9', label: 'Average rating',    icon: <Zap     size={18} style={{ color: '#FF6584' }} /> },
]

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  services: Record<string, unknown>[]
  packagesByCategory: Record<string, PkgType[]>
}

// ── Pricing pill for a service card ──────────────────────────────────────────
function PricingPill({ pkgs, color }: { pkgs?: PkgType[]; color: string }) {
  if (!pkgs || pkgs.length === 0) return null
  const cheapest = pkgs.reduce((min, p) => {
    const price = p.pricing?.discountedPrice || p.pricing?.basePrice || p.subscriptionPricing?.monthly || 0
    const minPrice = min.pricing?.discountedPrice || min.pricing?.basePrice || min.subscriptionPricing?.monthly || 0
    return price < minPrice ? p : min
  }, pkgs[0])
  const price = cheapest.pricing?.discountedPrice || cheapest.pricing?.basePrice || cheapest.subscriptionPricing?.monthly || 0
  if (!price) return null
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.3rem 0.75rem', borderRadius: '999px', background: `${color}12`, border: `1px solid ${color}30`, fontSize: '0.75rem', fontWeight: 700, color }}>
      Starting ₹{price.toLocaleString('en-IN')}
    </div>
  )
}

// ── FAQ accordion item ────────────────────────────────────────────────────────
function FAQItem({ q, a, isOpen, onToggle }: { q: string; a: string; isOpen: boolean; onToggle: () => void }) {
  return (
    <div style={{ border: `1px solid ${isOpen ? 'rgba(108,99,255,0.25)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', background: isOpen ? 'rgba(108,99,255,0.04)' : '#1A1A2E', overflow: 'hidden', transition: 'all 0.25s ease' }}>
      <button
        onClick={onToggle}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1.25rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
      >
        <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: isOpen ? '#6C63FF' : '#F1F1F1', lineHeight: 1.4, transition: 'color 0.2s' }}>{q}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.22 }} style={{ flexShrink: 0 }}>
          <ChevronDown size={18} style={{ color: isOpen ? '#6C63FF' : '#4A4D6A' }} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div key="ans" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
            <p style={{ padding: '0 1.5rem 1.25rem', color: '#8B8FA8', fontSize: '0.9rem', lineHeight: 1.75, margin: 0 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Main client component ─────────────────────────────────────────────────────
export default function ServicesPageClient({ services, packagesByCategory }: Props) {
  const config = useSiteConfig()
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [activeService, setActiveService] = useState<string | null>(null)

  // Merge Firestore services with static fallback
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const displayServices = services.length > 0 ? services as any[] : STATIC_SERVICES

  return (
    <>
      {/* ━━━ HERO ━━━ */}
      <section style={{ padding: '7rem 0 5rem', position: 'relative', overflow: 'hidden' }}>
        {/* BG orbs */}
        <div style={{ position: 'absolute', top: '-10rem', right: '-8rem', width: '40rem', height: '40rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.12) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-8rem', left: '-6rem', width: '32rem', height: '32rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.08) 0%,transparent 65%)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2.5rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none', transition: 'color 0.2s' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>Services</span>
          </motion.nav>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem', alignItems: 'center' }} className="services-hero-grid">
            {/* Left text */}
            <motion.div variants={stagger} initial="hidden" animate="visible">
              <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
                What We Offer
              </motion.span>
              <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '1.5rem' }}>
                <span style={{ color: '#F1F1F1' }}>Services Built for</span><br />
                <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Modern Businesses</span>
              </motion.h1>
              <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, maxWidth: '36rem', marginBottom: '2.5rem' }}>
                From simple landing pages to complex full-stack platforms — we handle the entire digital build so you can focus on running your business.
              </motion.p>
              <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 8px 28px rgba(108,99,255,0.4)' }}>
                  View Packages <ArrowRight size={16} />
                </Link>
                <a href={waLink(config.whatsapp, WA_MESSAGES.freeQuote(config.companyName))} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'transparent', color: '#F1F1F1', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <MessageCircle size={16} /> Free Consultation
                </a>
              </motion.div>
            </motion.div>

            {/* Right: animated stats cards */}
            <motion.div variants={stagger} initial="hidden" animate="visible" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1rem' }} className="services-stats-grid">
              {STATS.map(({ value, label, icon }, i) => (
                <motion.div key={label} variants={fadeUp} custom={i}
                  style={{ background: 'rgba(26,26,46,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backdropFilter: 'blur(12px)' }}
                  whileHover={{ y: -4, boxShadow: '0 0 30px rgba(108,99,255,0.2)', borderColor: 'rgba(108,99,255,0.2)', transition: { duration: 0.2 } }}
                >
                  <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '2rem', lineHeight: 1, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{value}</div>
                    <div style={{ fontSize: '0.8125rem', color: '#8B8FA8', marginTop: '0.25rem' }}>{label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━ SERVICE CARDS ━━━ */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <SectionHeading eyebrow="What We Build" title="Our Core Services" titleGradient="Core Services" subtitle="Every service is backed by transparent pricing, realistic timelines, and full post-launch support." className="mb-14" />

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(1,1fr)', gap: '1.5rem' }}
            className="services-main-grid"
          >
            {displayServices.map((svc) => {
              const cat = svc.category as string
              const meta = SERVICE_META[cat] || SERVICE_META.website
              const { Icon, color, gradient } = meta
              const isActive = activeService === (svc.id || svc.title)
              const features: string[] = Array.isArray(svc.features) ? svc.features : []
              const ctaHref: string = typeof svc.cta === 'string' ? svc.cta : '/packages'
              const pkgs = packagesByCategory[cat]

              return (
                <motion.div key={svc.id || svc.title as string} variants={fadeUp}
                  onHoverStart={() => setActiveService(svc.id || svc.title as string)}
                  onHoverEnd={() => setActiveService(null)}
                  style={{
                    background: '#1A1A2E',
                    border: `1px solid ${isActive ? color + '30' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: '24px',
                    padding: '2rem',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'border-color 0.3s',
                  }}
                  whileHover={{ y: -6, boxShadow: `0 20px 60px ${color}18`, transition: { duration: 0.25 } }}
                >
                  {/* Gradient top accent */}
                  <motion.div
                    animate={{ scaleX: isActive ? 1 : 0 }}
                    initial={{ scaleX: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: gradient, transformOrigin: 'left' }}
                  />

                  {/* Subtle bg glow */}
                  <motion.div
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ position: 'absolute', top: '-4rem', right: '-4rem', width: '16rem', height: '16rem', borderRadius: '50%', background: `radial-gradient(circle,${color}10 0%,transparent 65%)`, pointerEvents: 'none' }}
                  />

                  <div style={{ position: 'relative', zIndex: 2 }}>
                    {/* Header row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                        <motion.div
                          animate={{ boxShadow: isActive ? `0 0 24px ${color}40` : '0 0 0 rgba(0,0,0,0)' }}
                          transition={{ duration: 0.3 }}
                          style={{ width: '3.5rem', height: '3.5rem', borderRadius: '16px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                        >
                          <Icon size={24} style={{ color }} />
                        </motion.div>
                        <div>
                          <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.1875rem', color: '#F1F1F1', marginBottom: '0.25rem' }}>{svc.title as string}</h2>
                          <PricingPill pkgs={pkgs} color={color} />
                        </div>
                      </div>
                      <Link href={ctaHref}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1rem', borderRadius: '10px', background: `${color}12`, border: `1px solid ${color}25`, color, fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s', whiteSpace: 'nowrap', flexShrink: 0 }}
                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = `${color}22`; el.style.transform = 'translateX(3px)' }}
                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = `${color}12`; el.style.transform = 'none' }}
                      >
                        View Packages <ArrowRight size={13} />
                      </Link>
                    </div>

                    {/* Description */}
                    <p style={{ color: '#8B8FA8', fontSize: '0.9rem', lineHeight: 1.75, marginBottom: '1.5rem' }}>
                      {svc.description as string}
                    </p>

                    {/* Features grid */}
                    {features.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.5rem 1.5rem' }}>
                        {features.map((f: string) => (
                          <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <CheckCircle2 size={13} style={{ color, flexShrink: 0 }} />
                            <span style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.5 }}>{f}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Package count badge */}
                    {pkgs && pkgs.length > 0 && (
                      <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.78rem', color: '#4A4D6A' }}>{pkgs.length} package{pkgs.length !== 1 ? 's' : ''} available</span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {pkgs.slice(0, 3).map(p => (
                            <Link key={p.id} href={`/packages/${p.slug}`}
                              style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.25rem 0.6rem', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#8B8FA8', textDecoration: 'none', transition: 'color 0.2s' }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = color }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#8B8FA8' }}
                            >
                              {p.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ━━━ PROCESS TIMELINE ━━━ */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container">
          <SectionHeading eyebrow="How We Work" title="Our Process" titleGradient="Process" subtitle="A clear, collaborative 6-step process — no surprises, no delays, just results." className="mb-14" />

          <div style={{ position: 'relative' }}>
            {/* Connecting line (desktop) */}
            <div style={{ position: 'absolute', top: '2.5rem', left: '4rem', right: '4rem', height: '1px', background: 'linear-gradient(90deg,rgba(108,99,255,0.3),rgba(255,101,132,0.3))', pointerEvents: 'none' }} className="process-connector-line" />

            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1.5rem', position: 'relative', zIndex: 2 }}
              className="process-grid"
            >
              {PROCESS.map(({ step, title, Icon, color, desc }, i) => (
                <motion.div key={step} variants={fadeUp} custom={i}
                  style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '1.75rem', position: 'relative', overflow: 'hidden' }}
                  whileHover={{ y: -4, borderColor: `${color}30`, transition: { duration: 0.2 } }}
                >
                  {/* Step number watermark */}
                  <div style={{ position: 'absolute', top: '1rem', right: '1.25rem', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '4rem', lineHeight: 1, color: 'rgba(255,255,255,0.03)', pointerEvents: 'none', userSelect: 'none' }}>{step}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ width: '3rem', height: '3rem', borderRadius: '14px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={18} style={{ color }} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color, marginBottom: '0.1rem' }}>Step {step}</div>
                      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.0625rem', color: '#F1F1F1' }}>{title}</h3>
                    </div>
                  </div>
                  <p style={{ color: '#8B8FA8', fontSize: '0.875rem', lineHeight: 1.7, margin: 0 }}>{desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━ WHY LOCKYDEV ━━━ */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem', alignItems: 'center' }} className="why-grid">
            {/* Left: headline + features */}
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <motion.div variants={fadeUp}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
                  Why Choose Us
                </span>
                <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(1.75rem,4vw,2.75rem)', lineHeight: 1.15, letterSpacing: '-0.025em', marginBottom: '1rem' }}>
                  <span style={{ color: '#F1F1F1' }}>The LockyDev </span>
                  <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Difference</span>
                </h2>
                <p style={{ color: '#8B8FA8', fontSize: '1rem', lineHeight: 1.75, marginBottom: '2.5rem', maxWidth: '34rem' }}>
                  We are not a generic agency. Every project gets a dedicated developer, transparent communication, and code quality you can be proud of.
                </p>
              </motion.div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { icon: <Zap size={16} style={{ color: '#6C63FF' }} />, color: '#6C63FF', title: 'Fast Delivery', desc: 'Most projects delivered in 14–45 days. Sprint-based development with daily updates.' },
                  { icon: <CheckCircle2 size={16} style={{ color: '#10B981' }} />, color: '#10B981', title: 'SEO Optimised by Default', desc: 'Every site scores 90+ on Lighthouse. SSR, ISR, and structured data built-in from day one.' },
                  { icon: <Shield size={16} style={{ color: '#F59E0B' }} />, color: '#F59E0B', title: 'Transparent Pricing', desc: 'Element-wise pricing breakdown. No hidden costs. Invoice generated automatically on purchase.' },
                  { icon: <RefreshCw size={16} style={{ color: '#3B82F6' }} />, color: '#3B82F6', title: '24/7 Support', desc: 'Dedicated WhatsApp channel for every project. Response within 4 hours, guaranteed.' },
                ].map(({ icon, color, title, desc }) => (
                  <motion.div key={title} variants={fadeUp} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1.25rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px' }}
                    whileHover={{ borderColor: `${color}25`, transition: { duration: 0.2 } }}>
                    <div style={{ width: '2.25rem', height: '2.25rem', borderRadius: '10px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                    <div>
                      <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: '#F1F1F1', marginBottom: '0.25rem' }}>{title}</p>
                      <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: tech stack visual card */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <div style={{ background: 'rgba(22,22,38,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '2rem', boxShadow: '0 40px 80px rgba(0,0,0,0.4)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,#6C63FF,#FF6584)' }} />
                <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4A4D6A', marginBottom: '1.25rem' }}>Our Tech Stack</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginBottom: '1.75rem' }}>
                  {[
                    { name: 'Next.js', color: '#F1F1F1' },
                    { name: 'React', color: '#61DBFB' },
                    { name: 'TypeScript', color: '#3178C6' },
                    { name: 'Firebase', color: '#FFCA28' },
                    { name: 'Tailwind CSS', color: '#38BDF8' },
                    { name: 'Framer Motion', color: '#FF6584' },
                    { name: 'Node.js', color: '#68A063' },
                    { name: 'React Native', color: '#61DBFB' },
                    { name: 'Cloudinary', color: '#3448C5' },
                    { name: 'Razorpay', color: '#3395FF' },
                    { name: 'Stripe', color: '#635BFF' },
                    { name: 'Vercel', color: '#F1F1F1' },
                  ].map(({ name, color }) => (
                    <span key={name} style={{ padding: '0.35rem 0.875rem', borderRadius: '999px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.78rem', fontWeight: 600, color }}>
                      {name}
                    </span>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4A4D6A', marginBottom: '1rem' }}>Performance Standards</p>
                  {[
                    { label: 'Lighthouse Performance', value: 98, color: '#10B981' },
                    { label: 'SEO Score',              value: 100, color: '#6C63FF' },
                    { label: 'Accessibility',          value: 96, color: '#FF6584' },
                    { label: 'Best Practices',         value: 100, color: '#F59E0B' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontSize: '0.78rem', color: '#8B8FA8' }}>{label}</span>
                        <span style={{ fontSize: '0.78rem', color, fontWeight: 700 }}>{value}</span>
                      </div>
                      <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${value}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                          style={{ height: '100%', background: `linear-gradient(90deg,${color},${color}99)`, borderRadius: '999px' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━ FAQ ━━━ */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.4)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ maxWidth: '52rem' }}>
          <SectionHeading eyebrow="FAQ" title="Common Questions" titleGradient="Questions" subtitle="Everything you need to know before getting started." className="mb-12" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {FAQS.map(({ q, a }, i) => (
              <FAQItem key={q} q={q} a={a} isOpen={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      <CTABanner />

      {/* Responsive layout CSS */}
      <style>{`
        .services-hero-grid   { grid-template-columns: 1fr; }
        .services-stats-grid  { display: none; }
        .services-main-grid   { grid-template-columns: 1fr; }
        .process-grid         { grid-template-columns: 1fr; }
        .process-connector-line { display: none; }
        .why-grid             { grid-template-columns: 1fr; }

        @media (min-width: 640px) {
          .process-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 768px) {
          .services-main-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          .services-hero-grid  { grid-template-columns: 1fr 1fr !important; }
          .services-stats-grid { display: grid !important; }
          .services-main-grid  { grid-template-columns: repeat(2,1fr) !important; }
          .process-grid        { grid-template-columns: repeat(3,1fr) !important; }
          .why-grid            { grid-template-columns: 1fr 1fr !important; }
        }
        @media (min-width: 1280px) {
          .process-connector-line { display: block !important; }
        }
      `}</style>
    </>
  )
}
