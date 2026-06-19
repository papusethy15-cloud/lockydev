'use client'
import { Star, Quote } from 'lucide-react'
import SectionHeading from './SectionHeading'

const TESTIMONIALS = [
  { id:'1', name:'Rajesh Kumar',  company:'TechStart India',  role:'Founder',         rating:5, text:'LockyDev built our entire SaaS platform in just 6 weeks. The code quality is exceptional and they communicated every step of the way. Highly recommend!' },
  { id:'2', name:'Priya Sharma',  company:'Bloom Organics',   role:'CEO',              rating:5, text:'Our new website has increased conversions by 3x since launch. The team really understood our brand and translated it beautifully into a digital experience.' },
  { id:'3', name:'Arjun Nair',    company:'FitLife App',      role:'Co-Founder',       rating:5, text:'Professional, fast, and the support after launch is incredible. They answer WhatsApp messages within minutes. Best agency we have worked with.' },
  { id:'4', name:'Sneha Patel',   company:'Decor Studio',     role:'Owner',            rating:5, text:'The website they built loads in under a second. Our Google ranking improved from page 3 to page 1 within a month of launch.' },
  { id:'5', name:'Vikram Singh',  company:'Logistics Corp',   role:'CTO',              rating:5, text:'Complex real-time dashboard — delivered on time and within budget. The Firebase integration is rock-solid.' },
  { id:'6', name:'Ananya Reddy',  company:'EduPath Learning', role:'Product Manager',  rating:5, text:'Clean code, great documentation, and they genuinely care about your project. It felt like having an in-house development team.' },
]

function Stars({ n }: { n: number }) {
  return (
    <div style={{ display:'flex', gap:'0.2rem' }}>
      {Array.from({length:5}).map((_,i) => (
        <Star key={i} size={13} style={{ color: i < n ? '#F59E0B' : '#4A4D6A', fill: i < n ? '#F59E0B' : 'none' }} />
      ))}
    </div>
  )
}

export default function TestimonialsSection() {
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS]
  return (
    <section style={{ padding:'5rem 0', overflow:'hidden' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <SectionHeading
          eyebrow="Testimonials" title="What Our Clients Say" titleGradient="Clients Say"
          subtitle="Real feedback from real projects. We let results speak for themselves."
        />
      </div>

      <div style={{ position:'relative', marginTop:'3.5rem' }}>
        <div style={{ position:'absolute', left:0, top:0, bottom:0, width:'8rem', background:'linear-gradient(to right,#0A0A14,transparent)', zIndex:10, pointerEvents:'none' }} />
        <div style={{ position:'absolute', right:0, top:0, bottom:0, width:'8rem', background:'linear-gradient(to left,#0A0A14,transparent)', zIndex:10, pointerEvents:'none' }} />

        {/* marquee-track class has the animation from globals.css */}
        <div className="marquee-track" style={{ display:'flex', gap:'1.25rem', width:'max-content' }}>
          {doubled.map((t, i) => (
            <div key={i} style={{
              width:'20rem', flexShrink:0,
              background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.07)',
              borderRadius:'20px', padding:'1.5rem',
              display:'flex', flexDirection:'column', gap:'0.875rem',
            }}>
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'0.75rem' }}>
                <div>
                  <p style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.9375rem', color:'#F1F1F1' }}>{t.name}</p>
                  <p style={{ color:'#4A4D6A', fontSize:'0.75rem' }}>{t.role}, {t.company}</p>
                </div>
                <Quote size={22} style={{ color:'rgba(108,99,255,0.25)', flexShrink:0 }} />
              </div>
              <Stars n={t.rating} />
              <p style={{ color:'#8B8FA8', fontSize:'0.8125rem', lineHeight:1.7 }}>&ldquo;{t.text}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
