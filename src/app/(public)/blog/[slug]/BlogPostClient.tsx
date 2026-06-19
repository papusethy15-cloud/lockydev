'use client'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  ChevronRight, Clock, Calendar, Tag, ArrowLeft, ArrowRight,
  User, BookOpen, Share2, Twitter, Linkedin, Link2,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import CTABanner from '@/components/public/CTABanner'
import type { BlogPost } from '@/types'

// ── Helpers ────────────────────────────────────────────────────────────────
function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
}
function readingTime(html: string) {
  return Math.max(1, Math.ceil(stripHtml(html).split(' ').filter(Boolean).length / 200))
}
function formatDate(val: string | null | undefined) {
  if (!val) return ''
  const d = new Date(val)
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })
}

const CAT_STYLE: Record<string,{bg:string;text:string;border:string;accent:string}> = {
  'web development':{ bg:'rgba(108,99,255,0.12)', text:'#6C63FF', border:'rgba(108,99,255,0.25)', accent:'#6C63FF' },
  seo:              { bg:'rgba(16,185,129,0.12)',  text:'#10B981', border:'rgba(16,185,129,0.25)', accent:'#10B981' },
  frontend:         { bg:'rgba(255,101,132,0.12)', text:'#FF6584', border:'rgba(255,101,132,0.25)', accent:'#FF6584' },
  backend:          { bg:'rgba(59,130,246,0.12)',  text:'#3B82F6', border:'rgba(59,130,246,0.25)', accent:'#3B82F6' },
  mobile:           { bg:'rgba(245,158,11,0.12)',  text:'#F59E0B', border:'rgba(245,158,11,0.25)', accent:'#F59E0B' },
  design:           { bg:'rgba(236,72,153,0.12)',  text:'#EC4899', border:'rgba(236,72,153,0.25)', accent:'#EC4899' },
  tutorial:         { bg:'rgba(16,185,129,0.12)',  text:'#10B981', border:'rgba(16,185,129,0.25)', accent:'#10B981' },
  payments:         { bg:'rgba(245,158,11,0.12)',  text:'#F59E0B', border:'rgba(245,158,11,0.25)', accent:'#F59E0B' },
  default:          { bg:'rgba(108,99,255,0.12)', text:'#6C63FF', border:'rgba(108,99,255,0.25)', accent:'#6C63FF' },
}
function cs(cat: string) { return CAT_STYLE[(cat||'').toLowerCase().trim()] || CAT_STYLE.default }

// ── Related card ────────────────────────────────────────────────────────────
function RelatedCard({ post }: { post: BlogPost }) {
  const c = cs(post.category)
  const dt = formatDate(post.publishedAt as string)
  const min = readingTime(post.content || post.excerpt || '')
  return (
    <Link href={`/blog/${post.slug}`} style={{ display:'block', textDecoration:'none' }}>
      <motion.article whileHover={{ y:-4, borderColor:`${c.accent}25`, transition:{ duration:0.2 } }}
        style={{ background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', overflow:'hidden' }}>
        <div style={{ position:'relative', aspectRatio:'16/9', background:`${c.accent}10` }}>
          {post.thumbnail
            ? <Image src={post.thumbnail} alt={post.title} fill style={{ objectFit:'cover', objectPosition:'top' }} sizes="(max-width:768px) 100vw,33vw" />
            : <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}><BookOpen size={22} style={{ color:c.accent, opacity:0.4 }} /></div>
          }
        </div>
        <div style={{ padding:'1rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.5rem' }}>
            {post.category && <span style={{ padding:'0.15rem 0.55rem', borderRadius:'999px', fontSize:'0.68rem', fontWeight:600, background:c.bg, color:c.text, border:`1px solid ${c.border}`, textTransform:'capitalize' }}>{post.category}</span>}
            <span style={{ fontSize:'0.68rem', color:'#4A4D6A' }}>{min} min</span>
            {dt && <span style={{ fontSize:'0.68rem', color:'#4A4D6A', marginLeft:'auto' }}>{dt}</span>}
          </div>
          <p style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'0.875rem', color:'#F1F1F1', lineHeight:1.4, margin:0, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{post.title}</p>
        </div>
      </motion.article>
    </Link>
  )
}

// ── Share buttons (client-side only) ────────────────────────────────────────
function ShareBar({ title, slug }: { title: string; slug: string }) {
  const url = typeof window !== 'undefined' ? window.location.href : `https://lockydev.com/blog/${slug}`
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', flexWrap:'wrap' }}>
      <span style={{ fontSize:'0.78rem', color:'#4A4D6A', fontWeight:600, display:'flex', alignItems:'center', gap:'0.375rem' }}>
        <Share2 size={13} /> Share
      </span>
      {[
        { icon:<Twitter size={14}/>, label:'Twitter',  href:`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
        { icon:<Linkedin size={14}/>, label:'LinkedIn', href:`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
      ].map(({ icon, label, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer"
          style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', padding:'0.4rem 0.875rem', borderRadius:'8px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#8B8FA8', fontSize:'0.78rem', fontWeight:500, textDecoration:'none', transition:'all 0.18s' }}
          onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.color='#F1F1F1'; (e.currentTarget as HTMLElement).style.borderColor='rgba(255,255,255,0.18)' }}
          onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.color='#8B8FA8'; (e.currentTarget as HTMLElement).style.borderColor='rgba(255,255,255,0.08)' }}
        >{icon} {label}</a>
      ))}
      <button onClick={() => navigator.clipboard?.writeText(url)}
        style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', padding:'0.4rem 0.875rem', borderRadius:'8px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#8B8FA8', fontSize:'0.78rem', fontWeight:500, cursor:'pointer', transition:'all 0.18s' }}
        onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.color='#F1F1F1' }}
        onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.color='#8B8FA8' }}
      ><Link2 size={14}/> Copy link</button>
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function BlogPostClient({ post, related }: { post: BlogPost; related: BlogPost[] }) {
  const c   = cs(post.category)
  const min = readingTime(post.content || '')
  const dt  = formatDate(post.publishedAt as string)

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section style={{ padding:'5rem 0 3rem', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'-10rem', right:'-8rem', width:'38rem', height:'38rem', borderRadius:'50%', background:`radial-gradient(circle,${c.accent}12 0%,transparent 65%)`, pointerEvents:'none' }} />
        <div className="container" style={{ maxWidth:'52rem', position:'relative', zIndex:2 }}>

          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible"
            style={{ display:'flex', alignItems:'center', gap:'0.375rem', fontSize:'0.8125rem', color:'#4A4D6A', marginBottom:'2rem', flexWrap:'wrap' }}>
            <Link href="/" style={{ color:'#8B8FA8', textDecoration:'none' }}>Home</Link>
            <ChevronRight size={12}/><Link href="/blog" style={{ color:'#8B8FA8', textDecoration:'none' }}>Blog</Link>
            <ChevronRight size={12}/><span style={{ color:'#F1F1F1', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'18rem' }}>{post.title}</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible">
            {/* Category + meta */}
            <motion.div variants={fadeUp} style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
              {post.category && (
                <Link href={`/blog?cat=${post.category}`}
                  style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', padding:'0.3rem 0.875rem', borderRadius:'999px', fontSize:'0.78rem', fontWeight:600, background:c.bg, color:c.text, border:`1px solid ${c.border}`, textDecoration:'none', textTransform:'capitalize' }}>
                  <Tag size={11}/>{post.category}
                </Link>
              )}
              <span style={{ display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.78rem', color:'#8B8FA8' }}><Clock size={11}/>{min} min read</span>
              {dt && <span style={{ display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.78rem', color:'#8B8FA8' }}><Calendar size={11}/>{dt}</span>}
              {(post.views || 0) > 0 && <span style={{ fontSize:'0.78rem', color:'#4A4D6A' }}>{post.views.toLocaleString()} views</span>}
            </motion.div>

            {/* Title */}
            <motion.h1 variants={fadeUp} style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'clamp(1.875rem,5vw,3rem)', lineHeight:1.15, letterSpacing:'-0.025em', color:'#F1F1F1', marginBottom:'1.25rem' }}>
              {post.title}
            </motion.h1>

            {/* Excerpt / lead */}
            {post.excerpt && (
              <motion.p variants={fadeUp} style={{ color:'#8B8FA8', fontSize:'clamp(1rem,2vw,1.125rem)', lineHeight:1.75, marginBottom:'1.75rem' }}>
                {post.excerpt}
              </motion.p>
            )}

            {/* Author row */}
            <motion.div variants={fadeUp} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
              {post.author && (
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                  <div style={{ width:'2.5rem', height:'2.5rem', borderRadius:'50%', background:`linear-gradient(135deg,${c.accent},${c.accent}88)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:700, color:'#fff', flexShrink:0 }}>
                    {post.author.slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.9375rem', color:'#F1F1F1', margin:0 }}>{post.author}</p>
                    <p style={{ fontSize:'0.75rem', color:'#4A4D6A', margin:0 }}>LockyDev</p>
                  </div>
                </div>
              )}
              <ShareBar title={post.title} slug={post.slug} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── THUMBNAIL ──────────────────────────────────────────────── */}
      {post.thumbnail && (
        <section style={{ padding:'0 0 3rem' }}>
          <div className="container" style={{ maxWidth:'52rem' }}>
            <motion.div variants={fadeUp} initial="hidden" animate="visible"
              style={{ borderRadius:'22px', overflow:'hidden', aspectRatio:'16/9', position:'relative', border:'1px solid rgba(255,255,255,0.08)' }}>
              <Image src={post.thumbnail} alt={post.title} fill style={{ objectFit:'cover', objectPosition:'top' }} priority sizes="(max-width:900px) 100vw,864px" />
            </motion.div>
          </div>
        </section>
      )}

      {/* ── ARTICLE BODY ───────────────────────────────────────────── */}
      <section style={{ padding:'0 0 4rem' }}>
        <div className="container" style={{ maxWidth:'52rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:'3rem' }} className="post-layout">

            {/* Article */}
            <motion.article variants={fadeUp} initial="hidden" animate="visible">
              {post.content ? (
                <div className="rich-text" dangerouslySetInnerHTML={{ __html: post.content }}
                  style={{ color:'#8B8FA8', lineHeight:1.85, fontSize:'1rem' }} />
              ) : (
                <div style={{ padding:'3rem', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'16px', textAlign:'center' }}>
                  <BookOpen size={28} style={{ color:'#4A4D6A', margin:'0 auto 1rem' }} />
                  <p style={{ color:'#4A4D6A', fontSize:'0.875rem' }}>Full article content will appear here when published from the admin dashboard.</p>
                </div>
              )}

              {/* Tags */}
              {post.tags?.length > 0 && (
                <div style={{ marginTop:'2.5rem', paddingTop:'2rem', borderTop:'1px solid rgba(255,255,255,0.07)', display:'flex', flexWrap:'wrap', gap:'0.5rem', alignItems:'center' }}>
                  <Tag size={14} style={{ color:'#4A4D6A' }} />
                  {post.tags.map(t => (
                    <span key={t} style={{ padding:'0.3rem 0.75rem', borderRadius:'8px', fontSize:'0.78rem', fontWeight:500, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#8B8FA8' }}>
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {/* Bottom share + nav */}
              <div style={{ marginTop:'3rem', paddingTop:'2rem', borderTop:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
                <Link href="/blog" style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', padding:'0.625rem 1.25rem', borderRadius:'10px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', color:'#8B8FA8', fontSize:'0.875rem', fontWeight:600, textDecoration:'none' }}>
                  <ArrowLeft size={14}/> All Articles
                </Link>
                <ShareBar title={post.title} slug={post.slug} />
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      {/* ── RELATED POSTS ──────────────────────────────────────────── */}
      {related.length > 0 && (
        <section style={{ padding:'4rem 0', background:'rgba(18,18,31,0.5)', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
          <div className="container">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'2rem', flexWrap:'wrap', gap:'1rem' }}>
              <h2 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'1.375rem', color:'#F1F1F1' }}>You might also like</h2>
              <Link href="/blog" style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', fontSize:'0.875rem', color:'#6C63FF', textDecoration:'none', fontWeight:600 }}>
                All Articles <ArrowRight size={14}/>
              </Link>
            </div>
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1.25rem' }}
              className="related-posts-grid">
              {related.map(p => <RelatedCard key={p.id} post={p}/>)}
            </motion.div>
          </div>
        </section>
      )}

      <CTABanner />

      <style>{`
        .rich-text h2,.rich-text h3,.rich-text h4 { font-family:var(--font-jakarta,sans-serif); font-weight:700; color:#F1F1F1; margin:2.5rem 0 1rem; line-height:1.25; }
        .rich-text h2 { font-size:clamp(1.375rem,3vw,1.75rem); }
        .rich-text h3 { font-size:clamp(1.125rem,2.5vw,1.375rem); }
        .rich-text p  { color:#8B8FA8; line-height:1.85; margin-bottom:1.5rem; font-size:1rem; }
        .rich-text a  { color:#6C63FF; text-decoration:underline; text-underline-offset:3px; }
        .rich-text ul,.rich-text ol { color:#8B8FA8; padding-left:1.5rem; margin-bottom:1.5rem; line-height:1.85; }
        .rich-text li { margin-bottom:0.625rem; }
        .rich-text blockquote { border-left:3px solid #6C63FF; padding:1rem 1.5rem; background:rgba(108,99,255,0.06); border-radius:0 12px 12px 0; margin:2rem 0; color:#8B8FA8; font-style:italic; }
        .rich-text code { font-family:var(--font-jbm,monospace); background:rgba(255,255,255,0.08); padding:.15em .4em; border-radius:4px; font-size:.875em; color:#F1F1F1; }
        .rich-text pre  { background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:1.5rem; overflow-x:auto; margin:2rem 0; }
        .rich-text pre code { background:none; padding:0; }
        .rich-text img { max-width:100%; border-radius:12px; margin:1.5rem 0; }
        .rich-text hr  { border:none; border-top:1px solid rgba(255,255,255,0.07); margin:2.5rem 0; }
        .related-posts-grid { grid-template-columns:1fr; }
        @media(min-width:640px)  { .related-posts-grid { grid-template-columns:repeat(2,1fr) !important; } }
        @media(min-width:1024px) { .related-posts-grid { grid-template-columns:repeat(3,1fr) !important; } }
      `}</style>
    </>
  )
}
