'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, Zap, Heart, Target, Users, Code2, Award,
  ArrowRight, MapPin, Mail, Phone, MessageCircle,
  Globe, Github, Linkedin, Instagram, Twitter, Youtube,
  CheckCircle2, Star, Clock, Shield, TrendingUp, Layers,
  ExternalLink,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import SectionHeading from '@/components/public/SectionHeading'
import CTABanner from '@/components/public/CTABanner'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ to, suffix = '', prefix = '' }: { to: number; suffix?: string; prefix?: string }) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const steps = 60; let cur = 0
        const t = setInterval(() => {
          cur++; setVal(Math.round(to * (cur / steps)))
          if (cur >= steps) { setVal(to); clearInterval(t) }
        }, 20)
      }
    }, { threshold: 0.5 })
    obs.observe(el); return () => obs.disconnect()
  }, [to])
  return <span ref={ref}>{prefix}{val}{suffix}</span>
}

// ── Skill bar ─────────────────────────────────────────────────────────────────
function SkillBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  return (
    <div ref={ref}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#8B8FA8' }}>{label}</span>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: inView ? `${pct}%` : 0 }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          style={{ height: '100%', background: `linear-gradient(90deg,${color},${color}88)`, borderRadius: '999px' }}
        />
      </div>
    </div>
  )
}

// ── Values data ───────────────────────────────────────────────────────────────
const VALUES = [
  { Icon: Code2,   color: '#6C63FF', title: 'Clean Code First',     desc: 'We write maintainable, documented TypeScript. Every project ships with a codebase any developer can pick up.' },
  { Icon: Target,  color: '#FF6584', title: 'Results-Oriented',     desc: 'We build digital products designed to convert and generate revenue — not just look pretty.' },
  { Icon: Heart,   color: '#10B981', title: 'Long-Term Partnerships',desc: 'We treat every client as a long-term partner. Most of our work comes from referrals.' },
  { Icon: Zap,     color: '#F59E0B', title: 'Speed Without Corners', desc: 'We ship fast using a repeatable process — without ever trading quality for speed.' },
  { Icon: Users,   color: '#3B82F6', title: 'Radical Transparency',  desc: 'Fixed prices, honest timelines, daily updates. Zero surprises from kickoff to delivery.' },
  { Icon: Award,   color: '#EC4899', title: 'Custom, Always',        desc: 'Every project is designed specifically for your brand. We never resell templates.' },
]

// ── Timeline ──────────────────────────────────────────────────────────────────
const TIMELINE = [
  { year: '2023', color: '#6C63FF', title: 'Founded',                desc: 'First client projects — business websites and landing pages for local businesses in Odisha.', icon: Zap },
  { year: '2024', color: '#FF6584', title: 'Web App Division',       desc: 'Expanded into full-stack web applications, SaaS platforms, and Firebase-powered tools.',        icon: Code2 },
  { year: '2025', color: '#10B981', title: 'Mobile Apps',            desc: 'Launched React Native mobile app development. Delivered iOS & Android apps for clients.',         icon: Layers },
  { year: '2026', color: '#F59E0B', title: 'LockyDev Platform',      desc: 'Built this client portal — orders, milestones, chat, invoices — all in one place.',            icon: Globe },
]

// ── Tech stack categories ──────────────────────────────────────────────────────
const TECH_STACK = [
  { cat: 'Frontend',  color: '#6C63FF', items: ['Next.js 15', 'React 18', 'TypeScript', 'Tailwind CSS v4', 'Framer Motion', 'shadcn/ui'] },
  { cat: 'Backend',   color: '#10B981', items: ['Firebase Auth', 'Firestore', 'Cloud Functions', 'Node.js 20', 'REST APIs'] },
  { cat: 'Mobile',    color: '#FF6584', items: ['React Native', 'Expo', 'React Navigation', 'Firebase SDK'] },
  { cat: 'Payments',  color: '#F59E0B', items: ['Razorpay', 'Stripe', 'UPI Integration', 'Webhooks'] },
  { cat: 'DevOps',    color: '#3B82F6', items: ['Vercel', 'Firebase Hosting', 'GitHub Actions', 'Cloudinary'] },
]

// ── Skills ────────────────────────────────────────────────────────────────────
const SKILLS = [
  { label: 'Next.js / React',      pct: 97, color: '#6C63FF' },
  { label: 'Firebase / Firestore', pct: 95, color: '#FFCA28' },
  { label: 'TypeScript',           pct: 92, color: '#3178C6' },
  { label: 'UI/UX Design',         pct: 88, color: '#FF6584' },
  { label: 'React Native',         pct: 84, color: '#61DBFB' },
  { label: 'SEO & Performance',    pct: 90, color: '#10B981' },
]

// ── Social icon map ───────────────────────────────────────────────────────────
const SOCIAL_ICONS: Record<string, { Icon: React.FC<{ size?: number; style?: React.CSSProperties }>; label: string }> = {
  github:    { Icon: Github,    label: 'GitHub'    },
  linkedin:  { Icon: Linkedin,  label: 'LinkedIn'  },
  twitter:   { Icon: Twitter,   label: 'Twitter'   },
  instagram: { Icon: Instagram, label: 'Instagram' },
  youtube:   { Icon: Youtube,   label: 'YouTube'   },
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AboutPage() {
  const config = useSiteConfig()
  const [activeValue, setActiveValue] = useState<string | null>(null)

  const city    = config.address?.city    || 'Odisha'
  const state   = config.address?.state   || 'Odisha'
  const country = config.address?.country || 'India'
  const location = [city, state, country].filter(Boolean).join(', ')

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 0 5rem', position: 'relative', overflow: 'hidden' }}>
        {/* Bg orbs */}
        <div style={{ position: 'absolute', top: '-14rem', right: '-10rem', width: '50rem', height: '50rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.14) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-10rem', left: '-8rem', width: '40rem', height: '40rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.09) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.1) 1px,transparent 1px)', backgroundSize: '36px 36px', opacity: 0.4, pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>About</span>
          </motion.nav>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem', alignItems: 'center' }} className="about-hero-grid">
            {/* Left */}
            <motion.div variants={stagger} initial="hidden" animate="visible">
              <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
                Who We Are
              </motion.span>
              <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '1.5rem' }}>
                <span style={{ color: '#F1F1F1' }}>A Dev Agency Built on </span>
                <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Craft & Trust</span>
              </motion.h1>
              <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, maxWidth: '36rem', marginBottom: '2.5rem' }}>
                LockyDev is a boutique web and app development studio based in {state}, India. We partner with startups and growing businesses to build digital products that are fast, beautiful, and built to last.
              </motion.p>
              <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginBottom: '2.5rem' }}>
                <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 8px 28px rgba(108,99,255,0.4)' }}>
                  View Our Packages <ArrowRight size={16} />
                </Link>
                <Link href="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'transparent', color: '#F1F1F1', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.12)' }}>
                  Get in Touch
                </Link>
              </motion.div>
              {/* Location / trust */}
              <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                  <MapPin size={13} style={{ color: '#6C63FF' }} />{location}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                  <Clock size={13} style={{ color: '#10B981' }} />Founded 2023
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                  <Star size={13} style={{ color: '#F59E0B', fill: '#F59E0B' }} />5.0 rated
                </span>
              </motion.div>
            </motion.div>

            {/* Right: animated stats card */}
            <motion.div variants={stagger} initial="hidden" animate="visible"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1rem' }}>
              {[
                { value: 50,   suffix: '+', prefix: '',  label: 'Projects Shipped',  icon: <TrendingUp size={18} style={{ color: '#6C63FF' }} />, color: '#6C63FF' },
                { value: 30,   suffix: '+', prefix: '',  label: 'Happy Clients',     icon: <Users      size={18} style={{ color: '#FF6584' }} />, color: '#FF6584' },
                { value: 3,    suffix: '+', prefix: '',  label: 'Years Experience',  icon: <Clock      size={18} style={{ color: '#10B981' }} />, color: '#10B981' },
                { value: 4,    suffix: '.9',prefix: '',  label: 'Average Rating',    icon: <Star       size={18} style={{ color: '#F59E0B', fill: '#F59E0B' }} />, color: '#F59E0B' },
              ].map(({ value, suffix, prefix, label, icon, color }, i) => (
                <motion.div key={label} variants={fadeUp} custom={i}
                  style={{ background: 'rgba(26,26,46,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backdropFilter: 'blur(12px)' }}
                  whileHover={{ y: -4, boxShadow: `0 20px 40px ${color}18`, borderColor: `${color}25`, transition: { duration: 0.2 } }}
                >
                  <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: `${color}12`, border: `1px solid ${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '2.25rem', lineHeight: 1, background: `linear-gradient(135deg,${color},${color}88)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                      <Counter to={value} suffix={suffix} prefix={prefix} />
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: '#8B8FA8', marginTop: '0.25rem' }}>{label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── STORY + TIMELINE ─────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem', alignItems: 'start' }} className="story-grid">
            {/* Story text */}
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
                Our Story
              </motion.span>
              <motion.h2 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(1.75rem,4vw,2.75rem)', lineHeight: 1.15, letterSpacing: '-0.025em', marginBottom: '1.5rem' }}>
                <span style={{ color: '#F1F1F1' }}>Started Small, </span>
                <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Built Big</span>
              </motion.h2>
              <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                {[
                  'LockyDev started in 2023 as a freelance operation — one developer, one laptop, and a drive to build digital products that actually work.',
                  'After delivering 50+ successful projects across e-commerce, SaaS, restaurants, education, and logistics, we formalised into a studio.',
                  'Today we work with clients across India and globally — handling everything from 5-page websites to complex multi-tenant SaaS platforms — always with the same hands-on, quality-first approach.',
                ].map((text, i) => (
                  <motion.p key={i} variants={fadeUp}
                    style={{ color: '#8B8FA8', fontSize: '1rem', lineHeight: 1.8, margin: 0, paddingLeft: '1.25rem', borderLeft: `2px solid ${i === 0 ? '#6C63FF' : i === 1 ? '#FF6584' : '#10B981'}30` }}>
                    {text}
                  </motion.p>
                ))}
              </motion.div>

              {/* Quick facts */}
              <motion.div variants={fadeUp} style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.75rem', marginTop: '2.5rem' }}>
                {[
                  { icon: <MapPin size={14} style={{ color: '#6C63FF' }} />,        label: 'Based in Odisha, India'        },
                  { icon: <Globe  size={14} style={{ color: '#FF6584' }} />,        label: 'Serving clients globally'     },
                  { icon: <Shield size={14} style={{ color: '#10B981' }} />,        label: 'ISO-standard code practices'  },
                  { icon: <CheckCircle2 size={14} style={{ color: '#F59E0B' }} />,  label: 'Lighthouse 90+ on every project' },
                ].map(({ icon, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.75rem 1rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px' }}>
                    {icon}
                    <span style={{ fontSize: '0.8125rem', color: '#8B8FA8' }}>{label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Timeline */}
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display: 'flex', flexDirection: 'column', gap: '0', position: 'relative' }}>
              {/* Vertical line */}
              <div style={{ position: 'absolute', left: '1.9rem', top: '3rem', bottom: '3rem', width: '2px', background: 'linear-gradient(to bottom,#6C63FF,#FF6584,#10B981,#F59E0B)', borderRadius: '999px', opacity: 0.3 }} />
              {TIMELINE.map(({ year, color, title, desc, icon: Icon }, i) => (
                <motion.div key={year} variants={fadeUp}
                  style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', padding: '1.25rem', position: 'relative', zIndex: 1 }}
                  whileHover={{ x: 6, transition: { duration: 0.18 } }}
                >
                  {/* Icon dot */}
                  <div style={{ width: '3.75rem', height: '3.75rem', borderRadius: '16px', background: `${color}12`, border: `2px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', zIndex: 2 }}>
                    <Icon size={18} style={{ color }} />
                    <div style={{ position: 'absolute', bottom: '-0.25rem', right: '-0.25rem', width: '1.125rem', height: '1.125rem', borderRadius: '999px', background: `linear-gradient(135deg,${color},${color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0A0A14', fontSize: '0.55rem', fontWeight: 800, color: '#fff' }}>
                      {String(i + 1).padStart(2,'0').slice(-1)}
                    </div>
                  </div>
                  <div style={{ padding: '0.75rem 1.25rem', background: '#1A1A2E', border: `1px solid rgba(255,255,255,0.07)`, borderRadius: '16px', flex: 1, transition: 'border-color 0.2s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.375rem' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color, padding: '0.15rem 0.55rem', borderRadius: '999px', background: `${color}12`, border: `1px solid ${color}25` }}>{year}</span>
                      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', margin: 0 }}>{title}</h3>
                    </div>
                    <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.65, margin: 0 }}>{desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FOUNDER PROFILE ──────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <SectionHeading eyebrow="The Team" title="Who Builds Your Product" titleGradient="Your Product" subtitle="Small team, senior skills. Every project is handled personally — not outsourced." className="mb-14" />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem', maxWidth: '54rem', margin: '0 auto' }} className="founder-grid">
            {/* Profile card */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ background: 'rgba(22,22,38,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,#6C63FF,#FF6584)' }} />
              <div style={{ position: 'absolute', top: '-4rem', right: '-4rem', width: '16rem', height: '16rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.08),transparent 70%)', pointerEvents: 'none' }} />

              <div style={{ display: 'flex', gap: '1.75rem', alignItems: 'flex-start', flexWrap: 'wrap', position: 'relative', zIndex: 2 }}>
                {/* Avatar */}
                <div style={{ flexShrink: 0 }}>
                  <div style={{ width: '6rem', height: '6rem', borderRadius: '20px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.75rem', color: '#fff', boxShadow: '0 0 32px rgba(108,99,255,0.4)' }}>
                    SK
                  </div>
                  {/* Social links from Firestore */}
                  <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.875rem', flexWrap: 'wrap' }}>
                    {Object.entries(config.socialLinks || {}).map(([key, url]) => {
                      if (!url) return null
                      const s = SOCIAL_ICONS[key]; if (!s) return null
                      return (
                        <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                          style={{ width: '2rem', height: '2rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B8FA8', textDecoration: 'none', transition: 'all 0.18s' }}
                          onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.color = '#F1F1F1'; el.style.borderColor = 'rgba(255,255,255,0.2)' }}
                          onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.color = '#8B8FA8'; el.style.borderColor = 'rgba(255,255,255,0.1)' }}>
                          <s.Icon size={13} />
                        </a>
                      )
                    })}
                  </div>
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: '14rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.5rem', color: '#F1F1F1', marginBottom: '0.25rem' }}>Srikanta</h3>
                  <p style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontWeight: 700, fontSize: '0.9375rem', marginBottom: '1rem' }}>Founder & Full-Stack Developer</p>
                  <p style={{ color: '#8B8FA8', fontSize: '0.9rem', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                    Next.js, Firebase & React Native specialist with 3+ years building production web and mobile applications. Passionate about clean code, performance-first development, and building digital products that actually grow businesses.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {['Next.js', 'TypeScript', 'Firebase', 'React Native', 'Tailwind CSS', 'Framer Motion'].map(t => (
                      <span key={t} style={{ padding: '0.25rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 500, background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', color: '#8B85FF' }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Skills panel */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '2rem 2.25rem' }}>
              <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.0625rem', color: '#F1F1F1', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={16} style={{ color: '#6C63FF' }} /> Core Skills
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                {SKILLS.map(s => <SkillBar key={s.label} {...s} />)}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── VALUES ───────────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.4)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container">
          <SectionHeading eyebrow="Our Values" title="What Drives Us" titleGradient="Drives Us" subtitle="Six principles that guide every decision we make — from code quality to client communication." className="mb-14" />
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(1,1fr)', gap: '1.25rem' }}
            className="values-grid">
            {VALUES.map(({ Icon, color, title, desc }) => (
              <motion.div key={title} variants={fadeUp}
                onHoverStart={() => setActiveValue(title)}
                onHoverEnd={() => setActiveValue(null)}
                style={{ background: '#1A1A2E', border: `1px solid ${activeValue === title ? color + '30' : 'rgba(255,255,255,0.08)'}`, borderRadius: '20px', padding: '1.75rem', position: 'relative', overflow: 'hidden', transition: 'border-color 0.25s', cursor: 'default' }}
                whileHover={{ y: -5, boxShadow: `0 20px 50px ${color}15`, transition: { duration: 0.22 } }}
              >
                {/* Accent line on hover */}
                <motion.div
                  animate={{ scaleX: activeValue === title ? 1 : 0 }}
                  initial={{ scaleX: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,${color},${color}80)`, transformOrigin: 'left' }}
                />
                <div style={{ width: '3rem', height: '3rem', borderRadius: '14px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.125rem' }}>
                  <Icon size={20} style={{ color }} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.0625rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: '#8B8FA8', fontSize: '0.875rem', lineHeight: 1.7, margin: 0 }}>{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── TECH STACK ───────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <SectionHeading eyebrow="Our Stack" title="Tools We Master" titleGradient="We Master" subtitle="Production-tested, carefully chosen tools — not whatever is trendy." className="mb-14" />
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1.25rem' }}
            className="tech-grid">
            {TECH_STACK.map(({ cat, color, items }) => (
              <motion.div key={cat} variants={fadeUp}
                style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '1.5rem' }}
                whileHover={{ borderColor: `${color}25`, transition: { duration: 0.2 } }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                  <div style={{ width: '2rem', height: '2rem', borderRadius: '8px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: color }} />
                  </div>
                  <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1' }}>{cat}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {items.map(t => (
                    <span key={t} style={{ padding: '0.3rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 500, background: `${color}0C`, border: `1px solid ${color}20`, color: '#8B8FA8' }}>{t}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CONTACT STRIP ────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ maxWidth: '52rem' }}>
          <SectionHeading eyebrow="Get in Touch" title="Let's Talk About Your Project" titleGradient="Your Project" subtitle="Free consultation, fixed pricing, honest advice. No sales fluff." className="mb-12" />

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1rem' }}
            className="contact-grid">
            {[
              { icon: <Mail size={18} style={{ color: '#6C63FF' }} />,        color: '#6C63FF', label: 'Email Us',       value: config.email,          href: `mailto:${config.email}`,                        cta: 'Send email' },
              { icon: <Phone size={18} style={{ color: '#10B981' }} />,       color: '#10B981', label: 'Call Us',        value: config.phone,          href: `tel:${config.phone}`,                           cta: 'Call now' },
              { icon: <MessageCircle size={18} style={{ color: '#25D366' }} />,color: '#25D366', label: 'WhatsApp',      value: 'Chat with us',        href: waLink(config.whatsapp, WA_MESSAGES.projectDiscussion(config.companyName)), cta: 'Open chat' },
              { icon: <MapPin size={18} style={{ color: '#FF6584' }} />,      color: '#FF6584', label: 'Location',       value: location,              href: '#',                                              cta: 'View map' },
            ].map(({ icon, color, label, value, href, cta }) => (
              <motion.a key={label} variants={fadeUp} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1.25rem 1.5rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', textDecoration: 'none', transition: 'all 0.2s' }}
                whileHover={{ y: -3, borderColor: `${color}25`, transition: { duration: 0.2 } }}>
                <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4A4D6A', margin: '0 0 0.2rem' }}>{label}</p>
                  <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9rem', color: '#F1F1F1', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '—'}</p>
                  <p style={{ fontSize: '0.75rem', color, margin: '0.2rem 0 0', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>{cta} <ExternalLink size={10} /></p>
                </div>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      <CTABanner />

      <style>{`
        .about-hero-grid { grid-template-columns: 1fr; }
        .story-grid      { grid-template-columns: 1fr; }
        .founder-grid    { grid-template-columns: 1fr; }
        .values-grid     { grid-template-columns: repeat(1,1fr); }
        .tech-grid       { grid-template-columns: repeat(2,1fr); }
        .contact-grid    { grid-template-columns: repeat(1,1fr); }
        @media (min-width: 640px) {
          .values-grid  { grid-template-columns: repeat(2,1fr) !important; }
          .contact-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          .about-hero-grid { grid-template-columns: 1fr 1fr !important; }
          .story-grid      { grid-template-columns: 1fr 1fr !important; }
          .founder-grid    { grid-template-columns: 1fr 1fr !important; }
          .values-grid     { grid-template-columns: repeat(3,1fr) !important; }
          .tech-grid       { grid-template-columns: repeat(3,1fr) !important; }
        }
      `}</style>
    </>
  )
}
