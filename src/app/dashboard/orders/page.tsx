'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, Search, ChevronRight, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientOrders } from '@/lib/firestore'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Order } from '@/types'

const STATUS_META: Record<string,(readonly[string,string])> = {
  pending:     ['#F59E0B','rgba(245,158,11,0.12)'] as const,
  confirmed:   ['#3B82F6','rgba(59,130,246,0.12)']  as const,
  in_progress: ['#6C63FF','rgba(108,99,255,0.12)']  as const,
  delivered:   ['#10B981','rgba(16,185,129,0.12)']  as const,
  cancelled:   ['#EF4444','rgba(239,68,68,0.12)']   as const,
}
const PAY_META: Record<string,(readonly[string,string])> = {
  paid:     ['#10B981','rgba(16,185,129,0.12)'] as const,
  pending:  ['#F59E0B','rgba(245,158,11,0.12)'] as const,
  failed:   ['#EF4444','rgba(239,68,68,0.12)']  as const,
  refunded: ['#8B8FA8','rgba(255,255,255,0.08)'] as const,
}

function Sk({ w='100%', h=14 }: { w?: string|number; h?: number }) {
  return <div style={{ width:w, height:h, borderRadius:8, background:'rgba(255,255,255,0.06)', animation:'dbspin2 1.4s ease infinite' }} />
}

export default function OrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!user) return
    getClientOrders(user.uid).then(o => { setOrders(o); setLoading(false) })
  }, [user])

  const filtered = orders.filter(o =>
    !search ||
    o.packageName?.toLowerCase().includes(search.toLowerCase()) ||
    o.invoiceNumber?.toLowerCase().includes(search.toLowerCase())
  )

  const statusLabel = (s: string) => s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())

  return (
    <>
      <style>{`@keyframes dbspin2{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ display:'flex', flexDirection:'column', gap:20, paddingBottom:40 }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:26, letterSpacing:'-0.02em', color:'var(--text-primary)', margin:0 }}>My Orders</h1>
            <p style={{ fontSize:13, color:'var(--text-muted)', margin:'4px 0 0' }}>
              {loading ? 'Loading…' : `${orders.length} order${orders.length !== 1 ? 's' : ''} total`}
            </p>
          </div>
          {/* Search */}
          <div style={{ position:'relative', flexShrink:0 }}>
            <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-faint)', pointerEvents:'none' }} />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search orders…"
              onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
              style={{ padding:'9px 14px 9px 36px', borderRadius:12, border:`1px solid ${focused?'rgba(108,99,255,0.5)':'rgba(255,255,255,0.1)'}`, background:'rgba(255,255,255,0.04)', color:'var(--text-primary)', fontSize:13, outline:'none', width:220, transition:'border-color 0.15s', fontFamily:'inherit' }} />
          </div>
        </div>

        {/* Table card */}
        <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, overflow:'hidden' }}>
          {loading ? (
            <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:16 }}>
              {[0,1,2,3,4].map(i=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:16 }}>
                  <Sk w={40} h={40} />
                  <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}><Sk w="60%" /><Sk w="40%" h={11} /></div>
                  <Sk w={70} /><Sk w={70} /><Sk w={70} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'64px 24px', textAlign:'center' }}>
              <div style={{ width:64, height:64, borderRadius:20, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
                <Package size={28} style={{ color:'#6C63FF' }} />
              </div>
              <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:18, margin:'0 0 8px', color:'var(--text-primary)' }}>
                {orders.length === 0 ? 'No orders yet' : 'No results found'}
              </p>
              <p style={{ fontSize:13, color:'var(--text-muted)', margin:'0 0 20px', maxWidth:280, lineHeight:1.5 }}>
                {orders.length === 0 ? 'Browse our packages and place your first order.' : `No orders match "${search}"`}
              </p>
              {orders.length === 0 && (
                <Link href="/packages" style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'10px 20px', borderRadius:12, background:'linear-gradient(135deg,#6C63FF,#8B5CF6)', color:'#fff', fontSize:13, fontWeight:600, textDecoration:'none' }}>
                  <Sparkles size={14} /> Browse Packages
                </Link>
              )}
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', minWidth:600 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    {['Order','Package','Amount','Payment','Status','Date',''].map(h=>(
                      <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:600, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(order => {
                    const [sc,sb] = STATUS_META[order.status] || ['#8B8FA8','rgba(255,255,255,0.08)']
                    const [pc,pb] = PAY_META[order.paymentStatus] || ['#8B8FA8','rgba(255,255,255,0.08)']
                    return (
                      <tr key={order.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background 0.12s' }}
                        onMouseEnter={e=>(e.currentTarget.style.background='rgba(255,255,255,0.02)')}
                        onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ fontSize:12, fontFamily:'var(--font-mono,monospace)', color:'var(--text-faint)' }}>{order.invoiceNumber}</span>
                        </td>
                        <td style={{ padding:'14px 16px', maxWidth:200 }}>
                          <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{order.packageName}</p>
                          <p style={{ fontSize:11, color:'var(--text-faint)', margin:'2px 0 0', textTransform:'capitalize' }}>{order.billingType}</p>
                        </td>
                        <td style={{ padding:'14px 16px', whiteSpace:'nowrap' }}>
                          <span style={{ fontSize:14, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)' }}>{formatCurrency(order.totalAmount)}</span>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ display:'inline-block', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, background:pb, color:pc, textTransform:'capitalize' }}>{order.paymentStatus}</span>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ display:'inline-block', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, background:sb, color:sc }}>{statusLabel(order.status)}</span>
                        </td>
                        <td style={{ padding:'14px 16px', whiteSpace:'nowrap' }}>
                          <span style={{ fontSize:12, color:'var(--text-faint)' }}>{formatDate(order.createdAt?.toDate?.() || order.createdAt)}</span>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <Link href={`/dashboard/orders/${order.id}`}
                            style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'6px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)', fontSize:12, fontWeight:500, color:'var(--text-muted)', textDecoration:'none', transition:'all 0.15s', whiteSpace:'nowrap' }}
                            onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(108,99,255,0.4)';e.currentTarget.style.color='#6C63FF'}}
                            onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.1)';e.currentTarget.style.color='var(--text-muted)'}}>
                            View <ChevronRight size={13} />
                          </Link>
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
    </>
  )
}
