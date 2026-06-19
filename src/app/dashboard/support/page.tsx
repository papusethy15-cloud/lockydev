'use client'
import { useEffect, useState } from 'react'
import { MessageSquare, Send, Plus, ChevronDown, ChevronUp, Package, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientOrders, getClientSupportMessages, submitSupportMessage } from '@/lib/firestore'
import { formatDate } from '@/lib/utils'
import type { Order, Contact } from '@/types'
import toast from 'react-hot-toast'

const STATUS_META: Record<string, [string, string, string]> = {
  unread:    ['#F59E0B', 'rgba(245,158,11,0.12)',    'Awaiting Reply'],
  read:      ['#8B8FA8', 'rgba(255,255,255,0.06)',    'Seen'],
  replied:   ['#10B981', 'rgba(16,185,129,0.12)',     'Replied'],
  converted: ['#6C63FF', 'rgba(108,99,255,0.12)',     'Resolved'],
}

function Sk({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
}

function Input({ value, onChange, placeholder = '', type = 'text', multiline = false, rows = 3, required = false }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string
  multiline?: boolean; rows?: number; required?: boolean
}) {
  const [focus, setFocus] = useState(false)
  const style: React.CSSProperties = {
    padding: '10px 14px', borderRadius: 12, width: '100%', fontFamily: 'inherit',
    border: `1px solid ${focus ? 'rgba(108,99,255,0.5)' : 'rgba(255,255,255,0.1)'}`,
    background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)',
    fontSize: 13, outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box',
    resize: multiline ? 'vertical' : 'none',
  }
  if (multiline) return (
    <textarea value={value} placeholder={placeholder} required={required} rows={rows}
      onChange={e => onChange(e.target.value)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      style={style} />
  )
  return (
    <input value={value} type={type} placeholder={placeholder} required={required}
      onChange={e => onChange(e.target.value)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      style={style} />
  )
}

export default function SupportPage() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState<Contact[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [form, setForm] = useState({ subject: '', message: '', orderId: '' })

  useEffect(() => {
    if (!user) return
    Promise.all([getClientSupportMessages(user.uid), getClientOrders(user.uid)])
      .then(([t, o]) => { setTickets(t); setOrders(o); setLoading(false) })
  }, [user])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !form.subject.trim() || !form.message.trim()) return
    setSubmitting(true)
    try {
      await submitSupportMessage({
        userId: user.uid, userName: user.name, userEmail: user.email,
        subject: form.subject, message: form.message, orderId: form.orderId,
      })
      toast.success('Message sent! We\'ll get back to you soon.')
      setForm({ subject: '', message: '', orderId: '' })
      setShowForm(false)
      // Refresh tickets
      const updated = await getClientSupportMessages(user.uid)
      setTickets(updated)
    } catch { toast.error('Failed to send message') }
    finally { setSubmitting(false) }
  }

  const openCount = tickets.filter(t => t.status === 'unread' || t.status === 'read').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>Support</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {loading ? 'Loading…' : `${openCount} open · ${tickets.length} total tickets`}
          </p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, border: 'none', background: showForm ? 'rgba(108,99,255,0.15)' : 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: showForm ? '#6C63FF' : '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
          <Plus size={15} /> New Ticket
        </button>
      </div>

      {/* Contact info strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12 }}>
        {[
          { icon: MessageSquare, label: 'WhatsApp', value: 'Quick support', color: '#25D366', bg: 'rgba(37,211,102,0.1)' },
          { icon: AlertCircle,   label: 'Response Time', value: 'Within 24 hours', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
          { icon: CheckCircle2,  label: 'Open Tickets', value: String(openCount), color: '#6C63FF', bg: 'rgba(108,99,255,0.1)' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={17} style={{ color }} />
            </div>
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: 0 }}>{label}</p>
              <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '2px 0 0' }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* New ticket form */}
      {showForm && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={14} style={{ color: '#6C63FF' }} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', margin: 0 }}>New Support Ticket</h2>
          </div>
          <form onSubmit={submit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>Subject</p>
              <Input value={form.subject} onChange={v => set('subject', v)} placeholder="Briefly describe your issue" required />
            </div>
            {orders.length > 0 && (
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>Related Order (optional)</p>
                <select value={form.orderId} onChange={e => set('orderId', e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: '100%', fontFamily: 'inherit' }}>
                  <option value="">Select an order (optional)</option>
                  {orders.map(o => <option key={o.id} value={o.id}>{o.invoiceNumber} — {o.packageName}</option>)}
                </select>
              </div>
            )}
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>Message</p>
              <Input value={form.message} onChange={v => set('message', v)} placeholder="Describe your issue in detail..." multiline rows={5} required />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={submitting}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, fontFamily: 'inherit' }}>
                <Send size={14} /> {submitting ? 'Sending…' : 'Send Message'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets list */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', margin: 0 }}>Your Tickets</h2>
        </div>

        {loading ? (
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[0,1,2].map(i => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><Sk w="40%" h={16} /><Sk w={80} h={24} /></div>
                <Sk w="60%" h={12} />
              </div>
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <MessageSquare size={28} style={{ color: '#6C63FF' }} />
            </div>
            <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>No tickets yet</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 20px', maxWidth: 280, lineHeight: 1.5 }}>
              Have a question or issue? Open a new ticket and we'll get back to you within 24 hours.
            </p>
            <button onClick={() => setShowForm(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              <Plus size={14} /> Open a Ticket
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {tickets.map((ticket, i) => {
              const [sc, sb, sl] = STATUS_META[ticket.status || 'unread'] || STATUS_META.unread
              const isExpanded = expandedId === ticket.id
              return (
                <div key={ticket.id} style={{ borderBottom: i < tickets.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <button onClick={() => setExpandedId(isExpanded ? null : (ticket.id || null))}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: sb, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <MessageSquare size={16} style={{ color: sc }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ticket.subject || 'Support Request'}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: '3px 0 0' }}>
                        {formatDate(ticket.createdAt)} {ticket.orderId ? '· Order attached' : ''}
                      </p>
                    </div>
                    <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: sb, color: sc, flexShrink: 0 }}>{sl}</span>
                    {isExpanded ? <ChevronUp size={14} style={{ color: 'var(--text-faint)', flexShrink: 0 }} /> : <ChevronDown size={14} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />}
                  </button>
                  {isExpanded && (
                    <div style={{ margin: '0 20px 16px', padding: '14px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Your Message</p>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>{ticket.message}</p>
                      {ticket.adminReply && (
                        <>
                          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '12px 0' }} />
                          <p style={{ fontSize: 11, fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Team Reply</p>
                          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>{ticket.adminReply}</p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
