'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from './SectionHeading'
import { getFeaturedProjects } from '@/lib/firestore'
import type { PortfolioProject } from '@/types'

const COLORS: Record<string, string> = {
  website:'#10B981', webapp:'#6C63FF', mobileapp:'#FF6584', seo:'#F59E0B', uiux:'#3B82F6', maintenance:'#EC4899',
}
const GRADS: Record<string, string> = {
  website:'rgba(16,185,129,0.15),rgba(108,99,255,0.06)',
  webapp:'rgba(108,99,255,0.15),rgba(255,101,132,0.06)',
  mobileapp:'rgba(255,101,132,0.15),rgba(108,99,255,0.06)',
  seo:'rgba(245,158,11,0.15),rgba(239,68,68,0.06)',
  uiux:'rgba(59,130,246,0.15),rgba(108,99,255,0.06)',
  maintenance:'rgba(236,72,153,0.15),rgba(245,158,11,0.06)',
}

// Fallback data
const FALLBACK: PortfolioProject[] = [
  { id:'1', slug:'ecom-platform',    title:'E-Commerce Platform',  category:'webapp',  thumbnail:'', images:[], description:'', techStack:['Next.js','Firebase'], isFeatured:true, displayOrder:1, createdAt:'' },
  { id:'2', slug:'restaurant-site',  title:'Restaurant Website',   category:'website', thumbnail:'', images:[], description:'', techStack:['Next.js','Tailwind'], isFeatured:true, displayOrder:2, createdAt:'' },
  { id:'3', slug:'saas-dashboard',   title:'SaaS Dashboard',       category:'webapp',  thumbnail:'', images:[], description:'', techStack:['React','Firebase'],   isFeatured:true, displayOrder:3, createdAt:'' },
  { id:'4', slug:'fitness-app',      title:'Fitness Tracker App',  category:'mobileapp',thumbnail:'',images:[], description:'', techStack:['React Native'],       isFeatured:true, displayOrder:4, createdAt:'' },
  { id:'5', slug:'agency-website',   title:'Creative Agency Site', category:'website', thumbnail:'', images:[], description:'', techStack:['Next.js','Three.js'],  isFeatured:true, displayOrder:5, createdAt:'' },
  { id:'6', slug:'inventory-system', title:'Inventory Management', category:'webapp',  thumbnail:'', images:[], description:'', techStack:['React','Firebase'],   isFeatured:true, displayOrder:6, createdAt:'' },
]

export default function PortfolioSection() {
  const [projects, setProjects] = useState<PortfolioProject[]>(FALLBACK)

  useEffect(() => {
    getFeaturedProjects().then(data => {
      if (data.length > 0) setProjects(data.slice(0, 6))
    }).catch(() => {})
  }, [])

  return (
    <section style={{ padding:'5rem 0', background:'rgba(18,18,31,0.5)' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <SectionHeading eyebrow="Our Work" title="Projects We're Proud Of" titleGradient="Proud Of"
          subtitle="A selection of recent projects that showcase our quality and range." />

        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
          className="portfolio-grid" style={{ display:'grid', gap:'1.25rem', marginTop:'3.5rem' }}>
          {projects.map(({ id, slug, title, category, thumbnail, techStack }) => {
            const color = COLORS[category] || '#6C63FF'
            const grad  = GRADS[category]  || GRADS.webapp
            return (
              <motion.div key={id} variants={fadeUp} className="portfolio-item"
                style={{ position:'relative', borderRadius:'20px', overflow:'hidden', aspectRatio:'4/3', background:`linear-gradient(135deg,${grad})` }}
                whileHover={{ y:-6, transition:{ duration:0.2 } }}
              >
                {/* Thumbnail if available */}
                {thumbnail ? (
                  <img src={thumbnail} alt={title} style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }} />
                ) : (
                  <>
                    <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', opacity:0.15, pointerEvents:'none' }}>
                      <div style={{ width:'6rem', height:'6rem', borderRadius:'50%', border:`2px solid ${color}` }} />
                      <div style={{ position:'absolute', width:'4rem', height:'4rem', border:`1px solid ${color}`, transform:'rotate(45deg)' }} />
                    </div>
                    <div style={{ position:'absolute', inset:0, opacity:0.1, backgroundImage:'radial-gradient(circle,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize:'24px 24px', pointerEvents:'none' }} />
                  </>
                )}

                {/* Hover overlay */}
                <div className="portfolio-overlay" style={{ position:'absolute', inset:0, opacity:0, transition:'opacity 0.3s ease', background:'rgba(10,10,20,0.88)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'0.875rem', padding:'1.5rem' }}>
                  <span style={{ padding:'0.2rem 0.75rem', borderRadius:'9999px', fontSize:'0.7rem', fontWeight:600, background:'rgba(108,99,255,0.2)', color:'#6C63FF', border:'1px solid rgba(108,99,255,0.3)', textTransform:'capitalize' }}>{category}</span>
                  <h3 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'1rem', color:'#F1F1F1', textAlign:'center' }}>{title}</h3>
                  {techStack?.slice(0,3).length > 0 && (
                    <div style={{ display:'flex', gap:'0.375rem', flexWrap:'wrap', justifyContent:'center' }}>
                      {techStack.slice(0,3).map(t => (
                        <span key={t} style={{ padding:'0.15rem 0.5rem', borderRadius:'9999px', fontSize:'0.65rem', fontWeight:500, background:'rgba(255,255,255,0.08)', color:'#8B8FA8', border:'1px solid rgba(255,255,255,0.1)' }}>{t}</span>
                      ))}
                    </div>
                  )}
                  <Link href={`/portfolio/${slug}`} style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', padding:'0.5rem 1.125rem', borderRadius:'10px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', color:'#fff', fontSize:'0.8125rem', fontWeight:600, textDecoration:'none', boxShadow:'0 4px 16px rgba(108,99,255,0.4)' }}>
                    <ExternalLink size={13} /> View Project
                  </Link>
                </div>

                {/* Always-visible label */}
                <div className="portfolio-label" style={{ position:'absolute', bottom:0, left:0, right:0, padding:'1rem 1.25rem', background:'linear-gradient(to top,rgba(10,10,20,0.9),transparent)', transition:'opacity 0.3s ease' }}>
                  <span style={{ color:'#4A4D6A', fontSize:'0.7rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', display:'block', marginBottom:'0.2rem', capitalize:'capitalize' }}>{category}</span>
                  <h3 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.9375rem', color:'#F1F1F1' }}>{title}</h3>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        <div style={{ textAlign:'center', marginTop:'2.5rem' }}>
          <Link href="/portfolio" style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', padding:'0.75rem 1.75rem', borderRadius:'12px', background:'rgba(108,99,255,0.1)', color:'#6C63FF', border:'1px solid rgba(108,99,255,0.3)', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.9375rem', textDecoration:'none' }}>
            View All Work <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
