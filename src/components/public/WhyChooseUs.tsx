'use client'
import { motion } from 'framer-motion'
import { Zap, Search, Smartphone, Database, Clock, DollarSign, CheckCircle2 } from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from './SectionHeading'

const FEATURES = [
  { Icon: Zap,        title:'Fast Delivery',       desc:'We ship production-ready code in days, not months. Sprint-based workflow.',     color:'#6C63FF' },
  { Icon: Search,     title:'SEO Optimised',        desc:'Every project built with Core Web Vitals and Lighthouse 90+ in mind.',         color:'#FF6584' },
  { Icon: Smartphone, title:'Mobile First',         desc:'Pixel-perfect across all devices — phones, tablets, desktops.',                color:'#10B981' },
  { Icon: Database,   title:'Firebase Powered',     desc:'Scalable real-time database, auth, and cloud functions from day one.',         color:'#F59E0B' },
  { Icon: Clock,      title:'24/7 Support',         desc:'WhatsApp + email support. We respond fast — usually within the hour.',        color:'#3B82F6' },
  { Icon: DollarSign, title:'Transparent Pricing',  desc:'Fixed prices published upfront. No surprise invoices, ever.',                 color:'#EC4899' },
]

const SCORES  = [{ label:'Performance', score:'98' }, { label:'SEO', score:'95' }, { label:'Best Practices', score:'100' }]
const METRICS = [
  { label:'First Contentful Paint',  val:'0.4s', pct:92  },
  { label:'Largest Contentful Paint', val:'1.1s', pct:84 },
  { label:'Total Blocking Time',     val:'0ms',  pct:100 },
]

export default function WhyChooseUs() {
  return (
    <section style={{ padding:'5rem 0' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <div className="why-grid" style={{ display:'grid', gap:'4rem', alignItems:'center' }}>

          {/* Left — feature list */}
          <div>
            <SectionHeading
              eyebrow="Why Us"
              title="Why Businesses Choose LockyDev"
              titleGradient="LockyDev"
              align="left"
            />
            <motion.ul
              variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
              style={{ display:'flex', flexDirection:'column', gap:'1.25rem', marginTop:'2.5rem', listStyle:'none', padding:0 }}
            >
              {FEATURES.map(({ Icon, title, desc, color }) => (
                <motion.li key={title} variants={fadeUp} style={{ display:'flex', alignItems:'flex-start', gap:'1rem' }}>
                  <div style={{
                    width:'2.5rem', height:'2.5rem', borderRadius:'12px', flexShrink:0,
                    background:`${color}18`, border:`1px solid ${color}30`,
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div>
                    <h4 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.9375rem', color:'#F1F1F1', marginBottom:'0.2rem' }}>
                      {title}
                    </h4>
                    <p style={{ color:'#8B8FA8', fontSize:'0.8125rem', lineHeight:1.65 }}>{desc}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* Right — Lighthouse mockup */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
            style={{ display:'flex', alignItems:'center', justifyContent:'center' }}
          >
            <div style={{ position:'relative', width:'100%', maxWidth:'26rem' }}>
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,#6C63FF,#FF6584)', opacity:0.08, borderRadius:'50%', filter:'blur(60px)', transform:'scale(1.1)' }} />
              <div style={{
                position:'relative', background:'rgba(26,26,46,0.8)', backdropFilter:'blur(20px)',
                WebkitBackdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.08)',
                borderRadius:'20px', padding:'1.5rem', display:'flex', flexDirection:'column', gap:'1rem',
              }}>
                {/* Fake browser bar */}
                <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                  <div style={{ display:'flex', gap:'0.375rem' }}>
                    {['#EF4444','#F59E0B','#10B981'].map(c => (
                      <div key={c} style={{ width:'0.75rem', height:'0.75rem', borderRadius:'50%', background:c, opacity:0.7 }} />
                    ))}
                  </div>
                  <div style={{ flex:1, height:'1.75rem', borderRadius:'8px', background:'rgba(255,255,255,0.04)', display:'flex', alignItems:'center', paddingLeft:'0.75rem' }}>
                    <span style={{ color:'#4A4D6A', fontSize:'0.75rem' }}>lockydev.com</span>
                  </div>
                </div>

                {/* Scores */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
                  {SCORES.map(({ label, score }) => (
                    <div key={label} style={{ background:'rgba(255,255,255,0.04)', borderRadius:'12px', padding:'0.875rem 0.5rem', textAlign:'center' }}>
                      <div style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.625rem', color:'#10B981' }}>{score}</div>
                      <div style={{ color:'#4A4D6A', fontSize:'0.6875rem', marginTop:'0.2rem' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Metric bars */}
                {METRICS.map(({ label, val, pct }) => (
                  <div key={label}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.4rem' }}>
                      <span style={{ color:'#8B8FA8', fontSize:'0.75rem' }}>{label}</span>
                      <span style={{ color:'#10B981', fontSize:'0.75rem', fontWeight:600 }}>{val}</span>
                    </div>
                    <div style={{ height:'0.375rem', background:'rgba(255,255,255,0.06)', borderRadius:'999px', overflow:'hidden' }}>
                      <motion.div
                        initial={{ width:0 }} whileInView={{ width:`${pct}%` }}
                        viewport={{ once:true }} transition={{ duration:1, delay:0.3, ease:'easeOut' }}
                        style={{ height:'100%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius:'999px' }}
                      />
                    </div>
                  </div>
                ))}

                {/* Badges */}
                <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', paddingTop:'0.25rem' }}>
                  {['Accessible','SEO Ready','PWA','Secure'].map(t => (
                    <span key={t} style={{
                      display:'inline-flex', alignItems:'center', gap:'0.3rem',
                      padding:'0.2rem 0.625rem', borderRadius:'9999px', fontSize:'0.7rem', fontWeight:600,
                      background:'rgba(16,185,129,0.12)', color:'#10B981', border:'1px solid rgba(16,185,129,0.2)',
                    }}>
                      <CheckCircle2 size={10} />{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
