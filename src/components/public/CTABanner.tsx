'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { MessageCircle, Package, ArrowRight } from 'lucide-react'
import { fadeUp, viewportOnce } from '@/lib/animations'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'

export default function CTABanner() {
  const config = useSiteConfig()
  return (
    <section style={{ padding:'5rem 0' }}>
      <div className="container">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
          style={{
            position:'relative', borderRadius:'28px', overflow:'hidden',
            padding:'4rem 2rem', textAlign:'center',
          }}
        >
          {/* Background layers */}
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(108,99,255,0.12),rgba(255,101,132,0.06))' }} />
          <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%,rgba(108,99,255,0.2),transparent 65%)' }} />
          <div style={{ position:'absolute', inset:0, border:'1px solid rgba(108,99,255,0.18)', borderRadius:'28px' }} />
          <div style={{ position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', opacity:0.6 }} />

          {/* Dot grid */}
          <div style={{ position:'absolute', inset:0, opacity:0.06, backgroundImage:'radial-gradient(circle,rgba(108,99,255,0.6) 1px,transparent 1px)', backgroundSize:'28px 28px', pointerEvents:'none' }} />

          {/* Floating blobs */}
          <motion.div animate={{ y:[0,-16,0], x:[0,8,0] }} transition={{ duration:6, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', top:'10%', right:'8%', width:'8rem', height:'8rem', borderRadius:'50%', background:'radial-gradient(circle,rgba(108,99,255,0.2),transparent 70%)', pointerEvents:'none' }}
          />
          <motion.div animate={{ y:[0,12,0], x:[0,-6,0] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut', delay:2 }}
            style={{ position:'absolute', bottom:'10%', left:'6%', width:'6rem', height:'6rem', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,101,132,0.2),transparent 70%)', pointerEvents:'none' }}
          />

          <div style={{ position:'relative', zIndex:10 }}>
            <span style={{
              fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#6C63FF',
              display:'inline-flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.25rem',
            }}>
              <span style={{ display:'block', width:'1.5rem', height:'2px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius:'999px' }} />
              Ready to Build?
            </span>

            <h2 style={{
              fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800,
              fontSize:'clamp(1.875rem,5vw,3.25rem)', lineHeight:1.15, letterSpacing:'-0.02em',
              marginBottom:'1.25rem',
            }}>
              <span style={{ color:'#F1F1F1' }}>Let&apos;s Start Your </span>
              <span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                Next Project
              </span>
            </h2>

            <p style={{ color:'#8B8FA8', fontSize:'clamp(1rem,2.5vw,1.125rem)', lineHeight:1.7, maxWidth:'38rem', margin:'0 auto 2.5rem' }}>
              Join 30+ businesses who trusted LockyDev to build their digital presence. Fast turnaround, transparent pricing, no surprises.
            </p>

            <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'center', gap:'1rem' }}>
              <Link href="/packages" style={{
                display:'inline-flex', alignItems:'center', gap:'0.5rem',
                padding:'0.875rem 2rem', borderRadius:'14px',
                background:'linear-gradient(135deg,#6C63FF,#FF6584)',
                color:'#fff', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'0.9375rem',
                textDecoration:'none', boxShadow:'0 6px 24px rgba(108,99,255,0.45)',
                transition:'all 0.2s',
              }}
                onMouseEnter={e=>{const el=e.currentTarget as HTMLElement; el.style.transform='translateY(-3px)'; el.style.boxShadow='0 10px 32px rgba(108,99,255,0.55)'}}
                onMouseLeave={e=>{const el=e.currentTarget as HTMLElement; el.style.transform='none'; el.style.boxShadow='0 6px 24px rgba(108,99,255,0.45)'}}
              >
                <Package size={18} /> Browse Packages
              </Link>

              <a href={waLink(config.whatsapp, WA_MESSAGES.freeQuote(config.companyName))}
                target="_blank" rel="noopener noreferrer"
                style={{
                  display:'inline-flex', alignItems:'center', gap:'0.5rem',
                  padding:'0.875rem 2rem', borderRadius:'14px',
                  background:'linear-gradient(135deg,#25D366,#128C7E)',
                  color:'#fff', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'0.9375rem',
                  textDecoration:'none', boxShadow:'0 6px 24px rgba(37,211,102,0.35)',
                  transition:'all 0.2s',
                }}
                onMouseEnter={e=>{const el=e.currentTarget as HTMLElement; el.style.transform='translateY(-3px)'; el.style.boxShadow='0 10px 32px rgba(37,211,102,0.45)'}}
                onMouseLeave={e=>{const el=e.currentTarget as HTMLElement; el.style.transform='none'; el.style.boxShadow='0 6px 24px rgba(37,211,102,0.35)'}}
              >
                <MessageCircle size={18} /> Get a Free Quote
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
