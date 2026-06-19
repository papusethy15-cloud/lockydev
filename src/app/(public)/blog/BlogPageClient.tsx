'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, Clock, Search, ArrowRight, User,
  Calendar, Tag, BookOpen, TrendingUp, Rss, X,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import CTABanner from '@/components/public/CTABanner'
import type { BlogPost } from '@/types'

// ── Helpers (reused from BlogPreview) ────────────────────────────────────────
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}
function readingTime(html: string): number {
  return Math.max(1, Math.ceil(stripHtml(html).split(' ').filter(Boolean).length / 200))
}
function formatDate(val: string | null | undefined): string {
  if (!val) return ''
  const d = new Date(val)
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
function getExcerpt(post: BlogPost, len = 140): string {
  const raw = post.excerpt || stripHtml(post.content || '')
  return raw.length > len ? raw.slice(0, len).trimEnd() + '…' : raw
}

// ── Category colour map ───────────────────────────────────────────────────────
const CAT_STYLE: Record<string, { bg: string; text: string; border: string; accent: string }> = {
  'web development': { bg: 'rgba(108,99,255,0.12)', text: '#6C63FF', border: 'rgba(108,99,255,0.25)', accent: '#6C63FF' },
  'development':     { bg: 'rgba(108,99,255,0.12)', text: '#6C63FF', border: 'rgba(108,99,255,0.25)', accent: '#6C63FF' },
  'seo':             { bg: 'rgba(16,185,129,0.12)',  text: '#10B981', border: 'rgba(16,185,129,0.25)', accent: '#10B981' },
  'frontend':        { bg: 'rgba(255,101,132,0.12)', text: '#FF6584', border: 'rgba(255,101,132,0.25)', accent: '#FF6584' },
  'backend':         { bg: 'rgba(59,130,246,0.12)',  text: '#3B82F6', border: 'rgba(59,130,246,0.25)', accent: '#3B82F6' },
  'mobile':          { bg: 'rgba(245,158,11,0.12)',  text: '#F59E0B', border: 'rgba(245,158,11,0.25)', accent: '#F59E0B' },
  'design':          { bg: 'rgba(236,72,153,0.12)',  text: '#EC4899', border: 'rgba(236,72,153,0.25)', accent: '#EC4899' },
  'tutorial':        { bg: 'rgba(16,185,129,0.12)',  text: '#10B981', border: 'rgba(16,185,129,0.25)', accent: '#10B981' },
  'payments':        { bg: 'rgba(245,158,11,0.12)',  text: '#F59E0B', border: 'rgba(245,158,11,0.25)', accent: '#F59E0B' },
  'default':         { bg: 'rgba(108,99,255,0.12)', text: '#6C63FF', border: 'rgba(108,99,255,0.25)', accent: '#6C63FF' },
}
function catStyle(cat: string) {
  return CAT_STYLE[(cat || '').toLowerCase().trim()] || CAT_STYLE.default
}

// ── Static fallback ───────────────────────────────────────────────────────────
const FALLBACK: BlogPost[] = [
  { id:'1', slug:'nextjs-seo-tips',        title:'10 Next.js SEO Tips That Actually Move Rankings in 2026',           author:'Srikanta', authorAvatar:'', category:'SEO',        tags:['Next.js','SEO'],        thumbnail:'', content:'', excerpt:'Practical, code-level techniques to boost your Next.js site using the Metadata API, JSON-LD, and Core Web Vitals.', metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-03-18T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
  { id:'2', slug:'firebase-vs-supabase',   title:'Firebase vs Supabase in 2026: Which Should You Choose?',            author:'Srikanta', authorAvatar:'', category:'Backend',    tags:['Firebase','Backend'],   thumbnail:'', content:'', excerpt:'An honest comparison based on real production experience — pricing, DX, scaling, and when to pick which.',        metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-03-12T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
  { id:'3', slug:'framer-motion-patterns', title:'5 Framer Motion Patterns That Make Websites Feel Premium',          author:'Srikanta', authorAvatar:'', category:'Frontend',   tags:['Framer','React'],       thumbnail:'', content:'', excerpt:'The exact animation patterns we use on every client project — section reveals, card hovers, and page transitions.',   metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-03-05T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
  { id:'4', slug:'razorpay-nextjs',        title:'Integrating Razorpay with Next.js 15 App Router — Full Guide',      author:'Srikanta', authorAvatar:'', category:'Payments',   tags:['Razorpay','Next.js'],   thumbnail:'', content:'', excerpt:'Step-by-step guide to adding Razorpay one-time and subscription payments including webhook handling.',                metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-02-28T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
  { id:'5', slug:'tailwind-v4-guide',      title:'Tailwind CSS v4 — Everything That Changed and How to Migrate',      author:'Srikanta', authorAvatar:'', category:'Frontend',   tags:['Tailwind','CSS'],       thumbnail:'', content:'', excerpt:'A comprehensive breakdown of Tailwind v4 breaking changes, new features, and a migration checklist.',                  metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-02-20T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
  { id:'6', slug:'react-native-firebase',  title:'Building a Realtime Mobile App with React Native and Firebase',     author:'Srikanta', authorAvatar:'', category:'Mobile',     tags:['React Native','Firebase'],thumbnail:'', content:'', excerpt:'From zero to a working realtime feature — onSnapshot listeners, offline persistence, and performance on mobile.',       metaTitle:'', metaDescription:'', isPublished:true, publishedAt:'2026-02-10T00:00:00.000Z', createdAt:'', updatedAt:'', views:0 },
]

// ── Hero featured post ────────────────────────────────────────────────────────
function HeroPost({ post }: { post: BlogPost }) {
  const cs  = catStyle(post.category)
  const min = readingTime(post.content || post.excerpt || '')
  const dt  = formatDate(post.publishedAt as string)
  return (
    <Link href={`/blog/${post.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
      <motion.article
        whileHover={{ scale: 1.005, transition: { duration: 0.2 } }}
        style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', aspectRatio: '16/7', display: 'block' }}
        className="hero-post"
      >
        {/* Thumbnail / gradient bg */}
        {post.thumbnail ? (
          <Image src={post.thumbnail} alt={post.title} fill style={{ objectFit: 'cover', objectPosition: 'top' }} priority sizes="100vw" />
        ) : (
          <>
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg,${cs.accent}18,rgba(255,101,132,0.06))` }} />
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '32px 32px' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '12rem', height: '12rem', borderRadius: '50%', background: `radial-gradient(circle,${cs.accent}20,transparent 70%)`, pointerEvents: 'none' }} />
          </>
        )}
        {/* Overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(10,10,20,0.97) 0%,rgba(10,10,20,0.55) 50%,rgba(10,10,20,0.1) 100%)' }} />
        {/* Content */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(1.5rem,4vw,2.5rem)', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: `${cs.accent}25`, color: cs.text, border: `1px solid ${cs.border}` }}>
              <TrendingUp size={11} /> {post.category || 'Article'}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={11} />{min} min read</span>
            {dt && <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)' }}>{dt}</span>}
          </div>
          <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(1.25rem,3.5vw,2rem)', lineHeight: 1.2, color: '#F1F1F1', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            {post.title}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 'clamp(0.875rem,1.8vw,1rem)', lineHeight: 1.7, maxWidth: '50rem', marginBottom: '1.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {getExcerpt(post, 200)}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {post.author && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)' }}>
                <div style={{ width: '1.625rem', height: '1.625rem', borderRadius: '50%', background: `linear-gradient(135deg,${cs.accent},${cs.accent}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {post.author.slice(0, 2).toUpperCase()}
                </div>
                {post.author}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.45rem 1.125rem', borderRadius: '10px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontSize: '0.8125rem', fontWeight: 600, boxShadow: '0 4px 16px rgba(108,99,255,0.4)' }}>
              Read Article <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  )
}

// ── Standard post card ────────────────────────────────────────────────────────
function PostCard({ post, large = false }: { post: BlogPost; large?: boolean }) {
  const cs  = catStyle(post.category)
  const min = readingTime(post.content || post.excerpt || '')
  const dt  = formatDate(post.publishedAt as string)
  const excerpt = getExcerpt(post, large ? 160 : 120)

  return (
    <Link href={`/blog/${post.slug}`} style={{ display: 'block', textDecoration: 'none', height: '100%' }}>
      <motion.article
        whileHover={{ y: -5, boxShadow: `0 20px 50px ${cs.accent}15`, borderColor: `${cs.accent}25`, transition: { duration: 0.22 } }}
        style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}
      >
        {/* Thumbnail */}
        <div style={{ position: 'relative', aspectRatio: large ? '16/9' : '16/10', flexShrink: 0, overflow: 'hidden' }}>
          {post.thumbnail ? (
            <Image src={post.thumbnail} alt={post.title} fill style={{ objectFit: 'cover', objectPosition: 'top', transition: 'transform 0.4s ease' }} sizes="(max-width:768px) 100vw, 50vw" className="blog-card-img" />
          ) : (
            <>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg,${cs.accent}14,${cs.accent}04)` }} />
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px,transparent 1px)', backgroundSize: '20px 20px' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: large ? '4rem' : '3.25rem', height: large ? '4rem' : '3.25rem', borderRadius: '16px', background: `${cs.accent}18`, border: `1px solid ${cs.accent}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookOpen size={large ? 22 : 18} style={{ color: cs.accent }} />
                </div>
              </div>
            </>
          )}
          {/* Gradient overlay bottom */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3rem', background: 'linear-gradient(to top,#1A1A2E,transparent)' }} />
        </div>

        {/* Body */}
        <div style={{ padding: '1.25rem 1.375rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.5rem' }}>
          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {post.category && (
              <span style={{ padding: '0.18rem 0.6rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 700, background: cs.bg, color: cs.text, border: `1px solid ${cs.border}`, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                {post.category}
              </span>
            )}
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#4A4D6A', fontSize: '0.72rem' }}>
              <Clock size={10} />{min} min
            </span>
            {dt && <span style={{ color: '#4A4D6A', fontSize: '0.72rem', marginLeft: 'auto' }}>{dt}</span>}
          </div>

          {/* Title */}
          <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: large ? '1.0625rem' : '0.9375rem', lineHeight: 1.4, color: '#F1F1F1', margin: 0, flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {post.title}
          </h3>

          {/* Excerpt */}
          <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.65, margin: 0, display: '-webkit-box', WebkitLineClamp: large ? 3 : 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {excerpt}
          </p>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {post.tags.slice(0, 3).map(t => (
                <span key={t} style={{ padding: '0.15rem 0.45rem', borderRadius: '5px', fontSize: '0.65rem', background: 'rgba(255,255,255,0.04)', color: '#8B8FA8', border: '1px solid rgba(255,255,255,0.07)' }}>{t}</span>
              ))}
            </div>
          )}

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 'auto' }}>
            {post.author ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#4A4D6A' }}>
                <div style={{ width: '1.375rem', height: '1.375rem', borderRadius: '50%', background: `linear-gradient(135deg,${cs.accent},${cs.accent}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {post.author.slice(0, 2).toUpperCase()}
                </div>
                {post.author}
              </span>
            ) : <span />}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 600, color: cs.accent }}>
              Read <ArrowRight size={12} />
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  )
}

// ── Sidebar: popular tags ─────────────────────────────────────────────────────
function TagCloud({ posts, onTag, activeTag }: { posts: BlogPost[]; onTag: (t: string) => void; activeTag: string }) {
  const tagCounts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const p of posts) for (const t of (p.tags || [])) map[t] = (map[t] || 0) + 1
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 16)
  }, [posts])
  if (tagCounts.length === 0) return null
  return (
    <div style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '1.25rem 1.5rem' }}>
      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9rem', color: '#F1F1F1', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Tag size={14} style={{ color: '#6C63FF' }} /> Popular Tags
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {tagCounts.map(([tag, count]) => (
          <button key={tag} onClick={() => onTag(activeTag === tag ? '' : tag)}
            style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 500, background: activeTag === tag ? 'rgba(108,99,255,0.2)' : 'rgba(255,255,255,0.04)', border: `1px solid ${activeTag === tag ? 'rgba(108,99,255,0.45)' : 'rgba(255,255,255,0.08)'}`, color: activeTag === tag ? '#6C63FF' : '#8B8FA8', cursor: 'pointer', transition: 'all 0.18s', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            {tag} <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>{count}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Recent sidebar cards ──────────────────────────────────────────────────────
function RecentCard({ post }: { post: BlogPost }) {
  const cs = catStyle(post.category)
  const dt = formatDate(post.publishedAt as string)
  return (
    <Link href={`/blog/${post.slug}`} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.875rem 0', borderBottom: '1px solid rgba(255,255,255,0.06)', textDecoration: 'none' }}>
      <div style={{ width: '3.25rem', height: '3.25rem', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, position: 'relative', background: `${cs.accent}12` }}>
        {post.thumbnail
          ? <Image src={post.thumbnail} alt={post.title} fill style={{ objectFit: 'cover' }} sizes="52px" />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><BookOpen size={14} style={{ color: cs.accent }} /></div>
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.8125rem', color: '#F1F1F1', lineHeight: 1.4, margin: '0 0 0.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.title}</p>
        {dt && <p style={{ fontSize: '0.7rem', color: '#4A4D6A', margin: 0 }}>{dt}</p>}
      </div>
    </Link>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', gridColumn: '1 / -1' }}>
      <div style={{ width: '3.5rem', height: '3.5rem', borderRadius: '16px', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
        <Search size={20} style={{ color: '#6C63FF' }} />
      </div>
      <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.0625rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>No articles found</h3>
      <p style={{ color: '#8B8FA8', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
        {query ? `No results for "${query}"` : 'No articles in this category yet.'}
      </p>
      <button onClick={onClear} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '10px', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)', color: '#6C63FF', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
        <X size={13} /> Clear filters
      </button>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BlogPageClient({ posts }: { posts: BlogPost[] }) {
  const [activeCat, setActiveCat] = useState('All')
  const [activeTag, setActiveTag] = useState('')
  const [query,     setQuery]     = useState('')

  const display = posts.length > 0 ? posts : FALLBACK

  // Derive categories from actual data
  const categories = useMemo(() => {
    const cats = ['All', ...Array.from(new Set(display.map(p => p.category).filter(Boolean)))]
    return cats
  }, [display])

  // Filter logic
  const filtered = useMemo(() => display.filter(p => {
    const catOk = activeCat === 'All' || p.category === activeCat
    const tagOk = !activeTag || (p.tags || []).includes(activeTag)
    const qOk   = !query    || p.title.toLowerCase().includes(query.toLowerCase()) || (p.excerpt || '').toLowerCase().includes(query.toLowerCase())
    return catOk && tagOk && qOk
  }), [display, activeCat, activeTag, query])

  const heroPost  = filtered[0]
  const restPosts = filtered.slice(1)
  const hasFilter = activeCat !== 'All' || activeTag || query

  function clearAll() { setActiveCat('All'); setActiveTag(''); setQuery('') }

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-12rem', right: '-10rem', width: '42rem', height: '42rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(108,99,255,0.12) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-8rem', left: '-6rem', width: '32rem', height: '32rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,101,132,0.08) 0%,transparent 65%)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>Blog</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible">
            <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
              From the Blog
            </motion.span>
            <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '1.25rem' }}>
              <span style={{ color: '#F1F1F1' }}>Web Dev Insights &amp; </span>
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Tutorials</span>
            </motion.h1>
            <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, maxWidth: '36rem', marginBottom: '2rem' }}>
              Practical articles on Next.js, Firebase, SEO, Tailwind CSS, and building modern digital products for Indian businesses.
            </motion.p>
            {/* Stats pills */}
            <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
              {[
                { icon: <BookOpen size={12} />, label: `${display.length} articles` },
                { icon: <Rss size={12} />,      label: `${categories.length - 1} categories` },
                { icon: <Calendar size={12} />, label: 'Updated regularly' },
              ].map(({ icon, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.875rem', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                  <span style={{ color: '#6C63FF' }}>{icon}</span>{label}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── FILTERS BAR ──────────────────────────────────────────────── */}
      <section style={{ position: 'sticky', top: 0, zIndex: 30, background: 'rgba(10,10,20,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0.875rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* Category pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', flex: 1 }}>
              {categories.map(c => (
                <button key={c} onClick={() => { setActiveCat(c); setActiveTag('') }}
                  style={{ padding: '0.4rem 0.875rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600, border: `1px solid ${activeCat === c ? 'rgba(108,99,255,0.45)' : 'rgba(255,255,255,0.08)'}`, background: activeCat === c ? 'rgba(108,99,255,0.15)' : 'rgba(255,255,255,0.03)', color: activeCat === c ? '#6C63FF' : '#8B8FA8', cursor: 'pointer', transition: 'all 0.18s', whiteSpace: 'nowrap' }}>
                  {c}
                </button>
              ))}
              {activeTag && (
                <button onClick={() => setActiveTag('')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.875rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600, background: 'rgba(255,101,132,0.12)', border: '1px solid rgba(255,101,132,0.3)', color: '#FF6584', cursor: 'pointer' }}>
                  #{activeTag} <X size={11} />
                </button>
              )}
            </div>
            {/* Search */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <Search size={13} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#4A4D6A', pointerEvents: 'none' }} />
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search articles…"
                className="input-field"
                style={{ paddingLeft: '2.25rem', paddingTop: '0.45rem', paddingBottom: '0.45rem', width: '14rem', fontSize: '0.8125rem' }} />
              {query && (
                <button onClick={() => setQuery('')} style={{ position: 'absolute', right: '0.625rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4A4D6A', display: 'flex' }}>
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
          {hasFilter && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#4A4D6A' }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
              <button onClick={clearAll} style={{ fontSize: '0.75rem', color: '#8B8FA8', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <X size={11} /> Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────── */}
      <section style={{ padding: '4rem 0 5rem' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="blog-layout">

            {/* Left: posts */}
            <div style={{ minWidth: 0 }}>
              <AnimatePresence mode="wait">
                <motion.div key={`${activeCat}-${activeTag}-${query}`}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                >
                  {filtered.length === 0 ? (
                    <EmptyState query={query} onClear={clearAll} />
                  ) : (
                    <>
                      {/* Hero post (latest / first result) */}
                      {heroPost && !hasFilter && (
                        <div style={{ marginBottom: '2rem' }}>
                          <HeroPost post={heroPost} />
                        </div>
                      )}

                      {/* Rest of posts grid */}
                      {(hasFilter ? filtered : restPosts).length > 0 && (
                        <motion.div variants={stagger} initial="hidden" animate="visible"
                          style={{ display: 'grid', gap: '1.25rem' }}
                          className="posts-grid"
                        >
                          {(hasFilter ? filtered : restPosts).map((post, i) => (
                            <PostCard key={post.id} post={post} large={i === 0 && hasFilter} />
                          ))}
                        </motion.div>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: sidebar */}
            <aside>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'sticky', top: '5.5rem' }}>
                {/* Recent posts */}
                <div style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '1.25rem 1.5rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9rem', color: '#F1F1F1', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={14} style={{ color: '#6C63FF' }} /> Recent Articles
                  </h3>
                  <div>
                    {display.slice(0, 5).map(p => <RecentCard key={p.id} post={p} />)}
                  </div>
                </div>

                {/* Tag cloud */}
                <TagCloud posts={display} onTag={setActiveTag} activeTag={activeTag} />

                {/* Newsletter / CTA mini */}
                <div style={{ background: 'linear-gradient(135deg,rgba(108,99,255,0.12),rgba(255,101,132,0.06))', border: '1px solid rgba(108,99,255,0.2)', borderRadius: '18px', padding: '1.5rem', textAlign: 'center' }}>
                  <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.875rem' }}>
                    <Rss size={14} style={{ color: '#fff' }} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>Need a custom solution?</h3>
                  <p style={{ color: '#8B8FA8', fontSize: '0.8rem', lineHeight: 1.6, marginBottom: '1rem' }}>Browse our packages or get a free quote tailored to your project.</p>
                  <Link href="/packages" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', padding: '0.625rem', borderRadius: '10px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none' }}>
                    View Packages <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <CTABanner />

      <style>{`
        .blog-card-img:hover { transform: scale(1.04); }
        .posts-grid { grid-template-columns: 1fr; }
        .blog-layout { grid-template-columns: 1fr; }
        @media (min-width: 640px) { .posts-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (min-width: 768px) { .posts-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (min-width: 1024px) {
          .blog-layout { grid-template-columns: 1fr 300px !important; }
          .posts-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (min-width: 1280px) { .posts-grid { grid-template-columns: repeat(3,1fr) !important; } }
        .hero-post { min-height: 280px; }
        @media (max-width: 639px) { .hero-post { aspect-ratio: 4/3 !important; } }
      `}</style>
    </>
  )
}
