'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, ExternalLink, ArrowRight,
  Globe, Code2, Smartphone, Search, Settings, Cpu,
  Calendar, Layers, LayoutGrid, List,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from '@/components/public/SectionHeading'
import CTABanner from '@/components/public/CTABanner'
import type { PortfolioProject, PackageCategory } from '@/types'

// ── Category config ───────────────────────────────────────────────────────────
const CAT: Record<string, { label: string; icon: React.FC<{ size?: number; style?: React.CSSProperties }>; color: string; grad: string }> = {
  all:         { label: 'All Work',    icon: Layers,      color: '#6C63FF', grad: 'rgba(108,99,255,0.18),rgba(255,101,132,0.08)' },
  website:     { label: 'Website',     icon: Globe,       color: '#10B981', grad: 'rgba(16,185,129,0.18),rgba(108,99,255,0.06)'  },
  webapp:      { label: 'Web App',     icon: Code2,       color: '#6C63FF', grad: 'rgba(108,99,255,0.18),rgba(255,101,132,0.06)' },
  mobileapp:   { label: 'Mobile App',  icon: Smartphone,  color: '#FF6584', grad: 'rgba(255,101,132,0.18),rgba(108,99,255,0.06)' },
  seo:         { label: 'SEO',         icon: Search,      color: '#F59E0B', grad: 'rgba(245,158,11,0.18),rgba(239,68,68,0.06)'   },
  uiux:        { label: 'UI/UX',       icon: Cpu,         color: '#3B82F6', grad: 'rgba(59,130,246,0.18),rgba(108,99,255,0.06)'  },
  maintenance: { label: 'Maintenance', icon: Settings,    color: '#EC4899', grad: 'rgba(236,72,153,0.18),rgba(245,158,11,0.06)'  },
}

// ── Static fallback (shown when DB is empty) ──────────────────────────────────
const FALLBACK: PortfolioProject[] = [
  { id:'1', slug:'ecom-platform',      title:'E-Commerce Platform',       client:'ShopNexa',    category:'webapp',    thumbnail:'', images:[], videoUrl:'', description:'Full-stack e-commerce with inventory, payments, and admin dashboard.', techStack:['Next.js','Firebase','Razorpay','Tailwind'], liveUrl:'', isFeatured:true,  displayOrder:1, createdAt:'' },
  { id:'2', slug:'restaurant-website', title:'Restaurant Website',         client:'Spice Garden', category:'website',  thumbnail:'', images:[], videoUrl:'', description:'Animated brand website with reservation system and menu management.', techStack:['Next.js','Framer Motion','Firebase'],           liveUrl:'', isFeatured:true,  displayOrder:2, createdAt:'' },
  { id:'3', slug:'saas-dashboard',     title:'SaaS Analytics Dashboard',   client:'DataFlow',    category:'webapp',    thumbnail:'', images:[], videoUrl:'', description:'Real-time dashboard with charts, exports, and multi-tenant architecture.', techStack:['React','Firebase','Recharts'],              liveUrl:'', isFeatured:true,  displayOrder:3, createdAt:'' },
  { id:'4', slug:'fitness-app',        title:'Fitness Tracker App',        client:'FitLife',     category:'mobileapp', thumbnail:'', images:[], videoUrl:'', description:'Cross-platform React Native app with workout logging and coaching.',    techStack:['React Native','Firebase','Expo'],               liveUrl:'', isFeatured:false, displayOrder:4, createdAt:'' },
  { id:'5', slug:'agency-website',     title:'Creative Agency Site',       client:'Studio Zero', category:'website',   thumbnail:'', images:[], videoUrl:'', description:'Award-worthy agency site with 3D effects and WebGL background.',         techStack:['Next.js','Three.js','Framer Motion'],          liveUrl:'', isFeatured:false, displayOrder:5, createdAt:'' },
  { id:'6', slug:'inventory-system',   title:'Inventory Management System',client:'StockMaster', category:'webapp',    thumbnail:'', images:[], videoUrl:'', description:'Enterprise stock tracking with barcode scanning and supplier management.', techStack:['React','Firebase','Node.js'],                liveUrl:'', isFeatured:false, displayOrder:6, createdAt:'' },
  { id:'7', slug:'food-delivery',      title:'Food Delivery App',          client:'QuickBites',  category:'mobileapp', thumbnail:'', images:[], videoUrl:'', description:'Real-time food ordering app with GPS tracking and multiple restaurants.',  techStack:['React Native','Firebase','Expo','Maps'],       liveUrl:'', isFeatured:false, displayOrder:7, createdAt:'' },
  { id:'8', slug:'hrms-platform',      title:'HR Management Platform',     client:'PeopleFirst', category:'webapp',    thumbnail:'', images:[], videoUrl:'', description:'Complete HRMS with payroll, attendance, and employee self-service.',       techStack:['Next.js','Firebase'],                           liveUrl:'', isFeatured:false, displayOrder:8, createdAt:'' },
]

// ── Thumbnail placeholder ─────────────────────────────────────────────────────
function ProjectThumbnail({ project, objectPosition = 'center' }: { project: PortfolioProject; objectPosition?: string }) {
  const cfg = CAT[project.category] || CAT.webapp
  if (project.thumbnail) {
    return (
      <Image
        src={project.thumbnail}
        alt={project.title}
        fill
        sizes="(max-width:768px) 100vw,(max-width:1024px) 50vw,33vw"
        style={{ objectFit: 'cover', objectPosition }}
      />
    )
  }
  // Decorative placeholder
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg,${cfg.grad})` }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1px)', backgroundSize: '24px 24px' }} />
      {/* Geometric shapes */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: '7rem', height: '7rem' }}>
          <div style={{ position: 'absolute', inset: 0, border: `2px solid ${cfg.color}30`, borderRadius: '50%', animation: 'port-spin 20s linear infinite' }} />
          <div style={{ position: 'absolute', inset: '0.75rem', border: `1px solid ${cfg.color}20`, borderRadius: '50%' }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '10px', background: `${cfg.color}20`, border: `1px solid ${cfg.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <cfg.icon size={18} style={{ color: cfg.color }} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ── Grid card ─────────────────────────────────────────────────────────────────
function GridCard({ project }: { project: PortfolioProject }) {
  const cfg = CAT[project.category] || CAT.webapp
  return (
    <motion.article variants={fadeUp}
      style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column' }}
      whileHover={{ y: -6, boxShadow: `0 20px 60px ${cfg.color}18`, borderColor: `${cfg.color}25`, transition: { duration: 0.25 } }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden', flexShrink: 0 }} className="port-thumb">
        <ProjectThumbnail project={project} />
        {/* Hover overlay */}
        <div className="port-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,20,0.88)', opacity: 0, transition: 'opacity 0.3s', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', textAlign: 'center', margin: 0 }}>{project.title}</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {project.techStack?.slice(0, 3).map(t => (
              <span key={t} style={{ padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 500, background: 'rgba(255,255,255,0.08)', color: '#8B8FA8', border: '1px solid rgba(255,255,255,0.1)' }}>{t}</span>
            ))}
          </div>
          <Link href={`/portfolio/${project.slug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1.125rem', borderRadius: '10px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none', boxShadow: '0 4px 16px rgba(108,99,255,0.4)' }}>
            <ExternalLink size={13} /> View Project
          </Link>
        </div>
        {/* Featured badge */}
        {project.isFeatured && (
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', padding: '0.2rem 0.625rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', boxShadow: '0 2px 12px rgba(108,99,255,0.4)' }}>
            Featured
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '1.25rem 1.375rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span style={{ padding: '0.2rem 0.625rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 600, background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
            {cfg.label}
          </span>
          {project.client && (
            <span style={{ fontSize: '0.7rem', color: '#4A4D6A', fontWeight: 500 }}>{project.client}</span>
          )}
        </div>
        <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', lineHeight: 1.35, margin: 0 }}>{project.title}</h2>
        {project.description && (
          <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.65, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{project.description}</p>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
          {project.techStack?.slice(0, 4).map(t => (
            <span key={t} style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 500, background: 'rgba(255,255,255,0.04)', color: '#8B8FA8', border: '1px solid rgba(255,255,255,0.07)' }}>{t}</span>
          ))}
          {(project.techStack?.length || 0) > 4 && (
            <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.68rem', color: '#4A4D6A', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>+{project.techStack.length - 4}</span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

// ── List row card ─────────────────────────────────────────────────────────────
function ListCard({ project }: { project: PortfolioProject }) {
  const cfg = CAT[project.category] || CAT.webapp
  return (
    <motion.article variants={fadeUp}
      style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', padding: '1.25rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', position: 'relative', overflow: 'hidden' }}
      whileHover={{ borderColor: `${cfg.color}25`, x: 4, transition: { duration: 0.2 } }}
    >
      {/* Thumbnail */}
      <div style={{ width: '5rem', height: '5rem', borderRadius: '14px', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
        <ProjectThumbnail project={project} />
      </div>
      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
          <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 600, background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}25` }}>{cfg.label}</span>
          {project.isFeatured && <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff' }}>Featured</span>}
          {project.client && <span style={{ fontSize: '0.7rem', color: '#4A4D6A' }}>{project.client}</span>}
        </div>
        <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', margin: '0 0 0.375rem', lineHeight: 1.3 }}>{project.title}</h2>
        {project.description && (
          <p style={{ color: '#8B8FA8', fontSize: '0.8rem', lineHeight: 1.6, margin: '0 0 0.5rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{project.description}</p>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {project.techStack?.slice(0, 5).map(t => (
            <span key={t} style={{ padding: '0.15rem 0.45rem', borderRadius: '5px', fontSize: '0.65rem', background: 'rgba(255,255,255,0.04)', color: '#8B8FA8', border: '1px solid rgba(255,255,255,0.06)' }}>{t}</span>
          ))}
        </div>
      </div>
      {/* Arrow CTA */}
      <Link href={`/portfolio/${project.slug}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '2.25rem', height: '2.25rem', borderRadius: '10px', background: `${cfg.color}12`, border: `1px solid ${cfg.color}25`, flexShrink: 0, textDecoration: 'none', transition: 'all 0.2s' }}>
        <ArrowRight size={15} style={{ color: cfg.color }} />
      </Link>
    </motion.article>
  )
}

// ── Stats banner ──────────────────────────────────────────────────────────────
function StatsBanner({ total, cats }: { total: number; cats: string[] }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '2.5rem' }}>
      {[
        { label: `${total}+ projects delivered`, color: '#6C63FF' },
        { label: `${cats.length} categories`, color: '#FF6584' },
        { label: '5-star rated work', color: '#F59E0B' },
        { label: 'Across India & globally', color: '#10B981' },
      ].map(({ label, color }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 1rem', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, flexShrink: 0 }} />
          <span style={{ fontSize: '0.8125rem', color: '#8B8FA8', fontWeight: 500 }}>{label}</span>
        </div>
      ))}
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <motion.div variants={fadeUp} style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 2rem' }}>
      <div style={{ width: '4rem', height: '4rem', borderRadius: '20px', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
        <Layers size={24} style={{ color: '#6C63FF' }} />
      </div>
      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.125rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>No projects in this category yet</h3>
      <p style={{ color: '#8B8FA8', fontSize: '0.875rem' }}>Check back soon — more projects are being added.</p>
    </motion.div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PortfolioPageClient({ projects }: { projects: PortfolioProject[] }) {
  const [activeCat, setActiveCat] = useState<PackageCategory | 'all'>('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const display = projects.length > 0 ? projects : FALLBACK

  const availableCats = useMemo(() => {
    const cats = new Set(display.map(p => p.category))
    return ['all', ...['website','webapp','mobileapp','seo','uiux','maintenance'].filter(c => cats.has(c as PackageCategory))]
  }, [display])

  const filtered = useMemo(() =>
    display.filter(p => activeCat === 'all' || p.category === activeCat),
    [display, activeCat]
  )

  const featuredCount = display.filter(p => p.isFeatured).length

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-12rem', right: '-10rem', width: '42rem', height: '42rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.13) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-8rem', left: '-6rem', width: '32rem', height: '32rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.09) 0%,transparent 65%)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <motion.nav variants={fadeUp} initial="hidden" animate="visible" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>Portfolio</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible">
            <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
              Our Work
            </motion.span>

            <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '1.25rem' }}>
              <span style={{ color: '#F1F1F1' }}>Projects We&apos;re </span>
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Proud Of</span>
            </motion.h1>

            <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, maxWidth: '36rem', marginBottom: '1rem' }}>
              Every project is a story of collaboration, craft, and clean code. Here is a selection of work delivered for clients across India and globally.
            </motion.p>

            <StatsBanner
              total={display.length}
              cats={availableCats.filter(c => c !== 'all')}
            />
          </motion.div>
        </div>
      </section>

      {/* ── FEATURED SPOTLIGHT (if any) ─────────────────────────────── */}
      {featuredCount > 0 && (
        <section style={{ padding: '0 0 5rem' }}>
          <div className="container">
            <SectionHeading eyebrow="Featured Work" title="Spotlight Projects" titleGradient="Spotlight" subtitle="Hand-picked projects that best represent the depth and quality of our work." align="left" className="mb-10" />

            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display: 'grid', gap: '1.5rem' }}
              className="featured-grid"
            >
              {display.filter(p => p.isFeatured).slice(0, 3).map((project, i) => {
                const cfg = CAT[project.category] || CAT.webapp
                const isWide = i === 0
                return (
                  <motion.div key={project.id} variants={fadeUp}
                    style={{ gridColumn: isWide ? 'span 2' : 'span 1', position: 'relative', borderRadius: '24px', overflow: 'hidden', aspectRatio: isWide ? '16/7' : '4/3', background: '#1A1A2E' }}
                    className={isWide ? 'featured-wide' : ''}
                    whileHover={{ scale: 1.01, transition: { duration: 0.25 } }}
                  >
                    <ProjectThumbnail project={project} objectPosition="top" />
                    {/* Gradient overlay */}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,10,20,0.96) 0%, rgba(10,10,20,0.4) 55%, transparent 100%)' }} />
                    {/* Content */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: isWide ? '2rem 2.5rem' : '1.5rem', zIndex: 2 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem', flexWrap: 'wrap' }}>
                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: `${cfg.color}25`, color: cfg.color, border: `1px solid ${cfg.color}40` }}>{cfg.label}</span>
                        {project.client && <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>{project.client}</span>}
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: isWide ? 'clamp(1.25rem,3vw,1.875rem)' : '1.0625rem', color: '#F1F1F1', marginBottom: '0.5rem', lineHeight: 1.25 }}>{project.title}</h3>
                      {project.description && (
                        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: isWide ? '0.9375rem' : '0.8125rem', lineHeight: 1.65, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: isWide ? 2 : 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{project.description}</p>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <Link href={`/portfolio/${project.slug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1.125rem', borderRadius: '10px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none', boxShadow: '0 4px 16px rgba(108,99,255,0.4)' }}>
                          <ExternalLink size={13} /> View Project
                        </Link>
                        <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                          {project.techStack?.slice(0, isWide ? 4 : 2).map(t => (
                            <span key={t} style={{ padding: '0.25rem 0.625rem', borderRadius: '999px', fontSize: '0.68rem', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }}>{t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>
      )}

      {/* ── ALL PROJECTS + FILTER ────────────────────────────────────── */}
      <section style={{ padding: '0 0 5rem', background: featuredCount > 0 ? 'rgba(18,18,31,0.4)' : 'transparent', borderTop: featuredCount > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingTop: featuredCount > 0 ? '5rem' : '0' }}>
        <div className="container">
          {featuredCount > 0 && (
            <SectionHeading eyebrow="All Projects" title="Complete Work Archive" titleGradient="Work Archive" align="left" className="mb-10" />
          )}

          {/* Controls row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            {/* Category filters */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {availableCats.map(c => {
                const cfg = CAT[c] || CAT.all
                const active = activeCat === c
                return (
                  <button key={c} onClick={() => setActiveCat(c as PackageCategory | 'all')}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.45rem 1rem', borderRadius: '10px', fontSize: '0.8125rem', fontWeight: 600, border: `1px solid ${active ? cfg.color + '45' : 'rgba(255,255,255,0.08)'}`, background: active ? `${cfg.color}12` : 'rgba(255,255,255,0.03)', color: active ? cfg.color : '#8B8FA8', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <cfg.icon size={12} />
                    {cfg.label}
                    <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '999px', background: active ? `${cfg.color}20` : 'rgba(255,255,255,0.05)', color: active ? cfg.color : '#4A4D6A', fontWeight: 700 }}>
                      {c === 'all' ? display.length : display.filter(p => p.category === c).length}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* View toggle */}
            <div style={{ display: 'flex', gap: '0.375rem', padding: '0.25rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px' }}>
              {(['grid', 'list'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  style={{ padding: '0.375rem 0.625rem', borderRadius: '7px', background: view === v ? 'linear-gradient(135deg,#6C63FF,#FF6584)' : 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: view === v ? '#fff' : '#8B8FA8', transition: 'all 0.2s' }}>
                  {v === 'grid' ? <LayoutGrid size={15} /> : <List size={15} />}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <p style={{ fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '1.5rem' }}>
            <span style={{ color: '#F1F1F1', fontWeight: 600 }}>{filtered.length}</span> project{filtered.length !== 1 ? 's' : ''}
            {activeCat !== 'all' && <span> in <span style={{ color: (CAT[activeCat]?.color) || '#6C63FF' }}>{(CAT[activeCat]?.label) || activeCat}</span></span>}
          </p>

          <AnimatePresence mode="wait">
            {view === 'grid' ? (
              <motion.div key={`grid-${activeCat}`} variants={stagger} initial="hidden" animate="visible" exit={{ opacity: 0, transition: { duration: 0.15 } }}
                style={{ display: 'grid', gap: '1.25rem' }}
                className="port-grid"
              >
                {filtered.length === 0 ? <EmptyState /> : filtered.map(p => <GridCard key={p.id} project={p} />)}
              </motion.div>
            ) : (
              <motion.div key={`list-${activeCat}`} variants={stagger} initial="hidden" animate="visible" exit={{ opacity: 0, transition: { duration: 0.15 } }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
              >
                {filtered.length === 0 ? <EmptyState /> : filtered.map(p => <ListCard key={p.id} project={p} />)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── PROCESS STRIP ────────────────────────────────────────────── */}
      <section style={{ padding: '4rem 0', background: 'rgba(18,18,31,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ maxWidth: '56rem' }}>
          <SectionHeading eyebrow="How We Deliver" title="Quality on Every Project" titleGradient="Every Project" subtitle="From kickoff to launch — our process ensures your project arrives on time, on spec, on budget." className="mb-12" />
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1rem' }}
            className="process-strip-grid"
          >
            {[
              { n: '01', color: '#6C63FF', title: 'Free discovery call',     desc: 'Understanding your goals, timeline, and budget before any commitment.' },
              { n: '02', color: '#FF6584', title: 'Fixed-price proposal',    desc: 'A detailed quote with scope, timeline, and payment milestones — no surprises.' },
              { n: '03', color: '#10B981', title: 'Sprint-based delivery',   desc: 'Daily progress updates and a live preview URL you can share with stakeholders.' },
              { n: '04', color: '#F59E0B', title: 'Post-launch handover',    desc: 'Full code ownership, documentation, and a support window after deployment.' },
            ].map(({ n, color, title, desc }) => (
              <motion.div key={n} variants={fadeUp}
                style={{ display: 'flex', gap: '1rem', padding: '1.25rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', alignItems: 'flex-start' }}
                whileHover={{ borderColor: `${color}25`, transition: { duration: 0.2 } }}
              >
                <div style={{ width: '2rem', height: '2rem', borderRadius: '8px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.7rem', fontWeight: 800, color }}>
                  {n}
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9rem', color: '#F1F1F1', margin: '0 0 0.25rem' }}>{title}</p>
                  <p style={{ color: '#8B8FA8', fontSize: '0.8rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <CTABanner />

      <style>{`
        @keyframes port-spin { to { transform: rotate(360deg); } }
        .port-thumb:hover .port-overlay { opacity: 1 !important; }
        .port-grid { grid-template-columns: 1fr; }
        .featured-grid { grid-template-columns: 1fr; }
        .featured-wide { grid-column: span 1 !important; }
        .process-strip-grid { grid-template-columns: 1fr; }
        @media (min-width: 640px) {
          .port-grid { grid-template-columns: repeat(2,1fr) !important; }
          .featured-grid { grid-template-columns: repeat(2,1fr) !important; }
          .featured-wide { grid-column: span 2 !important; }
          .process-strip-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1024px) {
          .port-grid { grid-template-columns: repeat(3,1fr) !important; }
        }
      `}</style>
    </>
  )
}
