'use client'
import { motion } from 'framer-motion'

export type BillingOption = 'onetime' | 'monthly' | 'yearly'

interface Props {
  value: BillingOption
  onChange: (v: BillingOption) => void
  showOnetime?: boolean   // show one-time option (only when packages support it)
  showMonthly?: boolean
  showYearly?: boolean
}

const LABELS: Record<BillingOption, string> = {
  onetime: 'One-Time',
  monthly: 'Monthly',
  yearly:  'Yearly',
}

export default function BillingToggle({
  value, onChange,
  showOnetime = true, showMonthly = true, showYearly = true,
}: Props) {
  const options: BillingOption[] = [
    ...(showOnetime ? ['onetime' as const] : []),
    ...(showMonthly ? ['monthly' as const] : []),
    ...(showYearly  ? ['yearly'  as const] : []),
  ]

  if (options.length <= 1) return null

  return (
    <div style={{
      display:'inline-flex', alignItems:'center', gap:'0.25rem',
      padding:'0.25rem', borderRadius:'14px',
      background:'rgba(26,26,46,0.7)', backdropFilter:'blur(20px)',
      WebkitBackdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.08)',
    }}>
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          style={{
            position:'relative', padding:'0.5rem 1.1rem', borderRadius:'10px',
            fontSize:'0.8125rem', fontWeight:600, border:'none', cursor:'pointer',
            background:'transparent',
            color: value === opt ? '#fff' : '#8B8FA8',
            transition:'color 0.2s',
            display:'flex', alignItems:'center', gap:'0.375rem',
          }}
        >
          {value === opt && (
            <motion.span
              layoutId="billing-pill"
              style={{ position:'absolute', inset:0, borderRadius:'10px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', zIndex:0 }}
              transition={{ type:'spring', damping:25, stiffness:300 }}
            />
          )}
          <span style={{ position:'relative', zIndex:1 }}>{LABELS[opt]}</span>
          {opt === 'yearly' && (
            <span style={{
              position:'relative', zIndex:1,
              fontSize:'0.625rem', fontWeight:700, padding:'0.1rem 0.375rem',
              borderRadius:'9999px',
              background: value === 'yearly' ? 'rgba(255,255,255,0.2)' : 'rgba(16,185,129,0.15)',
              color:      value === 'yearly' ? '#fff' : '#10B981',
              border:     value === 'yearly' ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(16,185,129,0.25)',
            }}>
              Save 20%
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
