'use client'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { fadeUp, viewportOnce } from '@/lib/animations'

const STATS = [
  { value:50, suffix:'+',  label:'Projects Completed' },
  { value:30, suffix:'+',  label:'Happy Clients'      },
  { value:3,  suffix:'+',  label:'Years Experience'   },
  { value:24, suffix:'/7', label:'Support Hours'      },
]

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const steps = 1800 / 16; let cur = 0
        const t = setInterval(() => {
          cur++; setCount(Math.round(value * (cur / steps)))
          if (cur >= steps) { setCount(value); clearInterval(t) }
        }, 16)
      }
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [value])
  return <span ref={ref}>{count}{suffix}</span>
}

export default function StatsSection() {
  return (
    <section style={{ padding: '0 0 4rem' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
          className="stats-grid"
          style={{
            display:'grid', gap:'2rem',
            background:'rgba(26,26,46,0.7)', backdropFilter:'blur(20px)',
            WebkitBackdropFilter:'blur(20px)',
            border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px',
            padding:'3rem 2rem',
          }}
        >
          {STATS.map(({ value, suffix, label }) => (
            <div key={label} style={{ textAlign:'center' }}>
              <div style={{
                fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800,
                fontSize:'clamp(2.25rem,5vw,3.5rem)', lineHeight:1,
                background:'linear-gradient(135deg,#6C63FF,#FF6584)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
                marginBottom:'0.5rem',
              }}>
                <Counter value={value} suffix={suffix} />
              </div>
              <p style={{ color:'#8B8FA8', fontSize:'0.9rem', fontWeight:500 }}>{label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
