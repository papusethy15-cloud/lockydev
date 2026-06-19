'use client'
import { motion } from 'framer-motion'
import { fadeUp, viewportOnce } from '@/lib/animations'

interface Props {
  eyebrow?: string
  title: string
  titleGradient?: string
  subtitle?: string
  align?: 'left' | 'center' | 'right'
  className?: string
}

export default function SectionHeading({ eyebrow, title, titleGradient, subtitle, align = 'center', className }: Props) {
  const alignStyle: React.CSSProperties = {
    textAlign: align,
    alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
  }

  const renderTitle = () => {
    if (!titleGradient) return <span style={{ color:'#F1F1F1' }}>{title}</span>
    const parts = title.split(titleGradient)
    return (
      <>
        {parts[0] && <span style={{ color:'#F1F1F1' }}>{parts[0]}</span>}
        <span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
          {titleGradient}
        </span>
        {parts[1] && <span style={{ color:'#F1F1F1' }}>{parts[1]}</span>}
      </>
    )
  }

  return (
    <motion.div
      variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}
      style={{ display:'flex', flexDirection:'column', gap:'0.75rem', ...alignStyle }}
      className={className}
    >
      {eyebrow && (
        <span style={{
          fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase',
          color:'#6C63FF', display:'inline-flex', alignItems:'center', gap:'0.5rem',
        }}>
          <span style={{ display:'block', width:'1.5rem', height:'2px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius:'999px' }} />
          {eyebrow}
        </span>
      )}
      <h2 style={{
        fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800,
        fontSize:'clamp(1.75rem,4vw,3rem)', lineHeight:1.15, letterSpacing:'-0.02em',
      }}>
        {renderTitle()}
      </h2>
      {subtitle && (
        <p style={{
          color:'#8B8FA8', fontSize:'clamp(0.9375rem,2vw,1.0625rem)', lineHeight:1.7,
          maxWidth: align === 'center' ? '40rem' : 'none',
        }}>
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
