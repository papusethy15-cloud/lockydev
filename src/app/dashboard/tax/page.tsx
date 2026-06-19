'use client'
import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { fetchTaxConfig, type TaxConfig } from '@/lib/coupon'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Receipt, TrendingUp, FileText, Download, IndianRupee } from 'lucide-react'
import type { Order } from '@/types'
import toast from 'react-hot-toast'

function Sk({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
}

export default function TaxReportPage() {
  const { user }    = useAuth()
  const [orders,    setOrders]    = useState<Order[]>([])
  const [taxConfig, setTaxConfig] = useState<TaxConfig>({ enabled: false, taxType: 'none', taxRate: 0, label: 'No Tax' })
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const [tc] = await Promise.all([fetchTaxConfig()])
      setTaxConfig(tc)
      const snap = await getDocs(
        query(collection(db, 'orders'), where('userId', '==', user.uid), where('paymentStatus', '==', 'paid'))
      )
      const data = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as Order))
        .filter(o => (o.tax || 0) > 0)
        .sort((a, b) => ((b.createdAt as any)?.seconds || 0) - ((a.createdAt as any)?.seconds || 0))
      setOrders(data)
      setLoading(false)
    }
    load()
  }, [user])

  const totalPaid    = orders.reduce((s, o) => s + (o.totalAmount || 0), 0)
  const totalTax     = orders.reduce((s, o) => s + (o.tax || 0), 0)
  const totalSubtotal = orders.reduce((s, o) => s + (o.subtotal || 0), 0)
  const taxLabel     = taxConfig.taxType === 'gst' ? 'GST' : taxConfig.taxType === 'vat' ? 'VAT' : 'Tax'

  const exportCSV = () => {
    const headers = ['Invoice #', 'Date', 'Package', 'Subtotal', `${taxLabel} Amount`, 'Total', 'Payment Method']
    const rows = orders.map(o => [
      o.invoiceNumber,
      (o.createdAt as any)?.seconds ? new Date((o.createdAt as any).seconds * 1000).toLocaleDateString('en-IN') : '',
      o.packageName || (o as any).productName || '',
      o.subtotal || 0,
      o.tax || 0,
      o.totalAmount || 0,
      (o as any).paymentMethod || 'online',
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `my-${taxLabel.toLowerCase()}-report.csv`
    a.click()
    toast.success('Tax report downloaded!')
  }

  if (!taxConfig.enabled && !loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>Tax Report</h1>
        <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Receipt size={24} style={{ color: '#F59E0B' }} />
          </div>
          <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 17, color: 'var(--text-primary)', margin: 0 }}>No Tax Applied</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 280, lineHeight: 1.5 }}>
            Tax (GST/VAT) is not currently applied to your orders. Tax invoices will appear here if tax is enabled.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>{taxLabel} Report</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {loading ? 'Loading…' : `${orders.length} taxed invoice${orders.length !== 1 ? 's' : ''} · ${taxConfig.label}`}
          </p>
        </div>
        {!loading && orders.length > 0 && (
          <button onClick={exportCSV} style={{
            display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--text-muted)',
            fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Download size={14} /> Export CSV
          </button>
        )}
      </div>

      {/* Summary stats */}
      {!loading && orders.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
          {[
            { label: 'Total Paid', value: formatCurrency(totalPaid), icon: IndianRupee, color: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
            { label: 'Total Subtotal', value: formatCurrency(totalSubtotal), icon: TrendingUp, color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
            { label: `Total ${taxLabel}`, value: formatCurrency(totalTax), icon: Receipt, color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
            { label: 'Invoices', value: String(orders.length), icon: FileText, color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={17} style={{ color }} />
              </div>
              <div>
                <p style={{ fontSize: 12, color: 'var(--text-faint)', margin: 0 }}>{label}</p>
                <p style={{ fontSize: 17, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)', margin: '2px 0 0' }}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GST breakdown */}
      {!loading && taxConfig.taxType === 'gst' && totalTax > 0 && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[
            { label: `CGST (${taxConfig.taxRate / 2}%)`, value: formatCurrency(Math.round(totalTax / 2)), color: '#60A5FA' },
            { label: `SGST (${taxConfig.taxRate / 2}%)`, value: formatCurrency(totalTax - Math.round(totalTax / 2)), color: '#818CF8' },
            { label: `IGST (${taxConfig.taxRate}%) inter-state`, value: formatCurrency(totalTax), color: '#A78BFA' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: 'var(--text-faint)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</p>
              <p style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: s.color, margin: 0 }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', margin: 0 }}>Tax Invoices</h2>
        </div>

        {loading ? (
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Sk w={40} h={40} /><div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><Sk w="60%" /><Sk w="40%" h={11} /></div><Sk w={80} /><Sk w={80} />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Receipt size={24} style={{ color: '#6C63FF' }} />
            </div>
            <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 17, color: 'var(--text-primary)', margin: '0 0 8px' }}>No tax invoices yet</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 280, lineHeight: 1.5 }}>Tax invoices from your paid orders will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Invoice #', 'Date', 'Package', 'Subtotal', `${taxLabel}`, 'Total'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.12s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 12, fontFamily: 'var(--font-mono,monospace)', color: 'var(--text-muted)' }}>{o.invoiceNumber}</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>{formatDate((o.createdAt as any)?.toDate?.() || o.createdAt)}</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.packageName || (o as any).productName}</p>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{formatCurrency(o.subtotal || 0)}</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#F59E0B' }}>{formatCurrency(o.tax || 0)}</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-heading,sans-serif)', color: 'var(--text-primary)' }}>{formatCurrency(o.totalAmount || 0)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid rgba(108,99,255,0.2)', background: 'rgba(108,99,255,0.04)' }}>
                  <td colSpan={3} style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>TOTAL</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(totalSubtotal)}</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, color: '#F59E0B' }}>{formatCurrency(totalTax)}</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, color: '#6C63FF' }}>{formatCurrency(totalPaid)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
