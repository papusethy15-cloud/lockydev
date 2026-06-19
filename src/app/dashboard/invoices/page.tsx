'use client'
import { useEffect, useState } from 'react'
import { FileText, Download, Receipt } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getClientOrders, getCompanySettings } from '@/lib/firestore'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Order, CompanySettings } from '@/types'
import toast from 'react-hot-toast'

function Sk({ w='100%', h=14 }: { w?: string|number; h?: number }) {
  return <div style={{ width:w, height:h, borderRadius:8, background:'rgba(255,255,255,0.06)' }} />
}

export default function InvoicesPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [company, setCompany] = useState<CompanySettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<string|null>(null)

  useEffect(() => {
    if (!user) return
    Promise.all([getClientOrders(user.uid), getCompanySettings()])
      .then(([o,c]) => { setOrders(o.filter(x=>x.paymentStatus==='paid')); setCompany(c); setLoading(false) })
  }, [user])

  async function downloadInvoice(order: Order) {
    setDownloading(order.id)
    try {
      const { jsPDF } = await import('jspdf')
      const { default: autoTable } = await import('jspdf-autotable')
      const pdf = new jsPDF()
      const co = company
      pdf.setFontSize(22); pdf.setFont('helvetica','bold')
      pdf.text(co?.companyName || 'LockyDev', 20, 25)
      pdf.setFontSize(10); pdf.setFont('helvetica','normal'); pdf.setTextColor(120)
      if (co?.email) pdf.text(co.email, 20, 33)
      if (co?.phone) pdf.text(co.phone, 20, 39)
      if (co?.gstNumber) pdf.text('GST: '+co.gstNumber, 20, 45)
      pdf.setTextColor(0); pdf.setFontSize(18); pdf.setFont('helvetica','bold')
      pdf.text('INVOICE', 150, 25)
      pdf.setFontSize(10); pdf.setFont('helvetica','normal')
      pdf.text(`Invoice: ${order.invoiceNumber}`, 150, 35)
      pdf.text(`Date: ${formatDate(order.createdAt?.toDate?.() || order.createdAt)}`, 150, 42)
      pdf.setFontSize(11); pdf.setFont('helvetica','bold'); pdf.text('Bill To:', 20, 65)
      pdf.setFont('helvetica','normal'); pdf.setFontSize(10)
      pdf.text(user?.name || '', 20, 73)
      pdf.text(user?.email || '', 20, 80)
      autoTable(pdf, {
        startY: 95,
        head: [['Description','Amount']],
        body: [
          [order.packageName || 'Service Package', formatCurrency(order.subtotal)],
          ['GST (18%)', formatCurrency(order.tax)],
          ['TOTAL', formatCurrency(order.totalAmount)],
        ],
        styles: { fontSize:10 },
        headStyles: { fillColor:[108,99,255] },
      })
      pdf.save(`${order.invoiceNumber}.pdf`)
      toast.success('Invoice downloaded!')
    } catch { toast.error('Failed to generate invoice') }
    finally { setDownloading(null) }
  }

  const totalPaid = orders.reduce((a,o)=>a+o.totalAmount, 0)

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, paddingBottom:40 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:26, letterSpacing:'-0.02em', color:'var(--text-primary)', margin:0 }}>Invoices</h1>
          <p style={{ fontSize:13, color:'var(--text-muted)', margin:'4px 0 0' }}>
            {loading ? 'Loading…' : `${orders.length} paid invoice${orders.length!==1?'s':''}`}
          </p>
        </div>
        {!loading && orders.length > 0 && (
          <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:'10px 18px', display:'flex', alignItems:'center', gap:10 }}>
            <Receipt size={16} style={{ color:'#6C63FF' }} />
            <div>
              <p style={{ fontSize:11, color:'var(--text-faint)', margin:0, textTransform:'uppercase', letterSpacing:'0.08em' }}>Total Paid</p>
              <p style={{ fontSize:16, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)', margin:'2px 0 0' }}>{formatCurrency(totalPaid)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Invoice cards */}
      <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:16 }}>
            {[0,1,2,3].map(i=>(
              <div key={i} style={{ display:'flex', alignItems:'center', gap:16 }}>
                <Sk w={40} h={40} />
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}><Sk w="55%" /><Sk w="35%" h={11} /></div>
                <Sk w={80} /><Sk w={80} />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'64px 24px', textAlign:'center' }}>
            <div style={{ width:64, height:64, borderRadius:20, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
              <FileText size={28} style={{ color:'#6C63FF' }} />
            </div>
            <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:18, color:'var(--text-primary)', margin:'0 0 8px' }}>No invoices yet</p>
            <p style={{ fontSize:13, color:'var(--text-muted)', margin:0, maxWidth:280, lineHeight:1.5 }}>Invoices for paid orders will appear here. You can download them as PDF.</p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                  {['Invoice','Package','Date','Amount',''].map(h=>(
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:600, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.08em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background 0.12s' }}
                    onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:36, height:36, borderRadius:10, background:'rgba(108,99,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          <FileText size={15} style={{ color:'#6C63FF' }} />
                        </div>
                        <span style={{ fontSize:12, fontFamily:'var(--font-mono,monospace)', color:'var(--text-muted)', fontWeight:600 }}>{order.invoiceNumber}</span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', margin:0, maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{order.packageName}</p>
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <span style={{ fontSize:12, color:'var(--text-faint)' }}>{formatDate(order.createdAt?.toDate?.() || order.createdAt)}</span>
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <span style={{ fontSize:14, fontWeight:700, fontFamily:'var(--font-heading,sans-serif)', color:'var(--text-primary)' }}>{formatCurrency(order.totalAmount)}</span>
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <button onClick={()=>downloadInvoice(order)} disabled={downloading===order.id}
                        style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:downloading===order.id?'var(--text-faint)':'var(--text-muted)', fontSize:12, fontWeight:500, cursor:downloading===order.id?'not-allowed':'pointer', fontFamily:'inherit', transition:'all 0.15s', whiteSpace:'nowrap' }}
                        onMouseEnter={e=>{if(!downloading)e.currentTarget.style.borderColor='rgba(108,99,255,0.4)'}}
                        onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'}}>
                        <Download size={13} />
                        {downloading===order.id ? 'Generating…' : 'PDF'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
