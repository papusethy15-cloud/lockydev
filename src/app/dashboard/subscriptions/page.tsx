'use client'
import { useEffect, useState } from 'react'
import { RefreshCw, AlertCircle, Calendar, CreditCard, Zap } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientSubscriptions } from '@/lib/firestore'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Subscription } from '@/types'
import toast from 'react-hot-toast'

const STATUS_META: Record<string,[string,string,string]> = {
  active:   ['#10B981','rgba(16,185,129,0.12)','Active'],
  past_due: ['#F59E0B','rgba(245,158,11,0.12)','Past Due'],
  paused:   ['#8B8FA8','rgba(255,255,255,0.08)','Paused'],
  cancelled:['#EF4444','rgba(239,68,68,0.12)','Cancelled'],
  expired:  ['#8B8FA8','rgba(255,255,255,0.08)','Expired'],
}

function Sk({ w='100%', h=14 }: { w?: string|number; h?: number }) {
  return <div style={{ width:w, height:h, borderRadius:8, background:'rgba(255,255,255,0.06)' }} />
}

export default function SubscriptionsPage() {
  const { user } = useAuth()
  const [subs, setSubs] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getClientSubscriptions(user.uid).then(s => { setSubs(s); setLoading(false) })
  }, [user])

  const active = subs.filter(s => s.status === 'active')
  const others = subs.filter(s => s.status !== 'active')

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, paddingBottom:40 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:26, letterSpacing:'-0.02em', color:'var(--text-primary)', margin:0 }}>My Subscriptions</h1>
        <p style={{ fontSize:13, color:'var(--text-muted)', margin:'4px 0 0' }}>
          {loading ? 'Loading…' : `${active.length} active · ${subs.length} total`}
        </p>
      </div>

      {/* Active plans summary strip */}
      {!loading && active.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:12 }}>
          {[
            { label:'Active Plans', value:String(active.length), icon:RefreshCw, color:'#10B981', bg:'rgba(16,185,129,0.12)' },
            { label:'Monthly Spend', value:formatCurrency(active.filter(s=>s.plan==='monthly').reduce((a,s)=>a+s.amount,0)), icon:CreditCard, color:'#6C63FF', bg:'rgba(108,99,255,0.12)' },
            { label:'Yearly Spend', value:formatCurrency(active.filter(s=>s.plan==='yearly').reduce((a,s)=>a+s.amount,0)), icon:Calendar, color:'#3B82F6', bg:'rgba(59,130,246,0.12)' },
          ].map(({ label, value, icon:Icon, color, bg }) => (
            <div key={label} style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:16, display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:40, height:40, borderRadius:12, background:bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:20, color:'var(--text-primary)', margin:0 }}>{value}</p>
                <p style={{ fontSize:12, color:'var(--text-muted)', margin:'2px 0 0' }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {[0,1,2].map(i=>(
            <div key={i} style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}><Sk w="40%" h={18} /><Sk w={70} h={24} /></div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>{[0,1,2,3].map(j=><Sk key={j} h={32} />)}</div>
            </div>
          ))}
        </div>
      ) : subs.length === 0 ? (
        <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:'64px 24px', textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center' }}>
          <div style={{ width:64, height:64, borderRadius:20, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
            <RefreshCw size={28} style={{ color:'#6C63FF' }} />
          </div>
          <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:18, color:'var(--text-primary)', margin:'0 0 8px' }}>No subscriptions yet</p>
          <p style={{ fontSize:13, color:'var(--text-muted)', margin:0, maxWidth:280, lineHeight:1.5 }}>Monthly and yearly recurring plans will appear here after purchase.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {[...active, ...others].map(sub => {
            const [sc, sb, sl] = STATUS_META[sub.status] || ['#8B8FA8','rgba(255,255,255,0.08)','Unknown']
            const daysLeft = sub.nextBillingDate ? Math.ceil((new Date(sub.nextBillingDate?.toDate?.() || sub.nextBillingDate).getTime() - Date.now()) / 86400000) : null
            return (
              <div key={sub.id} style={{ background:'var(--bg-card)', border:`1px solid ${sub.status === 'active' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.07)'}`, borderRadius:20, padding:24 }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginBottom:16, flexWrap:'wrap' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:42, height:42, borderRadius:12, background:sb, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <RefreshCw size={18} style={{ color:sc }} />
                    </div>
                    <div>
                      <h3 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:15, color:'var(--text-primary)', margin:0 }}>{sub.packageName}</h3>
                      <p style={{ fontSize:12, color:'var(--text-faint)', margin:'3px 0 0', textTransform:'capitalize' }}>{sub.plan} plan · via {sub.gateway}</p>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:20, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)' }}>{formatCurrency(sub.amount)}</span>
                    <span style={{ padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, background:sb, color:sc }}>{sl}</span>
                  </div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                  {[
                    ['Started', formatDate(sub.startDate?.toDate?.() || sub.startDate)],
                    ['Next Billing', sub.status==='active' ? formatDate(sub.nextBillingDate?.toDate?.() || sub.nextBillingDate) : '—'],
                    ['Auto-Renew', sub.autoRenew ? 'Yes' : 'No'],
                    ...(daysLeft !== null && sub.status === 'active' ? [['Renews In', `${daysLeft} days`] as [string,string]] : []),
                  ].map(([l,v]) => (
                    <div key={l as string}>
                      <p style={{ fontSize:11, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 4px' }}>{l as string}</p>
                      <p style={{ fontSize:14, fontWeight:600, color:'var(--text-primary)', margin:0 }}>{v as string}</p>
                    </div>
                  ))}
                </div>
                {sub.status === 'active' && (
                  <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', justifyContent:'flex-end' }}>
                    <button onClick={()=>toast('To cancel, contact us on WhatsApp or email.')}
                      style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:10, border:'1px solid rgba(239,68,68,0.25)', background:'transparent', color:'#EF4444', fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'inherit', transition:'background 0.15s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.08)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <AlertCircle size={13} /> Cancel Subscription
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
