'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Clock, User } from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from './SectionHeading'
import { getRecentPosts } from '@/lib/firestore'
import type { BlogPost } from '@/types'
import type { Timestamp } from 'firebase/firestore'

// ─── Helpers ────────────────────────────────────────────────────────────────

// Strip HTML tags to get plain text (TipTap saves HTML content)
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

// Calculate reading time from HTML content
function readingTime(html: string): number {
  const words = stripHtml(html).split(' ').filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

// Safely extract Date from any Firestore timestamp format
function toDate(val: Timestamp | Date | string | null | undefined): Date | null {
  if (!val) return null
  // Firestore Timestamp object
  if (typeof (val as any).toDate === 'function') return (val as any).toDate()
  // Already a Date
  if (val instanceof Date) return val
  // Firestore Timestamp-like { seconds, nanoseconds }
  if (typeof (val as any).seconds === 'number') return new Date((val as any).seconds * 1000)
  // String
  if (typeof val === 'string') { const d = new Date(val); return isNaN(d.getTime()) ? null : d }
  return null
}

function formatDate(val: any): string {
  const d = toDate(val)
  if (!d) return ''
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
}

// ─── Category colours (matches admin category field — any case) ───────────────
const CAT_STYLE: Record<string, { bg:string; text:string; border:string; accent:string }> = {
  'web development': { bg:'rgba(108,99,255,0.12)', text:'#6C63FF', border:'rgba(108,99,255,0.2)',  accent:'#6C63FF' },
  'development':     { bg:'rgba(108,99,255,0.12)', text:'#6C63FF', border:'rgba(108,99,255,0.2)',  accent:'#6C63FF' },
  'seo':             { bg:'rgba(16,185,129,0.12)',  text:'#10B981', border:'rgba(16,185,129,0.2)', accent:'#10B981' },
  'frontend':        { bg:'rgba(255,101,132,0.12)', text:'#FF6584', border:'rgba(255,101,132,0.2)',accent:'#FF6584' },
  'backend':         { bg:'rgba(59,130,246,0.12)',  text:'#3B82F6', border:'rgba(59,130,246,0.2)', accent:'#3B82F6' },
  'mobile':          { bg:'rgba(245,158,11,0.12)',  text:'#F59E0B', border:'rgba(245,158,11,0.2)', accent:'#F59E0B' },
  'design':          { bg:'rgba(236,72,153,0.12)',  text:'#EC4899', border:'rgba(236,72,153,0.2)', accent:'#EC4899' },
  'tutorial':        { bg:'rgba(16,185,129,0.12)',  text:'#10B981', border:'rgba(16,185,129,0.2)', accent:'#10B981' },
  'default':         { bg:'rgba(108,99,255,0.12)', text:'#6C63FF', border:'rgba(108,99,255,0.2)',  accent:'#6C63FF' },
}

function getCatStyle(category: string) {
  const key = (category || '').toLowerCase().trim()
  return CAT_STYLE[key] || CAT_STYLE.default
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={{ background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', overflow:'hidden' }}>
      <div style={{ height:'11rem', background:'rgba(255,255,255,0.04)', animation:'shimmer 1.5s infinite', backgroundSize:'200% 100%' }} />
      <div style={{ padding:'1.25rem 1.5rem', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
        <div style={{ height:'1.25rem', borderRadius:'6px', background:'rgba(255,255,255,0.06)', width:'40%' }} />
        <div style={{ height:'1rem', borderRadius:'6px', background:'rgba(255,255,255,0.06)', width:'90%' }} />
        <div style={{ height:'1rem', borderRadius:'6px', background:'rgba(255,255,255,0.06)', width:'75%' }} />
        <div style={{ height:'0.875rem', borderRadius:'6px', background:'rgba(255,255,255,0.04)', width:'60%' }} />
      </div>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function BlogPreview() {
  const [posts,   setPosts]   = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch 3 most recent published posts from 'blogs' collection
    // Admin creates posts via: Admin Dashboard → Blog → New Blog Post
    // Required fields: title, slug, author, isPublished:true
    // Optional but displayed: thumbnail (Cloudinary URL), excerpt, category, publishedAt, content
    getRecentPosts(3)
      .then(data => setPosts(data))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section style={{ padding:'5rem 0' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>

        {/* Header row */}
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:'1.5rem', flexWrap:'wrap', marginBottom:'3.5rem' }}>
          <SectionHeading
            eyebrow="From the Blog"
            title="Latest Articles"
            titleGradient="Articles"
            align="left"
          />
          <Link href="/blog" style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', fontSize:'0.875rem', fontWeight:600, color:'#8B8FA8', textDecoration:'none', flexShrink:0 }}>
            All Articles <ArrowRight size={14} />
          </Link>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="blog-grid" style={{ display:'grid', gap:'1.5rem' }}>
            <SkeletonCard /><SkeletonCard /><SkeletonCard />
          </div>
        )}

        {/* No posts yet — admin hasn't published any */}
        {!loading && posts.length === 0 && (
          <div style={{ textAlign:'center', padding:'4rem 2rem', background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px' }}>
            <div style={{ width:'3.5rem', height:'3.5rem', borderRadius:'16px', background:'rgba(108,99,255,0.1)', border:'1px solid rgba(108,99,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <p style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, color:'#F1F1F1', marginBottom:'0.5rem' }}>No articles yet</p>
            <p style={{ color:'#8B8FA8', fontSize:'0.875rem' }}>Blog posts published from the admin dashboard will appear here.</p>
          </div>
        )}

        {/* Actual posts from Firestore */}
        {!loading && posts.length > 0 && (
          <motion.div
            variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            className="blog-grid" style={{ display:'grid', gap:'1.5rem' }}
          >
            {posts.map(post => {
              const cat     = getCatStyle(post.category)
              const minutes = readingTime(post.content || '')
              const date    = formatDate(post.publishedAt || post.createdAt)
              const excerpt = post.excerpt
                ? post.excerpt.slice(0, 130) + (post.excerpt.length > 130 ? '…' : '')
                : stripHtml(post.content || '').slice(0, 130) + '…'

              return (
                <motion.article key={post.id} variants={fadeUp}
                  style={{ background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', overflow:'hidden', display:'flex', flexDirection:'column', transition:'transform 0.3s, box-shadow 0.3s, border-color 0.3s' }}
                  whileHover={{ y:-6, boxShadow:'0 0 40px rgba(108,99,255,0.18)', borderColor:'rgba(108,99,255,0.18)' }}
                >
                  {/* Thumbnail — shows Cloudinary image if admin uploaded one */}
                  <div style={{ height:'11rem', position:'relative', overflow:'hidden', background:`linear-gradient(135deg,${cat.accent}18,${cat.accent}06)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }}
                        loading="lazy"
                      />
                    ) : (
                      <>
                        <div style={{ position:'absolute', inset:0, opacity:0.1, backgroundImage:'radial-gradient(circle,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize:'24px 24px' }} />
                        {/* Category initials placeholder */}
                        <div style={{ width:'3.5rem', height:'3.5rem', borderRadius:'16px', background:`${cat.accent}20`, border:`1px solid ${cat.accent}30`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.125rem', color:cat.accent }}>
                          {(post.category || 'LD').slice(0,2).toUpperCase()}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ padding:'1.25rem 1.5rem', display:'flex', flexDirection:'column', flex:1, gap:'0.625rem' }}>
                    {/* Meta row: category badge + read time + date */}
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap' }}>
                      {post.category && (
                        <span style={{ padding:'0.15rem 0.6rem', borderRadius:'9999px', fontSize:'0.7rem', fontWeight:600, background:cat.bg, color:cat.text, border:`1px solid ${cat.border}`, textTransform:'capitalize', whiteSpace:'nowrap' }}>
                          {post.category}
                        </span>
                      )}
                      <span style={{ display:'flex', alignItems:'center', gap:'0.25rem', color:'#4A4D6A', fontSize:'0.75rem' }}>
                        <Clock size={11} />{minutes} min read
                      </span>
                      {date && (
                        <span style={{ color:'#4A4D6A', fontSize:'0.75rem', marginLeft:'auto' }}>{date}</span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'0.9375rem', lineHeight:1.45, color:'#F1F1F1', flex:1, margin:0 }}>
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p style={{ color:'#8B8FA8', fontSize:'0.8125rem', lineHeight:1.65, margin:0 }}>
                      {excerpt}
                    </p>

                    {/* Author + Read link */}
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'0.25rem' }}>
                      {post.author && (
                        <span style={{ display:'flex', alignItems:'center', gap:'0.375rem', color:'#4A4D6A', fontSize:'0.75rem' }}>
                          <User size={11} />{post.author}
                        </span>
                      )}
                      <Link href={`/blog/${post.slug}`} style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', fontSize:'0.8125rem', fontWeight:600, color:'#6C63FF', textDecoration:'none', marginLeft:'auto' }}>
                        Read Article <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </motion.div>
        )}
      </div>
    </section>
  )
}
