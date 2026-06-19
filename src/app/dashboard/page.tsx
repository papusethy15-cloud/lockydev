'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package, RefreshCw, FileText, MessageSquare,
  ArrowRight, TrendingUp, Zap, Bell, ChevronRight,
  BarChart3, CheckCircle2, AlertCircle, Sparkles, ExternalLink, CalendarClock,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientOrders, getClientSubscriptions, getClientSupportMessages, getClientRenewals } from '@/lib/firestore'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Order, Subscription } from '@/types'

const STATUS_DOT: Record<string, string> = {
  pending: '#F59E0B', confirmed: '#3B82F6',
  in_progress: '#6C63FF', delivered: '#10B981', cancelled: '#EF4444',
}
const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending', confirmed: 'Confirmed',
  in_progress: 'In Progress', delivered: 'Delivered', cancelled: 'Cancelled',
}
const STATUS_BG: Record<string, string> = {
  pending: 'rgba(245,158,11,0.12)', confirmed: 'rgba(59,130,246,0.12)',
  in_progress: 'rgba(108,99,255,0.12)', delivered: 'rgba(16,185,129,0.12)',
  cancelled: 'rgba(239,68,68,0.12)',
}

/* ── responsive grid hook ──────────────────────────────────────────────── */
function useBreakpoint() {
  const [bp, setBp] = useState({ sm: false, md: false, lg: false })
  useEffect(() => {
    const update = () => setBp({
      sm: window.innerWidth >= 640,
      md: window.innerWidth >= 768,
      lg: window.innerWidth >= 1024,
    })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return bp
}

/* ── Skeleton ──────────────────────────────────────────────────────────── */
function Sk({ w = '100%', h = 16 }: { w?: string | number; h?: number }) {
  return (
    <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)', animation: 'skshimmer 1.4s ease infinite', backgroundSize: '200% 100%' }} />
  )
}

/* ── Stat card ─────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, iconColor, iconBg, loading, href, trend }: {
  icon: React.ElementType; label: string; value: string; sub?: string
  iconColor: string; iconBg: string; loading: boolean; href?: string; trend?: string
}) {
  const card = (
    <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: 20, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', overflow: 'hidden', height: '100%', cursor: href ? 'pointer' : 'default' }}>
      <div style={{ position: 'absolute', top: -24, right: -24, width: 80, height: 80, borderRadius: '50%', background: iconColor, opacity: 0.12, filter: 'blur(20px)', pointerEvents: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {trend && !loading && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>
            <TrendingUp size={10} />{trend}
          </span>
        )}
      </div>
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Sk w={80} h={32} />
          <Sk w={120} h={14} />
          <Sk w={100} h={12} />
        </div>
      ) : (
        <div>
          <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 28, lineHeight: 1, margin: 0, color: 'var(--text-primary)' }}>{value}</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '6px 0 0' }}>{label}</p>
          {sub && <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: '4px 0 0', lineHeight: 1.4 }}>{sub}</p>}
        </div>
      )}
    </div>
  )
  if (href) return <Link href={href} style={{ display: 'block', height: '100%', textDecoration: 'none' }}>{card}</Link>
  return card
}

/* ── Order row ─────────────────────────────────────────────────────────── */
function OrderRow({ order }: { order: Order }) {
  const dot   = STATUS_DOT[order.status]   || '#4A4D6A'
  const label = STATUS_LABEL[order.status] || order.status
  const bg    = STATUS_BG[order.status]    || 'rgba(255,255,255,0.08)'
  return (
    <Link href={`/dashboard/orders/${order.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 14, textDecoration: 'none', transition: 'background 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(108,99,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Package size={16} style={{ color: '#6C63FF' }} />
        </div>
        <div style={{ position: 'absolute', bottom: -1, right: -1, width: 12, height: 12, borderRadius: '50%', background: dot, border: '2px solid var(--bg-card)' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
          {order.packageName || 'Order'}
        </p>
        <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: '2px 0 0', fontFamily: 'var(--font-mono,monospace)' }}>
          {order.invoiceNumber} · {formatDate(order.createdAt?.toDate?.() ?? order.createdAt)}
        </p>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', margin: 0, color: 'var(--text-primary)' }}>{formatCurrency(order.totalAmount)}</p>
        <span style={{ display: 'inline-block', marginTop: 4, fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: bg, color: dot }}>{label}</span>
      </div>
      <ChevronRight size={14} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
    </Link>
  )
}

/* ── Sub row ───────────────────────────────────────────────────────────── */
function SubRow({ sub }: { sub: Subscription }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 14 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <RefreshCw size={16} style={{ color: '#10B981' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{sub.packageName}</p>
        <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: '2px 0 0', textTransform: 'capitalize' }}>
          {sub.plan} plan · renews {formatDate(sub.nextBillingDate?.toDate?.() ?? sub.nextBillingDate)}
        </p>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', margin: 0 }}>{formatCurrency(sub.amount)}</p>
        <span style={{ display: 'inline-block', marginTop: 4, fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>Active</span>
      </div>
    </div>
  )
}

/* ── Quick action ──────────────────────────────────────────────────────── */
function QuickAction({ icon: Icon, label, desc, href, iconColor, iconBg }: {
  icon: React.ElementType; label: string; desc: string; href: string; iconColor: string; iconBg: string
}) {
  return (
    <Link href={href} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', textDecoration: 'none', transition: 'transform 0.15s, border-color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = 'rgba(108,99,255,0.2)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)' }}
    >
      <div style={{ width: 36, height: 36, borderRadius: 10, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={16} style={{ color: iconColor }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{label}</p>
        <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: '2px 0 0' }}>{desc}</p>
      </div>
      <ExternalLink size={13} style={{ color: 'var(--text-faint)', flexShrink: 0, marginTop: 2 }} />
    </Link>
  )
}

/* ── Progress bar ──────────────────────────────────────────────────────── */
function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, borderRadius: 99, background: color, transition: 'width 0.6s ease' }} />
    </div>
  )
}

/* ── Card wrapper ──────────────────────────────────────────────────────── */
function Card({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden', ...style }}>
      {children}
    </div>
  )
}

/* ── Card header ───────────────────────────────────────────────────────── */
function CardHeader({ title, href, count }: { title: string; href: string; count?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 15, margin: 0, color: 'var(--text-primary)' }}>{title}</h2>
        {count !== undefined && (
          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>{count}</span>
        )}
      </div>
      <Link href={href} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textDecoration: 'none' }}
        onMouseEnter={e => e.currentTarget.style.color = '#6C63FF'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        View all <ArrowRight size={12} />
      </Link>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════ */
/*  MAIN PAGE                                                               */
/* ═══════════════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { user } = useAuth()
  const bp = useBreakpoint()
  const [orders, setOrders]       = useState<Order[]>([])
  const [subs, setSubs]           = useState<Subscription[]>([])
  const [loading, setLoading]     = useState(true)
  const [openTickets, setOpenTickets]         = useState(0)
  const [overdueRenewals, setOverdueRenewals] = useState(0)

  useEffect(() => {
    if (!user) return
    Promise.all([
      getClientOrders(user.uid),
      getClientSubscriptions(user.uid),
      getClientSupportMessages(user.uid),
      getClientRenewals(user.uid),
    ]).then(([o, s, t, r]) => {
      setOrders(o); setSubs(s)
      setOpenTickets(t.filter((x:any) => x.status === 'unread' || x.status === 'read').length)
      setOverdueRenewals(r.filter((x:any) => x.status === 'overdue' || (x.status !== 'paid' && new Date(x.dueDate) < new Date())).length)
      setLoading(false)
    })
  }, [user])

  const activeSubs     = subs.filter(s => s.status === 'active').length
  const activeOrders   = orders.filter(o => o.status === 'in_progress').length
  const pendingOrders  = orders.filter(o => ['pending','confirmed'].includes(o.status)).length
  const totalSpent     = orders.filter(o => o.paymentStatus === 'paid').reduce((a, o) => a + o.totalAmount, 0)
  const deliveredCount = orders.filter(o => o.status === 'delivered').length
  const cancelledCount = orders.filter(o => o.status === 'cancelled').length
  const firstName      = user?.name?.split(' ')[0] ?? 'there'
  const hour           = new Date().getHours()
  const greeting       = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <style>{`
        @keyframes skshimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>

        {/* ── HEADER ───────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, paddingTop: 4 }}>
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-faint)', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 6 }}>
              {greeting} 👋
            </p>
            <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: bp.sm ? 36 : 28, lineHeight: 1.15, margin: '0 0 6px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Welcome back,{' '}
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                {loading ? '…' : firstName}
              </span>
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
              {loading ? 'Loading your project overview…'
                : orders.length === 0 ? "Your workspace is ready. Let's build something great."
                : activeOrders > 0 ? `You have ${activeOrders} active project${activeOrders > 1 ? 's' : ''} in progress.`
                : 'All your projects are up to date.'}
            </p>
          </div>
          {!loading && pendingOrders > 0 && (
            <Link href="/dashboard/orders" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, textDecoration: 'none', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.22)', color: '#F59E0B' }}>
              <Bell size={14} />
              {pendingOrders} order{pendingOrders > 1 ? 's' : ''} awaiting confirmation
            </Link>
          )}
        </div>

        {/* ── STAT CARDS ───────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: bp.lg ? 'repeat(3,1fr)' : bp.sm ? 'repeat(2,1fr)' : 'repeat(2,1fr)', gap: 16 }}>
          <StatCard icon={Zap}          label="Active Orders"    value={loading ? '—' : String(activeOrders)}  sub={pendingOrders > 0 ? `+${pendingOrders} pending` : 'All up to date'} iconColor="#6C63FF" iconBg="rgba(108,99,255,0.15)" loading={loading} href="/dashboard/orders" />
          <StatCard icon={RefreshCw}    label="Subscriptions"    value={loading ? '—' : String(activeSubs)}    sub={activeSubs > 0 ? 'Active plans' : 'No active plans'}               iconColor="#10B981" iconBg="rgba(16,185,129,0.15)"  loading={loading} href="/dashboard/subscriptions" />
          <StatCard icon={BarChart3}    label="Total Spent"      value={loading ? '—' : formatCurrency(totalSpent)} sub={`${orders.filter(o=>o.paymentStatus==='paid').length} paid orders`} iconColor="#3B82F6" iconBg="rgba(59,130,246,0.15)" loading={loading} trend={orders.length > 0 ? 'Lifetime' : undefined} />
          <StatCard icon={CheckCircle2} label="Delivered"        value={loading ? '—' : String(deliveredCount)} sub={orders.length > 0 ? `of ${orders.length} total` : 'No orders yet'} iconColor="#FF6584" iconBg="rgba(255,101,132,0.15)" loading={loading} href="/dashboard/orders" />
          <StatCard icon={MessageSquare} label="Open Tickets"   value={loading ? '—' : String(openTickets)}   sub={openTickets > 0 ? 'Awaiting reply' : 'All resolved'}               iconColor="#F59E0B" iconBg="rgba(245,158,11,0.15)"  loading={loading} href="/dashboard/support" />
          <StatCard icon={CalendarClock} label="Due Renewals"   value={loading ? '—' : String(overdueRenewals)} sub={overdueRenewals > 0 ? 'Need attention' : 'All up to date'}      iconColor="#EF4444" iconBg="rgba(239,68,68,0.15)"   loading={loading} href="/dashboard/renewals" />
        </div>

        {/* ── 2-COL LAYOUT ─────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: bp.lg ? '1fr 300px' : '1fr', gap: 20 }}>

          {/* Recent orders */}
          <Card>
            <CardHeader title="Recent Orders" href="/dashboard/orders" count={orders.length} />
            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 20px 8px' }} />
            {loading ? (
              <div style={{ padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[0,1,2,3].map(i => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Sk w={40} h={40} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <Sk w="70%" h={14} />
                      <Sk w="50%" h={11} />
                    </div>
                    <Sk w={80} h={14} />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Package size={26} style={{ color: '#6C63FF' }} />
                </div>
                <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 16, margin: '0 0 6px', color: 'var(--text-primary)' }}>No orders yet</p>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 20px', maxWidth: 260, lineHeight: 1.5 }}>
                  Browse our development packages and kick off your first project.
                </p>
                <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 20px', borderRadius: 10, background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                  <Sparkles size={14} /> Browse Packages
                </Link>
              </div>
            ) : (
              <div style={{ padding: '0 4px 12px' }}>
                {orders.slice(0, 5).map(order => <OrderRow key={order.id} order={order} />)}
              </div>
            )}
          </Card>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Order breakdown */}
            <Card style={{ padding: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 15, margin: '0 0 16px', color: 'var(--text-primary)' }}>Order Breakdown</h2>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[0,1,2].map(i => <div key={i} style={{ display:'flex', flexDirection:'column', gap:8 }}><Sk w="80%" h={13} /><Sk w="100%" h={6} /></div>)}
                </div>
              ) : orders.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', textAlign: 'center' }}>
                  <AlertCircle size={22} style={{ color: 'var(--text-faint)', marginBottom: 8 }} />
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>No data yet</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { label: 'In Progress', count: activeOrders,   color: '#6C63FF' },
                    { label: 'Delivered',   count: deliveredCount, color: '#10B981' },
                    { label: 'Pending',     count: pendingOrders,  color: '#F59E0B' },
                    { label: 'Cancelled',   count: cancelledCount, color: '#EF4444' },
                  ].map(({ label, count, color }) => (
                    <div key={label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)' }}>{count}</span>
                      </div>
                      <ProgressBar value={count} max={orders.length} color={color} />
                    </div>
                  ))}
                  <div style={{ paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>Total orders</span>
                    <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)' }}>{orders.length}</span>
                  </div>
                </div>
              )}
            </Card>

            {/* Quick actions */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 10px 2px' }}>Quick Actions</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <QuickAction icon={Package}      label="Browse Packages" desc="Explore our development plans"   href="/packages"            iconColor="#6C63FF" iconBg="rgba(108,99,255,0.15)" />
                <QuickAction icon={FileText}     label="View Invoices"   desc="Download payment receipts"      href="/dashboard/invoices"  iconColor="#3B82F6" iconBg="rgba(59,130,246,0.15)" />
                <QuickAction icon={MessageSquare} label="Project Chat"   desc="Message the LockyDev team"      href="/dashboard/orders"    iconColor="#F59E0B" iconBg="rgba(245,158,11,0.15)" />
              </div>
            </div>
          </div>
        </div>

        {/* ── ACTIVE SUBSCRIPTIONS ─────────────────────────────────────── */}
        {!loading && activeSubs > 0 && (
          <Card>
            <CardHeader title="Active Subscriptions" href="/dashboard/subscriptions" count={activeSubs} />
            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 20px 8px' }} />
            <div style={{ padding: '0 4px 12px' }}>
              {subs.filter(s => s.status === 'active').slice(0, 3).map(sub => <SubRow key={sub.id} sub={sub} />)}
            </div>
          </Card>
        )}

        {/* ── CTA BANNER (no orders) ────────────────────────────────────── */}
        {!loading && orders.length === 0 && (
          <div style={{ position: 'relative', background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 24, padding: bp.sm ? '40px 40px' : '28px 24px', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 20% 60%, rgba(108,99,255,0.15) 0%, transparent 55%), radial-gradient(ellipse at 85% 20%, rgba(255,101,132,0.12) 0%, transparent 50%)' }} />
            <div style={{ position: 'relative', display: 'flex', flexDirection: bp.sm ? 'row' : 'column', alignItems: bp.sm ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 24 }}>
              <div style={{ maxWidth: 480 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#6C63FF', textTransform: 'uppercase', letterSpacing: '0.12em', margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ display: 'inline-block', width: 24, height: 2, background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: 99 }} />
                  Get Started
                </p>
                <h3 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: bp.sm ? 28 : 22, lineHeight: 1.2, margin: '0 0 10px', color: 'var(--text-primary)' }}>
                  Ready to build something{' '}
                  <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    extraordinary?
                  </span>
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                  Choose from curated development packages — websites, web apps, mobile apps, and more. All delivered with milestone tracking and direct team communication.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexShrink: 0, flexWrap: 'wrap' }}>
                <Link href="/packages" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 24px', borderRadius: 12, background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: '#fff', fontSize: 14, fontWeight: 600, textDecoration: 'none', boxShadow: '0 4px 20px rgba(108,99,255,0.35)' }}>
                  <Sparkles size={15} /> Browse Packages
                </Link>
                <Link href="/contact" style={{ display: 'inline-flex', alignItems: 'center', padding: '11px 24px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text-muted)', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  )
}
