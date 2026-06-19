'use client'
import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Send, Download, CheckCircle2, Clock, RefreshCw, Package, MessageSquare, FolderOpen, FileText } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getOrderById, getOrderMilestones, getOrderFiles, listenToOrderMessages, sendOrderMessage } from '@/lib/firestore'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import type { Order, Milestone, Message, OrderFile } from '@/types'
import toast from 'react-hot-toast'

const M_COLOR = { completed:'#10B981', in_progress:'#6C63FF', pending:'#4A4D6A' }
const M_BG    = { completed:'rgba(16,185,129,0.12)', in_progress:'rgba(108,99,255,0.12)', pending:'rgba(255,255,255,0.04)' }
const M_ICON  = { completed:CheckCircle2, in_progress:RefreshCw, pending:Clock }

const S_COLOR: Record<string,string> = { pending:'#F59E0B', confirmed:'#3B82F6', in_progress:'#6C63FF', delivered:'#10B981', cancelled:'#EF4444' }
const S_BG:    Record<string,string> = { pending:'rgba(245,158,11,0.12)', confirmed:'rgba(59,130,246,0.12)', in_progress:'rgba(108,99,255,0.12)', delivered:'rgba(16,185,129,0.12)', cancelled:'rgba(239,68,68,0.12)' }

function Chip({ color, bg, label }: { color:string; bg:string; label:string }) {
  return <span style={{ display:'inline-block', padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, background:bg, color, textTransform:'capitalize' }}>{label}</span>
}
function SCard({ children, style={} }: { children:React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, overflow:'hidden', ...style }}>{children}</div>
}
function SHead({ icon:Icon, title, right, color='#6C63FF' }: { icon:React.ElementType; title:string; right?:React.ReactNode; color?:string }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', gap:12 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:30, height:30, borderRadius:8, background:`${color}20`, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon size={14} style={{ color }} />
        </div>
        <h2 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:14, color:'var(--text-primary)', margin:0 }}>{title}</h2>
      </div>
      {right}
    </div>
  )
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [order, setOrder] = useState<Order|null>(null)
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [files, setFiles] = useState<OrderFile[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [msgFocused, setMsgFocused] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!id||!user) return
    const oid = String(id)
    getOrderById(oid).then(setOrder)
    getOrderMilestones(oid).then(setMilestones)
    getOrderFiles(oid).then(setFiles)
    return listenToOrderMessages(oid, setMessages)
  }, [id, user])

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!msg.trim()||!user||!id) return
    setSending(true)
    try { await sendOrderMessage(String(id), user.uid, user.name, 'client', msg.trim()); setMsg('') }
    catch { toast.error('Failed to send') }
    finally { setSending(false) }
  }

  if (!order) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:400 }}>
      <div style={{ width:36, height:36, borderRadius:'50%', border:'2.5px solid rgba(108,99,255,0.2)', borderTopColor:'#6C63FF', animation:'dbspin 0.75s linear infinite' }} />
      <style>{`@keyframes dbspin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const done = milestones.filter(m=>m.status==='completed').length
  const pct  = milestones.length > 0 ? Math.round((done/milestones.length)*100) : 0
  const sc   = S_COLOR[order.status] || '#8B8FA8'
  const sb   = S_BG[order.status]    || 'rgba(255,255,255,0.08)'

  return (
    <>
      <style>{`@keyframes dbspin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ display:'flex', flexDirection:'column', gap:16, paddingBottom:40 }}>

        {/* Breadcrumb */}
        <nav style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'var(--text-faint)', flexWrap:'wrap' }}>
          <Link href="/dashboard" style={{ color:'var(--text-faint)', textDecoration:'none' }}
            onMouseEnter={e=>e.currentTarget.style.color='#6C63FF'} onMouseLeave={e=>e.currentTarget.style.color='var(--text-faint)'}>Dashboard</Link>
          <ChevronRight size={12} />
          <Link href="/dashboard/orders" style={{ color:'var(--text-faint)', textDecoration:'none' }}
            onMouseEnter={e=>e.currentTarget.style.color='#6C63FF'} onMouseLeave={e=>e.currentTarget.style.color='var(--text-faint)'}>Orders</Link>
          <ChevronRight size={12} />
          <span style={{ color:'var(--text-muted)' }}>{order.invoiceNumber}</span>
        </nav>

        {/* Order header card */}
        <SCard>
          <div style={{ padding:'20px 20px 0' }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginBottom:16, flexWrap:'wrap' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:44, height:44, borderRadius:14, background:'rgba(108,99,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Package size={20} style={{ color:'#6C63FF' }} />
                </div>
                <div>
                  <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:20, color:'var(--text-primary)', margin:0 }}>{order.packageName}</h1>
                  <p style={{ fontSize:12, color:'var(--text-faint)', margin:'3px 0 0', fontFamily:'var(--font-mono,monospace)' }}>{order.invoiceNumber} · {formatDate(order.createdAt?.toDate?.() || order.createdAt)}</p>
                </div>
              </div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                <Chip color={order.paymentStatus==='paid'?'#10B981':'#F59E0B'} bg={order.paymentStatus==='paid'?'rgba(16,185,129,0.12)':'rgba(245,158,11,0.12)'} label={order.paymentStatus} />
                <Chip color={sc} bg={sb} label={order.status.replace(/_/g,' ')} />
              </div>
            </div>
            {/* Amounts */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(100px,1fr))', gap:0, borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:0 }}>
              {[['Subtotal',formatCurrency(order.subtotal)],['GST (18%)',formatCurrency(order.tax)],['Total',formatCurrency(order.totalAmount)],['Billing',order.billingType]].map(([l,v],i)=>(
                <div key={l as string} style={{ padding:'14px 16px', borderRight:i<3?'1px solid rgba(255,255,255,0.06)':undefined }}>
                  <p style={{ fontSize:11, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 4px' }}>{l as string}</p>
                  <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:15, color:'var(--text-primary)', margin:0, textTransform:'capitalize' }}>{v as string}</p>
                </div>
              ))}
            </div>
          </div>
        </SCard>

        {/* Milestones */}
        {milestones.length > 0 && (
          <SCard>
            <SHead icon={RefreshCw} title="Project Progress" color="#6C63FF"
              right={<span style={{ fontSize:12, color:'var(--text-muted)' }}>{done}/{milestones.length} milestones · {pct}%</span>} />
            <div style={{ padding:'16px 20px' }}>
              <div style={{ height:8, borderRadius:99, background:'rgba(255,255,255,0.06)', marginBottom:20, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${pct}%`, borderRadius:99, background:'linear-gradient(135deg,#6C63FF,#FF6584)', transition:'width 0.7s ease' }} />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {milestones.map(m => {
                  const Icon = M_ICON[m.status]
                  return (
                    <div key={m.id} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'12px 14px', borderRadius:12, background:M_BG[m.status] }}>
                      <div style={{ width:28, height:28, borderRadius:8, background:`${M_COLOR[m.status]}20`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Icon size={14} style={{ color:M_COLOR[m.status] }} />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:m.description?4:0 }}>
                          <span style={{ fontSize:13, fontWeight:600, color:m.status==='completed'?'var(--text-primary)':'var(--text-muted)' }}>{m.title}</span>
                          <Chip color={M_COLOR[m.status]} bg={`${M_COLOR[m.status]}20`} label={m.status.replace(/_/g,' ')} />
                          {m.dueDate && <span style={{ fontSize:11, color:'var(--text-faint)' }}>Due: {formatDate(m.dueDate)}</span>}
                        </div>
                        {m.description && <p style={{ fontSize:12, color:'var(--text-faint)', margin:0, lineHeight:1.4 }}>{m.description}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </SCard>
        )}

        {/* Files */}
        {files.length > 0 && (
          <SCard>
            <SHead icon={FolderOpen} title="Shared Files" color="#10B981" />
            <div style={{ padding:'8px 12px 12px', display:'flex', flexDirection:'column', gap:6 }}>
              {files.map(f => (
                <div key={f.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:12, background:'rgba(255,255,255,0.03)' }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <FileText size={15} style={{ color:'#6C63FF' }} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:13, fontWeight:500, color:'var(--text-primary)', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{f.name}</p>
                    <p style={{ fontSize:11, color:'var(--text-faint)', margin:'2px 0 0', textTransform:'capitalize' }}>{f.uploaderRole} · {formatDate(f.createdAt?.toDate?.() || f.createdAt)}</p>
                  </div>
                  <a href={f.url} target="_blank" rel="noopener noreferrer"
                    style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'6px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)', fontSize:12, color:'var(--text-muted)', textDecoration:'none', whiteSpace:'nowrap' }}>
                    <Download size={12} /> Download
                  </a>
                </div>
              ))}
            </div>
          </SCard>
        )}

        {/* Chat */}
        <SCard>
          <SHead icon={MessageSquare} title="Project Chat" color="#F59E0B"
            right={<span style={{ fontSize:11, color:'var(--text-faint)' }}>Direct line with LockyDev team</span>} />
          <div style={{ height:320, overflowY:'auto', padding:'12px 16px', display:'flex', flexDirection:'column', gap:10 }}>
            {messages.length === 0 ? (
              <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-faint)', fontSize:13 }}>
                No messages yet. Start the conversation!
              </div>
            ) : messages.map(m => {
              const isMe = m.senderId === user?.uid
              return (
                <div key={m.id} style={{ display:'flex', gap:8, flexDirection:isMe?'row-reverse':'row' }}>
                  <div style={{ width:28, height:28, borderRadius:'50%', background:isMe?'rgba(108,99,255,0.2)':'rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:isMe?'#6C63FF':'var(--text-muted)', flexShrink:0 }}>
                    {m.senderName?.slice(0,1).toUpperCase()}
                  </div>
                  <div style={{ maxWidth:'70%', display:'flex', flexDirection:'column', alignItems:isMe?'flex-end':'flex-start', gap:4 }}>
                    <div style={{ padding:'10px 14px', borderRadius:isMe?'16px 16px 4px 16px':'16px 16px 16px 4px', fontSize:13, lineHeight:1.5, background:isMe?'rgba(108,99,255,0.2)':'rgba(255,255,255,0.06)', color:'var(--text-primary)' }}>
                      {m.message}
                    </div>
                    <span style={{ fontSize:10, color:'var(--text-faint)', paddingInline:4 }}>{formatDateTime(m.createdAt?.toDate?.() || m.createdAt)}</span>
                  </div>
                </div>
              )
            })}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} style={{ display:'flex', gap:10, padding:'12px 16px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            <input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Type your message…"
              onFocus={()=>setMsgFocused(true)} onBlur={()=>setMsgFocused(false)}
              style={{ flex:1, padding:'10px 14px', borderRadius:12, border:`1px solid ${msgFocused?'rgba(108,99,255,0.5)':'rgba(255,255,255,0.1)'}`, background:'rgba(255,255,255,0.04)', color:'var(--text-primary)', fontSize:13, outline:'none', fontFamily:'inherit', transition:'border-color 0.15s' }} />
            <button type="submit" disabled={sending||!msg.trim()}
              style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'10px 18px', borderRadius:12, border:'none', background:msg.trim()?'linear-gradient(135deg,#6C63FF,#8B5CF6)':'rgba(255,255,255,0.06)', color:msg.trim()?'#fff':'var(--text-faint)', fontSize:13, fontWeight:600, cursor:msg.trim()?'pointer':'not-allowed', fontFamily:'inherit', transition:'all 0.15s' }}>
              <Send size={14} /> Send
            </button>
          </form>
        </SCard>
      </div>
    </>
  )
}
