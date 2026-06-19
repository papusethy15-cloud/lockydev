'use client'
import { useEffect, useRef, useState } from 'react'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, MessageCircle, Code2, Globe, Smartphone, CheckCircle2, Star, Users, Zap } from 'lucide-react'

// ── Floating tech badge component ────────────────────────────────────────────
function TechBadge({ icon, label, style }: { icon: React.ReactNode; label: string; style: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 1.6 }}
      style={{
        position: 'absolute', display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 0.875rem', borderRadius: '12px',
        background: 'rgba(18,18,31,0.9)', backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        fontSize: '0.8125rem', fontWeight: 600, color: '#F1F1F1',
        whiteSpace: 'nowrap', zIndex: 20,
        ...style,
      }}
    >
      {icon}{label}
    </motion.div>
  )
}

// ── Animated counter ─────────────────────────────────────────────────────────
function Counter({ to, suffix }: { to: number; suffix: string }) {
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
    obs.observe(el)
    return () => obs.disconnect()
  }, [to])
  return <span ref={ref}>{val}{suffix}</span>
}

// ── Particle grid (static SVG-based, no canvas dependency) ───────────────────
function ParticleGrid() {
  const dots: { x: number; y: number; delay: number }[] = []
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 5; j++) {
      dots.push({ x: (i + 0.5) * 12.5, y: (j + 0.5) * 20, delay: (i + j) * 0.08 })
    }
  }
  return (
    <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.15 }} preserveAspectRatio="xMidYMid slice">
      {dots.map((d, i) => (
        <motion.circle key={i} cx={d.x} cy={d.y} r="0.6" fill="#6C63FF"
          animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.5, 1] }}
          transition={{ duration: 3, repeat: Infinity, delay: d.delay, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  )
}

// ── Typing words animation ────────────────────────────────────────────────────
const TYPED_WORDS = ['Websites', 'Web Apps', 'Mobile Apps', 'SaaS Products']

function TypingWord() {
  const [idx, setIdx] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [pause, setPause] = useState(false)

  useEffect(() => {
    const word = TYPED_WORDS[idx]
    if (pause) {
      const t = setTimeout(() => { setPause(false); setDeleting(true) }, 1800)
      return () => clearTimeout(t)
    }
    if (!deleting) {
      if (displayed.length < word.length) {
        const t = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 60)
        return () => clearTimeout(t)
      } else {
        setPause(true)
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 35)
        return () => clearTimeout(t)
      } else {
        setDeleting(false)
        setIdx(i => (i + 1) % TYPED_WORDS.length)
      }
    }
  }, [displayed, deleting, idx, pause])

  return (
    <span style={{
      background: 'linear-gradient(135deg,#6C63FF,#FF6584)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
      display: 'inline-block', minWidth: '2ch',
    }}>
      {displayed}
      <span style={{
        display: 'inline-block', width: '3px', height: '0.85em',
        background: 'linear-gradient(135deg,#6C63FF,#FF6584)',
        marginLeft: '2px', verticalAlign: 'text-bottom',
        animation: 'cursor-blink 1s step-end infinite',
      }} />
    </span>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HeroSection() {
  const config = useSiteConfig()
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 40, damping: 30 })
  const springY = useSpring(mouseY, { stiffness: 40, damping: 30 })

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left - rect.width / 2) / 20)
    mouseY.set((e.clientY - rect.top - rect.height / 2) / 20)
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      style={{ position: 'relative', minHeight: '100svh', display: 'flex', alignItems: 'center', overflow: 'hidden', background: '#0A0A14' }}
    >
      {/* cursor-blink keyframe */}

      {/* ── Background layers ───────────────────────────────────────────── */}
      {/* Dot grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.18) 1px,transparent 1px)', backgroundSize: '36px 36px', opacity: 0.6 }} />

      {/* Animated gradient orbs */}
      <motion.div style={{ x: springX, y: springY, position: 'absolute', top: '-15rem', left: '-10rem', width: '50rem', height: '50rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.22) 0%,transparent 65%)', pointerEvents: 'none', filter: 'blur(1px)' }}
        animate={{ scale: [1, 1.06, 1], rotate: [0, 10, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div style={{ position: 'absolute', bottom: '-12rem', right: '-8rem', width: '44rem', height: '44rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.18) 0%,transparent 65%)', pointerEvents: 'none' }}
        animate={{ scale: [1, 0.94, 1.04, 1], x: [0, -20, 10, 0] }} transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
      />
      {/* Central glow */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-60%)', width: '40rem', height: '30rem', background: 'radial-gradient(ellipse,rgba(108,99,255,0.08) 0%,transparent 70%)', pointerEvents: 'none' }} />

      {/* Horizontal scan lines (subtle) */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(108,99,255,0.015) 3px,rgba(108,99,255,0.015) 4px)', pointerEvents: 'none' }} />

      {/* ── Content ─────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '6rem 1.5rem 5rem', position: 'relative', zIndex: 10, width: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem', alignItems: 'center' }} className="hero-layout">

          {/* LEFT — text content */}
          <div>
            {/* Status badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', padding: '0.4rem 1rem 0.4rem 0.5rem', borderRadius: '9999px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', marginBottom: '2rem' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.2rem 0.625rem', borderRadius: '9999px', background: 'rgba(16,185,129,0.15)', fontSize: '0.7rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
                Live
              </span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#8B8FA8' }}>Available for new projects</span>
            </motion.div>

            {/* Main headline */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h1 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,5.5vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', color: '#F1F1F1', margin: '0 0 1rem' }}>
                <motion.span
                  initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                  style={{ display: 'block' }}
                >
                  We Build
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.45 }}
                  style={{ display: 'block', minHeight: '1.1em' }}
                >
                  <TypingWord />
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.6 }}
                  style={{ display: 'block', color: '#8B8FA8', fontWeight: 700 }}
                >
                  That Convert
                </motion.span>
              </h1>
            </motion.div>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }}
              style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2vw,1.125rem)', lineHeight: 1.75, maxWidth: '34rem', margin: '0 0 2.5rem' }}
            >
              From landing pages to full-stack SaaS platforms — we ship fast, scalable, SEO-optimised digital products for businesses across India.
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.5 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginBottom: '3rem' }}
            >
              <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 8px 32px rgba(108,99,255,0.45)', transition: 'all 0.2s' }}>
                View Our Packages <ArrowRight size={17} />
              </Link>
              <a href={waLink(config.whatsapp, WA_MESSAGES.projectDiscussion(config.companyName))} target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 1.875rem', borderRadius: '14px', background: 'transparent', color: '#F1F1F1', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                <MessageCircle size={17} /> Chat on WhatsApp
              </a>
            </motion.div>

            {/* Trust row */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.6 }}
              style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}
            >
              {/* Star rating */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} style={{ color:'#F59E0B', fill:'#F59E0B' }} />)}
                </div>
                <span style={{ fontSize: '0.8125rem', color: '#8B8FA8' }}>5.0 rated</span>
              </div>
              <div style={{ width: '1px', height: '1.25rem', background: 'rgba(255,255,255,0.1)' }} />
              {/* Client faces */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ display: 'flex' }}>
                  {['#6C63FF','#FF6584','#10B981'].map((c, i) => (
                    <div key={i} style={{ width: '1.75rem', height: '1.75rem', borderRadius: '50%', background: `linear-gradient(135deg,${c},${c}88)`, border: '2px solid #0A0A14', marginLeft: i > 0 ? '-0.5rem' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, color: '#fff' }}>
                      {['SK','PR','AR'][i]}
                    </div>
                  ))}
                </div>
                <span style={{ fontSize: '0.8125rem', color: '#8B8FA8' }}>30+ happy clients</span>
              </div>
              <div style={{ width: '1px', height: '1.25rem', background: 'rgba(255,255,255,0.1)' }} />
              {/* Checkmark */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <CheckCircle2 size={14} style={{ color: '#10B981' }} />
                <span style={{ fontSize: '0.8125rem', color: '#8B8FA8' }}>50+ projects shipped</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT — visual card mockup */}
          <motion.div
            initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            className="hero-visual"
          >

            {/* Floating tech badges */}
            <TechBadge icon={<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#00D8FF" d="M12 10.11c1.03 0 1.87.84 1.87 1.89 0 1-.84 1.85-1.87 1.85-1.03 0-1.87-.85-1.87-1.85 0-1.05.84-1.89 1.87-1.89M7.37 20c.63.38 2.01-.2 3.6-1.7-.52-.59-1.03-1.23-1.51-1.9a22.7 22.7 0 0 1-2.4-.36c-.51 2.14-.32 3.61.31 3.96m.71-5.74-.29-.51c-.11.29-.22.58-.29.86.27.06.57.11.88.16l-.3-.51m6.54-.76.81-1.5-.81-1.5c-.3-.53-.62-1-.91-1.47C13.17 9 12.6 9 12 9c-.6 0-1.17 0-1.71.03-.29.47-.61.94-.91 1.47L8.57 12l.81 1.5c.3.53.62 1 .91 1.47.54.03 1.11.03 1.71.03.6 0 1.17 0 1.71-.03.29-.47.61-.94.91-1.47m-7.07-9.5c-.63.35-.82 1.82-.31 3.96.77-.18 1.57-.32 2.4-.36.48-.67.99-1.31 1.51-1.9-1.59-1.5-2.97-2.08-3.6-1.7M19.1 4c-1.63-1.11-5.03.65-8.1 4.45C14.19 8.83 17 10.27 19 12c-.24-2.72-1.23-5.26-1.87-5.96a3 3 0 0 0-.03-2.04M16.65 20c.63-.35.82-1.82.31-3.96-.77.18-1.57.32-2.4.36-.48.67-.99 1.31-1.51 1.9 1.59 1.5 2.97 2.08 3.6 1.7m2.45-5c.51-2.14.32-3.61-.31-3.96-.63-.38-2.01.2-3.6 1.7.52.59 1.03 1.23 1.51 1.9.83.04 1.63.18 2.4.36M12 4c2.57 3.26 4.17 7.42 4 12-1.37.33-2.72.5-4 .5s-2.63-.17-4-.5c-.17-4.58 1.43-8.74 4-12"/></svg>} label="React + Next.js" style={{ top: '8%', left: '-2rem' }} />
            <TechBadge icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="#FFCA28"><path d="M3.89 15.67L2 19.62 3.89 24l9.89-5.71L3.89 15.67zM3.89 8.33L13.78 2.67 3.89-.67 2 3.28l1.89 5.05zM13.78 12l-9.89 5.71L3.89 19.62l9.89-3.33V12zM0 10.67v2.66l3.89 1.34-3.89-4zM20.11 7.62L22 4 13.78 0 13.78 7.62l6.33 0zM13.78 16.29V24L22 20l-1.89-3.67-6.33-.04z"/></svg>} label="Firebase" style={{ top: '8%', right: '-2rem' }} />
            <TechBadge icon={<div style={{ width: 16, height: 16, borderRadius: '4px', background: 'linear-gradient(135deg,#06B6D4,#3B82F6)' }} />} label="Tailwind CSS" style={{ bottom: '15%', left: '-3rem' }} />
            <TechBadge icon={<Zap size={14} style={{ color: '#F59E0B' }} />} label="Framer Motion" style={{ bottom: '15%', right: '-2rem' }} />

            {/* Main dashboard card */}
            <motion.div
              animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ width: '100%', maxWidth: '26rem', position: 'relative' }}
            >
              {/* Glow behind card */}
              <div style={{ position: 'absolute', inset: '-2rem', background: 'radial-gradient(ellipse,rgba(108,99,255,0.2),transparent 70%)', pointerEvents: 'none', borderRadius: '50%' }} />

              <div style={{ background: 'rgba(22,22,38,0.95)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '1.5rem', boxShadow: '0 40px 80px rgba(0,0,0,0.5)', position: 'relative', overflow: 'hidden' }}>
                {/* Card top gradient line */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)' }} />

                {/* Browser bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '0.375rem' }}>
                    {['#FF5F56','#FFBD2E','#27C93F'].map(c => <div key={c} style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', background: c }} />)}
                  </div>
                  <div style={{ flex: 1, height: '1.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', paddingLeft: '0.75rem', gap: '0.375rem' }}>
                    <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#10B981' }} />
                    <span style={{ fontSize: '0.7rem', color: '#4A4D6A' }}>lockydev.com</span>
                  </div>
                </div>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {[{ label:'Revenue', val:'₹2.4L', color:'#10B981' }, { label:'Projects', val:'50+', color:'#6C63FF' }, { label:'Clients', val:'30+', color:'#FF6584' }].map(({ label, val, color }) => (
                    <div key={label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '0.875rem 0.75rem', textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.25rem', color, lineHeight: 1 }}>{val}</div>
                      <div style={{ fontSize: '0.6875rem', color: '#4A4D6A', marginTop: '0.25rem' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Progress bars */}
                {[{ label:'Performance', pct:98, color:'#10B981' }, { label:'SEO Score', pct:95, color:'#6C63FF' }, { label:'Accessibility', pct:100, color:'#FF6584' }].map(({ label, pct, color }, i) => (
                  <div key={label} style={{ marginBottom: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#8B8FA8' }}>{label}</span>
                      <span style={{ fontSize: '0.75rem', color, fontWeight: 700 }}>{pct}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.2, delay: 0.8 + i * 0.15, ease: 'easeOut' }}
                        style={{ height: '100%', background: `linear-gradient(135deg,${color},${color}99)`, borderRadius: '999px' }}
                      />
                    </div>
                  </div>
                ))}

                {/* Recent project rows */}
                <div style={{ marginTop: '1.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {[
                    { name:'E-Commerce Platform', tag:'Web App', color:'#6C63FF', status:'Delivered' },
                    { name:'Restaurant Website', tag:'Website', color:'#10B981', status:'In Progress' },
                  ].map(({ name, tag, color, status }) => (
                    <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ width: '2rem', height: '2rem', borderRadius: '8px', background: `${color}20`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: color }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#F1F1F1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{name}</p>
                        <p style={{ fontSize: '0.65rem', color: '#4A4D6A', margin: 0 }}>{tag}</p>
                      </div>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.15rem 0.5rem', borderRadius: '9999px', background: status === 'Delivered' ? 'rgba(16,185,129,0.12)' : 'rgba(108,99,255,0.12)', color: status === 'Delivered' ? '#10B981' : '#6C63FF', border: `1px solid ${status === 'Delivered' ? 'rgba(16,185,129,0.2)' : 'rgba(108,99,255,0.2)'}`, whiteSpace: 'nowrap' }}>
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ── Stats strip ───────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.6 }}
          style={{ marginTop: '4rem', paddingTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '2rem' }}
          className="stats-strip"
        >
          {[
            { n: 50, suffix: '+', label: 'Projects Shipped',  icon: <Code2 size={18} style={{ color:'#6C63FF' }} /> },
            { n: 30, suffix: '+', label: 'Happy Clients',     icon: <Users size={18} style={{ color:'#FF6584' }} /> },
            { n:  3, suffix: '+', label: 'Years Experience',  icon: <Globe size={18} style={{ color:'#10B981' }} /> },
            { n: 24, suffix:'/7', label: 'Support Available', icon: <Zap  size={18} style={{ color:'#F59E0B' }} /> },
          ].map(({ n, suffix, label, icon }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {icon}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.75rem', lineHeight: 1, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  <Counter to={n} suffix={suffix} />
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#4A4D6A', marginTop: '0.2rem' }}>{label}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '10rem', background: 'linear-gradient(to bottom,transparent,#0A0A14)', pointerEvents: 'none' }} />
    </section>
  )
}
