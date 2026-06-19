'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Globe, Code2, Smartphone, Search, Settings, Cpu, ArrowRight } from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import SectionHeading from './SectionHeading'

const SERVICES = [
  { Icon: Globe,      title:'Business Website', desc:'SEO-optimised, mobile-first websites that convert visitors into paying clients.',    href:'/services', color:'#6C63FF', bg:'rgba(108,99,255,0.08)',  border:'rgba(108,99,255,0.2)'  },
  { Icon: Code2,      title:'Web Application',  desc:'Custom full-stack web apps built with React, Next.js and Firebase.',                  href:'/services', color:'#FF6584', bg:'rgba(255,101,132,0.08)',border:'rgba(255,101,132,0.2)' },
  { Icon: Smartphone, title:'Mobile App',       desc:'Cross-platform React Native apps for iOS and Android.',                              href:'/services', color:'#10B981', bg:'rgba(16,185,129,0.08)', border:'rgba(16,185,129,0.2)'  },
  { Icon: Search,     title:'SEO Services',     desc:'Technical SEO, on-page optimisation and Core Web Vitals improvements.',              href:'/services', color:'#F59E0B', bg:'rgba(245,158,11,0.08)', border:'rgba(245,158,11,0.2)'  },
  { Icon: Settings,   title:'Maintenance',      desc:'Ongoing support, security patches and performance monitoring.',                      href:'/services', color:'#3B82F6', bg:'rgba(59,130,246,0.08)', border:'rgba(59,130,246,0.2)'  },
  { Icon: Cpu,        title:'API Integration',  desc:'Payment gateways, CRMs, analytics, communication APIs and more.',                    href:'/services', color:'#EC4899', bg:'rgba(236,72,153,0.08)', border:'rgba(236,72,153,0.2)'  },
]

export default function ServicesSection() {
  return (
    <section style={{ padding:'5rem 0' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <SectionHeading
          eyebrow="What We Do"
          title="Our Core Services"
          titleGradient="Core Services"
          subtitle="From concept to launch — we handle everything so you can focus on your business."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="services-grid"
          style={{ display:'grid', gap:'1.5rem', marginTop:'3.5rem' }}
        >
          {SERVICES.map(({ Icon, title, desc, href, color, bg, border }) => (
            <motion.div
              key={title}
              variants={fadeUp}
              style={{
                background:'#1A1A2E',
                border:'1px solid rgba(255,255,255,0.08)',
                borderRadius:'20px',
                padding:'1.75rem',
              }}
              whileHover={{
                y: -8,
                boxShadow: '0 0 40px rgba(108,99,255,0.2)',
                borderColor: 'rgba(108,99,255,0.2)',
                transition: { duration: 0.2 },
              }}
            >
              <div style={{
                width:'3rem', height:'3rem', borderRadius:'14px',
                background: bg, border:`1px solid ${border}`,
                display:'flex', alignItems:'center', justifyContent:'center',
                marginBottom:'1.25rem',
              }}>
                <Icon size={22} style={{ color }} />
              </div>

              <h3 style={{
                fontFamily:'var(--font-jakarta,sans-serif)',
                fontWeight:700, fontSize:'1.0625rem',
                color:'#F1F1F1', marginBottom:'0.5rem',
              }}>
                {title}
              </h3>

              <p style={{
                color:'#8B8FA8', fontSize:'0.875rem',
                lineHeight:1.65, marginBottom:'1.25rem',
              }}>
                {desc}
              </p>

              <Link href={href} style={{
                display:'inline-flex', alignItems:'center', gap:'0.375rem',
                fontSize:'0.8125rem', fontWeight:600,
                color:'#6C63FF', textDecoration:'none',
              }}>
                Learn More <ArrowRight size={13} />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
