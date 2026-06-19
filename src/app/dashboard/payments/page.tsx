'use client'
import { useEffect, useState } from 'react'
import { CreditCard, CheckCircle2, XCircle, RefreshCw, TrendingUp } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientPayments } from '@/lib/firestore'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Payment } from '@/types'

const STATUS_META: Record<string, [string, string]> = {
  success:  ['#10B981', 'rgba(16,185,129,0.12)'],
  failed:   ['#EF4444', 'rgba(239,68,68,0.12)'],
  refunded: ['#F59E0B', 'rgba(245,158,11,0.12)'],
}

const GATEWAY_META: Record<string, [string, string]> = {
  razorpay: ['#3395FF', 'Razorpay'],
  stripe:   ['#635BFF', 'Stripe'],
}

const METHOD_ICON: Record<string, string> = {
  upi: '₹ UPI', card: '💳 Card', netbanking: '🏦 Net Banking',
  wallet: '👛 Wallet', emi: '📅 EMI',
}

function Sk({ w='100%', h=14 }: { w?: string|number; h?: number }) {
  return <div style={{ width:w, height:h, borderRadius:8, background:'rgba(255,255,255,0.06)' }} />
}

export default function PaymentsPage() {
  const { user } = useAuth()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getClientPayments(user.uid).then(p => { setPayments(p); setLoading(false) })
  }, [user])

  const successful   = payments.filter(p => p.status === 'success')
  const totalPaid    = successful.reduce((a, p) => a + p.amount, 0)
  const lastPayment  = successful[0]

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, paddingBottom:40 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:26, letterSpacing:'-0.02em', color:'var(--text-primary)', margin:0 }}>Payment History</h1>
          <p style={{ fontSize:13, color:'var(--text-muted)', margin:'4px 0 0' }}>
            {loading ? 'Loading…' : `${successful.length} successful payment${successful.length !== 1 ? 's' : ''}`}
          </p>
        </div>
      </div>

      {/* Summary */}
      {!loading && payments.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:12 }}>
          {[
            { label:'Total Paid',       value:formatCurrency(totalPaid),           icon:TrendingUp,    color:'#6C63FF', bg:'rgba(108,99,255,0.12)' },
            { label:'Transactions',     value:String(successful.length),           icon:CheckCircle2,  color:'#10B981', bg:'rgba(16,185,129,0.12)' },
            { label:'Last Payment',     value:lastPayment ? formatCurrency(lastPayment.amount) : '—', icon:CreditCard, color:'#3B82F6', bg:'rgba(59,130,246,0.12)' },
            { label:'Failed',           value:String(payments.filter(p=>p.status==='failed').length), icon:XCircle, color:'#EF4444', bg:'rgba(239,68,68,0.12)' },
          ].map(({ label, value, icon:Icon, color, bg }) => (
            <div key={label} style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <Icon size={17} style={{ color }} />
              </div>
              <div>
                <p style={{ fontSize:12, color:'var(--text-faint)', margin:0 }}>{label}</p>
                <p style={{ fontSize:16, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)', margin:'2px 0 0' }}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment list */}
      <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:15, color:'var(--text-primary)', margin:0 }}>Transactions</h2>
        </div>

        {loading ? (
          <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:16 }}>
            {[0,1,2,3,4].map(i=>(
              <div key={i} style={{ display:'flex', alignItems:'center', gap:16 }}>
                <Sk w={40} h={40} />
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}><Sk w="50%" /><Sk w="35%" h={11} /></div>
                <Sk w={80} /><Sk w={80} />
              </div>
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'64px 24px', textAlign:'center' }}>
            <div style={{ width:64, height:64, borderRadius:20, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
              <CreditCard size={28} style={{ color:'#6C63FF' }} />
            </div>
            <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:18, color:'var(--text-primary)', margin:'0 0 8px' }}>No payments yet</p>
            <p style={{ fontSize:13, color:'var(--text-muted)', margin:0, maxWidth:280, lineHeight:1.5 }}>
              Your payment history will appear here after your first purchase.
            </p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:560 }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                  {['Transaction ID','Amount','Gateway','Method','Date','Status'].map(h=>(
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:600, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => {
                  const [sc, sb] = STATUS_META[p.status] || ['#8B8FA8','rgba(255,255,255,0.08)']
                  const [gc, gn] = GATEWAY_META[p.gateway] || ['#8B8FA8', p.gateway]
                  const Icon = p.status === 'success' ? CheckCircle2 : p.status === 'failed' ? XCircle : RefreshCw
                  return (
                    <tr key={p.id}
                      style={{ borderBottom: i < payments.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition:'background 0.12s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div style={{ width:36, height:36, borderRadius:10, background:sb, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <Icon size={15} style={{ color:sc }} />
                          </div>
                          <span style={{ fontSize:11, fontFamily:'var(--font-mono,monospace)', color:'var(--text-faint)' }}>
                            {p.gatewayPaymentId?.slice(0,20) || p.id?.slice(0,16)}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:15, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)' }}>{formatCurrency(p.amount)}</span>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:13, fontWeight:600, color:gc }}>{gn}</span>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:12, color:'var(--text-muted)', textTransform:'capitalize' }}>
                          {p.method ? (METHOD_ICON[p.method] || p.method) : '—'}
                        </span>
                      </td>
                      <td style={{ padding:'14px 16px', whiteSpace:'nowrap' }}>
                        <span style={{ fontSize:12, color:'var(--text-faint)' }}>{formatDate(p.createdAt?.toDate?.() || p.createdAt)}</span>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, background:sb, color:sc, textTransform:'capitalize' }}>{p.status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
