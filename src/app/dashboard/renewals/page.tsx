'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  RefreshCw, AlertTriangle, CheckCircle2, Clock,
  Calendar, ArrowRight, MessageCircle, CreditCard,
  Phone, Loader2, ShoppingCart, AlertCircle,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientRenewals } from '@/lib/firestore'
import { formatCurrency } from '@/lib/utils'
import { fetchPaymentConfig, fetchTaxConfig } from '@/lib/coupon'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import toast from 'react-hot-toast'

type Renewal = {
  orderId: string; packageName: string
  elementId: string; elementName: string
  amount: number; dueDate: string; status: string
}

const STATUS_META: Record<string, [string, string, string]> = {
  pending:  ['#F59E0B', 'rgba(245,158,11,0.12)',  'Due'],
  notified: ['#3B82F6', 'rgba(59,130,246,0.12)',  'Notified'],
  paid:     ['#10B981', 'rgba(16,185,129,0.12)',   'Paid'],
  overdue:  ['#EF4444', 'rgba(239,68,68,0.12)',    'Overdue'],
}

function Sk({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
}

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
}

function urgencyColor(days: number, status: string): string {
  if (status === 'paid') return '#10B981'
  if (status === 'overdue' || days < 0) return '#EF4444'
  if (days <= 7) return '#EF4444'
  if (days <= 30) return '#F59E0B'
  return '#10B981'
}

function formatDueDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ── Renewal Payment Modal ─────────────────────────────────────────────────────
function PaymentModal({
  renewal, paymentEnabled, company, onClose,
}: {
  renewal: Renewal
  paymentEnabled: boolean
  company: { whatsapp: string; phone: string; email: string; companyName: string }
  onClose: () => void
}) {
  const [paying, setPaying] = useState(false)
  const taxRate = 0 // renewals usually don't have additional GST but can be configured

  const msgText = encodeURIComponent(
    `Hi ${company.companyName}! 👋\n\nI'd like to renew my service:\n🔄 *${renewal.elementName}*\n📦 Package: ${renewal.packageName}\n💰 Amount: ${formatCurrency(renewal.amount)}\n📅 Due: ${formatDueDate(renewal.dueDate)}\n\nPlease share payment details (UPI/Bank). Thank you!`
  )
  const waNumber = company.whatsapp.replace(/[^0-9]/g, '')

  async function handleOnlinePayment() {
    setPaying(true)
    try {
      const { getFunctions, httpsCallable } = await import('firebase/functions')
      const functions = getFunctions()

      if (paymentEnabled) {
        // Try Razorpay
        const createOrder = httpsCallable(functions, 'createRazorpayOrder')
        const res: any = await createOrder({
          packageId: renewal.orderId,
          billingType: 'renewal',
          selectedElements: [renewal.elementId],
          amount: renewal.amount,
          renewalElementId: renewal.elementId,
          renewalOrderId: renewal.orderId,
        })

        await new Promise<void>((resolve, reject) => {
          if ((window as any).Razorpay) { resolve(); return }
          const s = document.createElement('script')
          s.src = 'https://checkout.razorpay.com/v1/checkout.js'
          s.onload = () => resolve(); s.onerror = reject
          document.body.appendChild(s)
        })

        const rzp = new (window as any).Razorpay({
          key:         res.data.key,
          amount:      res.data.amount,
          currency:    res.data.currency,
          name:        company.companyName,
          description: `Renewal: ${renewal.elementName}`,
          order_id:    res.data.razorpayOrderId,
          theme:       { color: '#6C63FF' },
          handler: async (response: any) => {
            // Mark renewal as paid via Cloud Function or direct update
            try {
              const { doc, updateDoc, getDoc } = await import('firebase/firestore')
              const { db } = await import('@/lib/firebase')
              const orderSnap = await getDoc(doc(db, 'orders', renewal.orderId))
              if (orderSnap.exists()) {
                const updatedRenewals = (orderSnap.data().renewals || []).map((r: any) =>
                  r.elementId === renewal.elementId && r.dueDate === renewal.dueDate
                    ? { ...r, status: 'paid', paidAt: new Date().toISOString(), paymentId: response.razorpay_payment_id }
                    : r
                )
                await updateDoc(doc(db, 'orders', renewal.orderId), { renewals: updatedRenewals })
              }
              toast.success('Renewal payment successful! 🎉')
              onClose()
            } catch { toast.error('Payment done but failed to update status. Please contact support.') }
          },
          modal: { ondismiss: () => setPaying(false) },
        })
        rzp.open()
        return
      }
    } catch (e: any) {
      toast.error(e?.message || 'Payment failed. Please try via WhatsApp.')
    } finally { setPaying(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, width: '100%', maxWidth: 440, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: 0 }}>Pay Renewal</p>
            <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: '3px 0 0' }}>{renewal.elementName}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', fontSize: 20, padding: '4px 8px' }}>×</button>
        </div>

        {/* Summary */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '16px', marginBottom: 20 }}>
            {[
              { label: 'Service',  value: renewal.elementName },
              { label: 'Package',  value: renewal.packageName },
              { label: 'Due Date', value: formatDueDate(renewal.dueDate) },
              { label: 'Amount',   value: formatCurrency(renewal.amount), bold: true, color: '#6C63FF' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>{r.label}</span>
                <span style={{ fontSize: 13, fontWeight: r.bold ? 700 : 500, color: r.color || 'var(--text-primary)', fontFamily: r.bold ? 'var(--font-heading,sans-serif)' : 'inherit' }}>{r.value}</span>
              </div>
            ))}
          </div>

          {/* Payment options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Online payment (if enabled) */}
            {paymentEnabled && (
              <button onClick={handleOnlinePayment} disabled={paying} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '12px 20px', borderRadius: 14, border: 'none', cursor: paying ? 'not-allowed' : 'pointer',
                background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)', color: '#fff',
                fontSize: 14, fontWeight: 700, fontFamily: 'inherit', opacity: paying ? 0.7 : 1,
              }}>
                {paying ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <CreditCard size={16} />}
                {paying ? 'Processing…' : `Pay ${formatCurrency(renewal.amount)} Online`}
              </button>
            )}

            {/* WhatsApp — always shown */}
            <a href={`https://wa.me/${waNumber}?text=${msgText}`} target="_blank" rel="noopener noreferrer" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '12px 20px', borderRadius: 14, background: 'rgba(37,211,102,0.12)',
              border: '1px solid rgba(37,211,102,0.25)', color: '#25D366',
              fontSize: 14, fontWeight: 600, textDecoration: 'none',
            }}>
              <MessageCircle size={16} />
              {paymentEnabled ? 'Or Contact via WhatsApp' : 'Pay via WhatsApp (UPI/Cash)'}
            </a>

            {/* Phone */}
            {company.phone && (
              <a href={`tel:${company.phone.replace(/\s/g, '')}`} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '10px 20px', borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)',
                fontSize: 13, textDecoration: 'none',
              }}>
                <Phone size={14} /> {company.phone}
              </a>
            )}
          </div>

          {!paymentEnabled && (
            <div style={{ marginTop: 16, padding: '10px 14px', borderRadius: 12, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', gap: 8, fontSize: 12, color: '#F59E0B' }}>
              <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
              Online payment is not enabled. Contact us via WhatsApp to pay via UPI, bank transfer, or cash.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Renewals Page ────────────────────────────────────────────────────────
export default function RenewalsPage() {
  const { user }   = useAuth()
  const config     = useSiteConfig()
  const [renewals, setRenewals]   = useState<Renewal[]>([])
  const [loading,  setLoading]    = useState(true)
  const [payEnabled, setPayEnabled] = useState(false)
  const [company,  setCompany]    = useState({ whatsapp: '', phone: '', email: '', companyName: 'LockyDev' })
  const [paying,   setPaying]     = useState<Renewal | null>(null)

  useEffect(() => {
    if (!user) return
    Promise.all([
      getClientRenewals(user.uid),
      fetchPaymentConfig(),
    ]).then(([r, pc]) => {
      setRenewals(r)
      setPayEnabled(pc.enabled)
      setLoading(false)
    })
  }, [user])

  useEffect(() => {
    if (config.whatsapp || config.companyName) {
      setCompany({
        whatsapp:    config.whatsapp || '',
        phone:       config.phone    || '',
        email:       config.email    || '',
        companyName: config.companyName || 'LockyDev',
      })
    }
  }, [config])

  const upcoming  = renewals.filter(r => r.status !== 'paid' && daysUntil(r.dueDate) >= 0)
  const overdue   = renewals.filter(r => r.status === 'overdue' || (r.status !== 'paid' && daysUntil(r.dueDate) < 0))
  const paid      = renewals.filter(r => r.status === 'paid')
  const totalDue  = upcoming.reduce((a, r) => a + r.amount, 0)

  return (
    <>
      {paying && (
        <PaymentModal
          renewal={paying}
          paymentEnabled={payEnabled}
          company={company}
          onClose={() => setPaying(null)}
        />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
        {/* Header */}
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>Renewals</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {loading ? 'Loading…' : `${upcoming.length} upcoming · ${overdue.length} overdue · ${paid.length} paid`}
          </p>
        </div>

        {/* Summary cards */}
        {!loading && renewals.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
            {[
              { label: 'Upcoming',   value: String(upcoming.length),        Icon: Clock,          color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
              { label: 'Overdue',    value: String(overdue.length),         Icon: AlertTriangle,  color: '#EF4444', bg: 'rgba(239,68,68,0.12)'   },
              { label: 'Total Due',  value: formatCurrency(totalDue),       Icon: RefreshCw,      color: '#6C63FF', bg: 'rgba(108,99,255,0.12)'  },
              { label: 'Paid',       value: String(paid.length),            Icon: CheckCircle2,   color: '#10B981', bg: 'rgba(16,185,129,0.12)'  },
            ].map(({ label, value, Icon, color, bg }) => (
              <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} style={{ color }} />
                </div>
                <div>
                  <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: 0 }}>{label}</p>
                  <p style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)', margin: '2px 0 0' }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Overdue alert */}
        {!loading && overdue.length > 0 && (
          <div style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <AlertTriangle size={18} style={{ color: '#EF4444', marginTop: 1, flexShrink: 0 }} />
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#EF4444', margin: 0 }}>
                {overdue.length} overdue renewal{overdue.length > 1 ? 's' : ''}
              </p>
              <p style={{ fontSize: 12, color: 'rgba(239,68,68,0.8)', margin: '2px 0 0', lineHeight: 1.5 }}>
                Please renew to avoid service interruption.
              </p>
            </div>
          </div>
        )}

        {/* Payment method info */}
        {!loading && renewals.filter(r => r.status !== 'paid').length > 0 && (
          <div style={{ padding: '12px 16px', borderRadius: 14, background: payEnabled ? 'rgba(108,99,255,0.06)' : 'rgba(245,158,11,0.06)', border: `1px solid ${payEnabled ? 'rgba(108,99,255,0.2)' : 'rgba(245,158,11,0.2)'}`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <CreditCard size={16} style={{ color: payEnabled ? '#6C63FF' : '#F59E0B', flexShrink: 0 }} />
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
              {payEnabled
                ? 'Online payment available — click "Pay Now" to renew any service instantly.'
                : 'Contact us via WhatsApp or phone to pay via UPI, bank transfer, or cash.'}
            </p>
          </div>
        )}

        {/* Renewals list */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', margin: 0 }}>All Renewals</h2>
          </div>

          {loading ? (
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[0, 1, 2, 3].map(i => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Sk w={40} h={40} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><Sk w="55%" /><Sk w="35%" h={11} /></div>
                  <Sk w={80} /><Sk w={80} /><Sk w={90} />
                </div>
              ))}
            </div>
          ) : renewals.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <RefreshCw size={28} style={{ color: '#6C63FF' }} />
              </div>
              <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>No renewals yet</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 280, lineHeight: 1.5 }}>
                Domain, hosting and maintenance renewal schedules appear here once you have active service orders.
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Service', 'Package', 'Due Date', 'Days', 'Amount', 'Status', 'Action'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {renewals.map((r) => {
                    const [sc, sb, sl] = STATUS_META[r.status] || STATUS_META.pending
                    const days = daysUntil(r.dueDate)
                    const uc   = urgencyColor(days, r.status)
                    const isPaid = r.status === 'paid'

                    return (
                      <tr key={`${r.orderId}-${r.elementId}`}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.12s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: sb, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <RefreshCw size={15} style={{ color: sc }} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.elementName}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.packageName}</p>
                          <Link href={`/dashboard/orders/${r.orderId}`} style={{ fontSize: 11, color: '#6C63FF', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                            View Order <ArrowRight size={10} />
                          </Link>
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar size={12} style={{ color: 'var(--text-faint)' }} />
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDueDate(r.dueDate)}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {!isPaid ? (
                            <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: uc }}>
                              {days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d`}
                            </span>
                          ) : <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>—</span>}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)' }}>{formatCurrency(r.amount)}</span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: sb, color: sc }}>{sl}</span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {isPaid ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#10B981' }}>
                              <CheckCircle2 size={13} /> Done
                            </span>
                          ) : (
                            <button onClick={() => setPaying(r)} style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              padding: '7px 14px', borderRadius: 10, border: 'none',
                              cursor: 'pointer', fontFamily: 'inherit',
                              background: days <= 7 ? 'rgba(239,68,68,0.12)' : 'rgba(108,99,255,0.12)',
                              color: days <= 7 ? '#EF4444' : '#6C63FF',
                              fontSize: 12, fontWeight: 600, transition: 'all 0.15s',
                            }}
                              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                              onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                              {payEnabled ? <><CreditCard size={12} /> Pay Now</> : <><MessageCircle size={12} /> Renew</>}
                            </button>
                          )}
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
