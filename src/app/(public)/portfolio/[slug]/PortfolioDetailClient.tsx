'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, ExternalLink, ArrowLeft, ArrowRight,
  Globe, Code2, Smartphone, Search, Settings, Cpu, Layers,
  Calendar, Tag, User, X, ChevronLeft, ChevronRight as ChevRight,
  ZoomIn, Play, Share2, Check,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import CTABanner from '@/components/public/CTABanner'
import { cloudImg } from '@/lib/utils'
import type { PortfolioProject } from '@/types'

// ── Category config ───────────────────────────────────────────────────────────
const CAT: Record<string, {
  label: string
  icon: React.FC<{ size?: number; style?: React.CSSProperties }>
  color: string
  grad: string
}> = {
  website:     { label: 'Website',     icon: Globe,      color: '#10B981', grad: 'rgba(16,185,129,0.18),rgba(108,99,255,0.06)'  },
  webapp:      { label: 'Web App',     icon: Code2,      color: '#6C63FF', grad: 'rgba(108,99,255,0.18),rgba(255,101,132,0.06)' },
  mobileapp:   { label: 'Mobile App',  icon: Smartphone, color: '#FF6584', grad: 'rgba(255,101,132,0.18),rgba(108,99,255,0.06)' },
  seo:         { label: 'SEO',         icon: Search,     color: '#F59E0B', grad: 'rgba(245,158,11,0.18),rgba(239,68,68,0.06)'   },
  uiux:        { label: 'UI/UX',       icon: Cpu,        color: '#3B82F6', grad: 'rgba(59,130,246,0.18),rgba(108,99,255,0.06)'  },
  maintenance: { label: 'Maintenance', icon: Settings,   color: '#EC4899', grad: 'rgba(236,72,153,0.18),rgba(245,158,11,0.06)'  },
}

// ── Lightbox ──────────────────────────────────────────────────────────────────
function Lightbox({
  images, index, onClose,
}: { images: string[]; index: number; onClose: () => void }) {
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
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.96)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}
      onClick={onClose}
    >
      {/* Close */}
      <button onClick={onClose}
        style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', zIndex: 10 }}>
        <X size={18} />
      </button>
      {/* Prev */}
      {images.length > 1 && (
        <button onClick={e => { e.stopPropagation(); setCur(c => (c - 1 + images.length) % images.length) }}
          style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', width: '2.75rem', height: '2.75rem', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
          <ChevronLeft size={20} />
        </button>
      )}
      {/* Image */}
      <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '82vh', width: '100%', aspectRatio: '16/9' }} onClick={e => e.stopPropagation()}>
        <Image src={images[cur]} alt={`Screenshot ${cur + 1}`} fill style={{ objectFit: 'contain' }} />
      </div>
      {/* Next */}
      {images.length > 1 && (
        <button onClick={e => { e.stopPropagation(); setCur(c => (c + 1) % images.length) }}
          style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', width: '2.75rem', height: '2.75rem', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
          <ChevRight size={20} />
        </button>
      )}
      {/* Dots */}
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
          {images.map((_, i) => (
            <button key={i} onClick={e => { e.stopPropagation(); setCur(i) }}
              style={{ width: i === cur ? '1.75rem' : '0.5rem', height: '0.5rem', borderRadius: '999px', background: i === cur ? '#6C63FF' : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }} />
          ))}
        </div>
      )}
      <p style={{ position: 'absolute', bottom: '1.25rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>
        {cur + 1} / {images.length} · Press ← → to navigate · Esc to close
      </p>
    </motion.div>
  )
}

// ── Related card ──────────────────────────────────────────────────────────────
function RelatedCard({ project }: { project: PortfolioProject }) {
  const cfg = CAT[project.category] || { label: project.category, icon: Layers, color: '#6C63FF', grad: '' }
  return (
    <Link href={`/portfolio/${project.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
      <motion.article
        whileHover={{ y: -5, borderColor: `${cfg.color}30`, boxShadow: `0 16px 40px ${cfg.color}12`, transition: { duration: 0.22 } }}
        style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', overflow: 'hidden' }}
      >
        <div style={{ position: 'relative', aspectRatio: '16/10', background: `linear-gradient(135deg,${cfg.grad || cfg.color + '18,transparent'})`, flexShrink: 0 }}>
          {project.thumbnail
            ? <Image src={project.thumbnail} alt={project.title} fill style={{ objectFit: 'cover', objectPosition: 'top' }} sizes="(max-width:768px) 100vw,33vw" />
            : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><cfg.icon size={28} style={{ color: cfg.color, opacity: 0.35 }} /></div>
          }
        </div>
        <div style={{ padding: '1rem 1.125rem' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: cfg.color, display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cfg.label}</span>
          <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', margin: '0 0 0.25rem', lineHeight: 1.35 }}>{project.title}</p>
          {project.client && <p style={{ fontSize: '0.75rem', color: '#4A4D6A', margin: 0 }}>{project.client}</p>}
        </div>
      </motion.article>
    </Link>
  )
}

// ── Share button ──────────────────────────────────────────────────────────────
function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1rem', borderRadius: '10px', background: copied ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.1)'}`, color: copied ? '#10B981' : '#8B8FA8', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' }}>
      {copied ? <Check size={13} /> : <Share2 size={13} />}
      {copied ? 'Copied!' : 'Share'}
    </button>
  )
}

// ── Detail row in sidebar ─────────────────────────────────────────────────────
function DetailRow({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ width: '2rem', height: '2rem', borderRadius: '8px', background: `${color}12`, border: `1px solid ${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.1rem' }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#4A4D6A', marginBottom: '0.2rem' }}>{label}</span>
        <span style={{ fontSize: '0.875rem', color: '#F1F1F1', fontWeight: 500, wordBreak: 'break-word' }}>{value}</span>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PortfolioDetailClient({
  project, related,
}: { project: PortfolioProject; related: PortfolioProject[] }) {
  const cfg = CAT[project.category] || { label: project.category, icon: Layers, color: '#6C63FF', grad: '' }

  // All images for lightbox: thumbnail + gallery
  const allImages = [
    ...(project.thumbnail ? [project.thumbnail] : []),
    ...(project.images || []),
  ]
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  return (
    <>
      {/* ── Lightbox ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <Lightbox images={allImages} index={lightboxIdx} onClose={() => setLightboxIdx(null)} />
        )}
      </AnimatePresence>

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 0 3.5rem', position: 'relative', overflow: 'hidden' }}>
        {/* BG orb */}
        <div style={{ position: 'absolute', top: '-12rem', right: '-10rem', width: '44rem', height: '44rem', borderRadius: '50%', background: `radial-gradient(circle,${cfg.color}12 0%,transparent 65%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.08) 1px,transparent 1px)', backgroundSize: '36px 36px', opacity: 0.4, pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#F1F1F1' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#8B8FA8' }}>
              Home
            </Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <Link href="/portfolio" style={{ color: '#8B8FA8', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#F1F1F1' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#8B8FA8' }}>
              Portfolio
            </Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '22rem' }}>{project.title}</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible">
            {/* Badges */}
            <motion.div variants={fadeUp} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.35rem 0.875rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                <cfg.icon size={13} />{cfg.label}
              </span>
              {project.isFeatured && (
                <span style={{ padding: '0.35rem 0.875rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', boxShadow: '0 2px 12px rgba(108,99,255,0.35)' }}>
                  ★ Featured Project
                </span>
              )}
              {project.client && (
                <span style={{ fontSize: '0.8rem', color: '#8B8FA8', fontWeight: 500 }}>for {project.client}</span>
              )}
            </motion.div>

            {/* Title */}
            <motion.h1 variants={fadeUp}
              style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2rem,5.5vw,3.75rem)', lineHeight: 1.08, letterSpacing: '-0.03em', color: '#F1F1F1', marginBottom: '1.375rem', maxWidth: '44rem' }}>
              {project.title}
            </motion.h1>

            {/* Description teaser */}
            {project.description && (
              <motion.p variants={fadeUp}
                style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2vw,1.125rem)', lineHeight: 1.8, maxWidth: '40rem', marginBottom: '2rem' }}>
                {project.description.length > 220 ? project.description.slice(0, 220).trim() + '…' : project.description}
              </motion.p>
            )}

            {/* Action buttons */}
            <motion.div variants={fadeUp} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.8125rem 1.625rem', borderRadius: '13px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 8px 28px rgba(108,99,255,0.4)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = '0 12px 36px rgba(108,99,255,0.5)' }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'none'; el.style.boxShadow = '0 8px 28px rgba(108,99,255,0.4)' }}>
                  <ExternalLink size={15} /> Live Demo
                </a>
              )}
              <Link href="/portfolio"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.8125rem 1.625rem', borderRadius: '13px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#8B8FA8', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none', transition: 'all 0.2s' }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.08)'; el.style.color = '#F1F1F1' }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.04)'; el.style.color = '#8B8FA8' }}>
                <ArrowLeft size={15} /> All Projects
              </Link>
              <ShareButton title={project.title} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── HERO IMAGE ───────────────────────────────────────────────── */}
      <section style={{ padding: '0 0 5rem' }}>
        <div className="container">
          <motion.div variants={fadeUp} initial="hidden" animate="visible"
            style={{ borderRadius: '24px', overflow: 'hidden', aspectRatio: '16/8', position: 'relative', border: '1px solid rgba(255,255,255,0.08)', cursor: allImages.length > 0 ? 'zoom-in' : 'default', background: `linear-gradient(135deg,${cfg.color}12,rgba(255,101,132,0.06))` }}
            onClick={() => allImages.length > 0 && setLightboxIdx(0)}
          >
            {project.thumbnail ? (
              <Image src={cloudImg.hero(project.thumbnail)} alt={project.title} fill
                style={{ objectFit: 'cover', objectPosition: 'top' }} priority
                sizes="100vw" />
            ) : (
              <>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ width: '7rem', height: '7rem', borderRadius: '28px', background: `${cfg.color}15`, border: `2px solid ${cfg.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <cfg.icon size={40} style={{ color: cfg.color }} />
                  </div>
                  <p style={{ color: '#4A4D6A', fontSize: '0.875rem' }}>No preview image uploaded</p>
                </div>
              </>
            )}
            {/* Zoom hint */}
            {project.thumbnail && (
              <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.4rem 0.875rem', borderRadius: '8px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem', fontWeight: 500 }}>
                <ZoomIn size={12} /> Click to enlarge
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── MAIN CONTENT: two-column ─────────────────────────────────── */}
      <section style={{ paddingBottom: '5rem' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="pf-detail-grid">

            {/* ── LEFT ──────────────────────────────────────────────── */}
            <div style={{ minWidth: 0 }}>

              {/* Full description */}
              {project.description && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '3rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <span style={{ display: 'block', width: '3px', height: '1.375rem', background: `linear-gradient(to bottom,${cfg.color},${cfg.color}55)`, borderRadius: '999px', flexShrink: 0 }} />
                    About This Project
                  </h2>
                  <div style={{ color: '#8B8FA8', lineHeight: 1.85, fontSize: '0.9375rem' }}>
                    {project.description.split('\n').filter(Boolean).map((para, i) => (
                      <p key={i} style={{ marginBottom: '1rem' }}>{para}</p>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Tech stack */}
              {project.techStack?.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '3rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <span style={{ display: 'block', width: '3px', height: '1.375rem', background: `linear-gradient(to bottom,${cfg.color},${cfg.color}55)`, borderRadius: '999px', flexShrink: 0 }} />
                    Technologies Used
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
                    {project.techStack.map(t => (
                      <span key={t} style={{ padding: '0.45rem 1.125rem', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 600, background: `${cfg.color}10`, border: `1px solid ${cfg.color}25`, color: cfg.color, letterSpacing: '0.01em' }}>{t}</span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Video */}
              {project.videoUrl && (
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '3rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <span style={{ display: 'block', width: '3px', height: '1.375rem', background: `linear-gradient(to bottom,${cfg.color},${cfg.color}55)`, borderRadius: '999px', flexShrink: 0 }} />
                    <Play size={16} style={{ color: cfg.color }} /> Demo Video
                  </h2>
                  <div style={{ borderRadius: '18px', overflow: 'hidden', aspectRatio: '16/9', background: '#12121F', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <iframe src={project.videoUrl} title="Project demo" style={{ width: '100%', height: '100%', border: 'none' }} allowFullScreen />
                  </div>
                </motion.div>
              )}

              {/* Gallery */}
              {project.images?.length > 0 && (
                <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
                  style={{ marginBottom: '3rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <span style={{ display: 'block', width: '3px', height: '1.375rem', background: `linear-gradient(to bottom,${cfg.color},${cfg.color}55)`, borderRadius: '999px', flexShrink: 0 }} />
                    Project Gallery
                    <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#4A4D6A', marginLeft: '0.25rem' }}>({project.images.length} image{project.images.length !== 1 ? 's' : ''})</span>
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.875rem' }} className="pf-gallery-grid">
                    {project.images.map((img, i) => (
                      <motion.div key={i} variants={fadeUp}
                        onClick={() => setLightboxIdx(i + (project.thumbnail ? 1 : 0))}
                        style={{ borderRadius: '14px', overflow: 'hidden', aspectRatio: '16/10', position: 'relative', background: '#12121F', border: '1px solid rgba(255,255,255,0.07)', cursor: 'zoom-in' }}
                        whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                      >
                        <Image src={cloudImg.gallery(img)} alt={`${project.title} screenshot ${i + 1}`} fill
                          style={{ objectFit: 'cover', objectPosition: 'top', transition: 'transform 0.4s' }}
                          sizes="(max-width:768px) 50vw,33vw" />
                        {/* Zoom overlay */}
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.25s' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.35)' }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0)' }}>
                          <ZoomIn size={22} style={{ color: '#fff', opacity: 0, transition: 'opacity 0.25s' }} className="pf-zoom-icon" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* CTA row at bottom of left */}
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
                style={{ display: 'flex', gap: '1rem', padding: '1.5rem', background: `linear-gradient(135deg,${cfg.color}08,rgba(255,101,132,0.04))`, border: `1px solid ${cfg.color}20`, borderRadius: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '14rem' }}>
                  <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', marginBottom: '0.25rem' }}>Like what you see?</p>
                  <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', margin: 0 }}>We can build something similar for your business. Get a free quote.</p>
                </div>
                <Link href="/contact"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(108,99,255,0.35)' }}>
                  Get a Similar Project <ArrowRight size={14} />
                </Link>
              </motion.div>
            </div>

            {/* ── RIGHT: STICKY DETAILS CARD ────────────────────────── */}
            <div>
              <div style={{ position: 'sticky', top: '6rem' }}>

                {/* Project details card */}
                <motion.div variants={fadeUp} initial="hidden" animate="visible"
                  style={{ background: 'rgba(22,22,38,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '22px', overflow: 'hidden', backdropFilter: 'blur(20px)', boxShadow: '0 24px 60px rgba(0,0,0,0.4)', marginBottom: '1.25rem' }}>
                  {/* Top accent line */}
                  <div style={{ height: '3px', background: `linear-gradient(90deg,${cfg.color},${cfg.color}50)` }} />

                  <div style={{ padding: '1.625rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', marginBottom: '1.375rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <cfg.icon size={15} style={{ color: cfg.color }} /> Project Details
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <DetailRow
                        icon={<Tag size={13} style={{ color: cfg.color }} />}
                        label="Category" value={cfg.label} color={cfg.color}
                      />
                      {project.client && (
                        <DetailRow
                          icon={<User size={13} style={{ color: '#6C63FF' }} />}
                          label="Client" value={project.client} color="#6C63FF"
                        />
                      )}
                      {project.completedAt && (
                        <DetailRow
                          icon={<Calendar size={13} style={{ color: '#10B981' }} />}
                          label="Completed"
                          value={new Date(project.completedAt as string).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                          color="#10B981"
                        />
                      )}
                      {project.techStack?.length > 0 && (
                        <DetailRow
                          icon={<Code2 size={13} style={{ color: '#FF6584' }} />}
                          label="Tech Stack"
                          value={project.techStack.join(' · ')}
                          color="#FF6584"
                        />
                      )}
                      {project.liveUrl && (
                        <DetailRow
                          icon={<Globe size={13} style={{ color: '#F59E0B' }} />}
                          label="Live URL"
                          value={project.liveUrl.replace(/^https?:\/\//, '')}
                          color="#F59E0B"
                        />
                      )}
                    </div>

                    {/* Live site CTA */}
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.8125rem', borderRadius: '13px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 4px 20px rgba(108,99,255,0.35)', marginTop: '1.5rem', transition: 'transform 0.2s, box-shadow 0.2s' }}
                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = '0 8px 28px rgba(108,99,255,0.5)' }}
                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'none'; el.style.boxShadow = '0 4px 20px rgba(108,99,255,0.35)' }}>
                        <ExternalLink size={15} /> Visit Live Site
                      </a>
                    )}
                  </div>
                </motion.div>

                {/* "Start a project" nudge card */}
                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay: 0.15 }}
                  style={{ background: `linear-gradient(135deg,${cfg.color}0C,rgba(255,101,132,0.04))`, border: `1px solid ${cfg.color}20`, borderRadius: '18px', padding: '1.375rem' }}>
                  <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>Want a similar project?</p>
                  <p style={{ color: '#8B8FA8', fontSize: '0.8rem', lineHeight: 1.6, marginBottom: '1.125rem' }}>
                    Get a free consultation and fixed-price proposal within 24 hours.
                  </p>
                  <Link href="/contact"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', padding: '0.75rem', borderRadius: '12px', background: `${cfg.color}15`, border: `1px solid ${cfg.color}30`, color: cfg.color, fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none', transition: 'all 0.2s' }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = `${cfg.color}25` }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = `${cfg.color}15` }}>
                    Get a Free Quote <ArrowRight size={14} />
                  </Link>
                </motion.div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── RELATED PROJECTS ─────────────────────────────────────────── */}
      {related.length > 0 && (
        <section style={{ padding: '4rem 0 5rem', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: cfg.color, marginBottom: '0.375rem' }}>More {cfg.label} Work</p>
                <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.375rem', color: '#F1F1F1', margin: 0 }}>Related Projects</h2>
              </div>
              <Link href="/portfolio"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.625rem 1.25rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.875rem', color: '#8B8FA8', textDecoration: 'none', fontWeight: 600, transition: 'all 0.2s' }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.color = '#F1F1F1'; el.style.borderColor = 'rgba(255,255,255,0.2)' }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.color = '#8B8FA8'; el.style.borderColor = 'rgba(255,255,255,0.1)' }}>
                View All Portfolio <ArrowRight size={14} />
              </Link>
            </div>
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.25rem' }}
              className="pf-related-grid">
              {related.map(p => <RelatedCard key={p.id} project={p} />)}
            </motion.div>
          </div>
        </section>
      )}

      <CTABanner />

      <style>{`
        /* Two-column layout — left content + right sticky sidebar */
        .pf-detail-grid  { grid-template-columns: 1fr; }
        .pf-gallery-grid { grid-template-columns: repeat(2,1fr); }
        .pf-related-grid { grid-template-columns: 1fr; }

        @media (min-width: 640px) {
          .pf-related-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          /* Left col takes available space; right sidebar is fixed 340px */
          .pf-detail-grid { grid-template-columns: 1fr 340px !important; }
          .pf-related-grid { grid-template-columns: repeat(3,1fr) !important; }
        }
        @media (min-width: 1280px) {
          .pf-gallery-grid { grid-template-columns: repeat(3,1fr) !important; }
        }

        /* Gallery hover zoom icon */
        .pf-zoom-icon { opacity: 0 !important; }
        div:hover > .pf-zoom-icon,
        div:hover .pf-zoom-icon { opacity: 1 !important; }
      `}</style>
    </>
  )
}
