'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard, Package, RefreshCw,
  FileText, User, LogOut, ChevronRight, Zap,
  CreditCard, MessageSquare, CalendarClock,
  Bell, ChevronDown, Settings, ExternalLink, BookOpen, Receipt, BellRing,
} from 'lucide-react'
import { useAuth, logout } from '@/hooks/useAuth'

const NAV = [
  { href: '/dashboard',               label: 'Overview',      Icon: LayoutDashboard },
  { href: '/dashboard/orders',        label: 'My Orders',     Icon: Package },
  { href: '/dashboard/subscriptions', label: 'Subscriptions', Icon: RefreshCw },
  { href: '/dashboard/invoices',      label: 'Invoices',      Icon: FileText },
  { href: '/dashboard/payments',      label: 'Payments',      Icon: CreditCard },
  { href: '/dashboard/renewals',      label: 'Renewals',      Icon: CalendarClock },
  { href: '/dashboard/docs',          label: 'My Docs',       Icon: BookOpen },
  { href: '/dashboard/tax',           label: 'Tax Report',    Icon: Receipt },
  { href: '/dashboard/notifications',  label: 'Notifications', Icon: BellRing },
  { href: '/dashboard/support',       label: 'Support',       Icon: MessageSquare },
  { href: '/dashboard/profile',       label: 'Profile',       Icon: User },
]

function isProfileIncomplete(user: any) {
  return !user?.phone || !user?.company || !user?.address?.city
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router   = useRouter()
  const pathname = usePathname()
  const [isDesktop, setIsDesktop] = useState(false)
  const [profileDrop, setProfileDrop] = useState(false)
  const dropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    setIsDesktop(mq.matches)
    const h = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  useEffect(() => {
    if (!loading && !user) router.replace('/login?redirect=' + pathname)
  }, [user, loading, router, pathname])

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dropRef.current && !dropRef.current.contains(e.target as Node)) setProfileDrop(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  if (loading || !user) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-page)' }}>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
          <div style={{ width:40, height:40, borderRadius:'50%', border:'2.5px solid rgba(108,99,255,0.2)', borderTopColor:'#6C63FF', animation:'dbspin 0.75s linear infinite' }} />
          <p style={{ color:'var(--text-muted)', fontSize:14, margin:0 }}>Loading…</p>
        </div>
        <style>{`@keyframes dbspin{to{transform:rotate(360deg)}}`}</style>
      </div>
    )
  }

  const initials = user.name
    ? user.name.split(' ').map((n:string)=>n[0]).slice(0,2).join('').toUpperCase()
    : (user.email?.slice(0,2).toUpperCase() ?? 'U')

  const isActive = (href:string) => pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
  const incomplete = isProfileIncomplete(user)

  const T = {
    page:    { display:'flex', minHeight:'100vh', background:'var(--bg-page)' } as React.CSSProperties,
    sidebar: { width:256, minWidth:256, flexShrink:0, display:'flex', flexDirection:'column' as const, background:'var(--bg-surface)', borderRight:'1px solid rgba(255,255,255,0.06)', position:'sticky' as const, top:0, height:'100vh', overflowY:'auto' as const },
    main:    { flex:1, minWidth:0, display:'flex', flexDirection:'column' as const, background:'var(--bg-page)', paddingBottom: isDesktop ? 40 : 76 },
    topbar:  { height:56, background:'var(--bg-surface)', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', flexShrink:0, position:'sticky' as const, top:0, zIndex:30 },
  }

  return (
    <div style={T.page}>
      <style>{`@keyframes dbspin{to{transform:rotate(360deg)}}`}</style>

      {/* ── SIDEBAR ── */}
      {isDesktop && (
        <aside style={T.sidebar}>
          <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
            <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none' }}>
              <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 14px rgba(108,99,255,0.35)', flexShrink:0 }}>
                <Zap size={16} color="white" fill="white" />
              </div>
              <span style={{ fontFamily:'var(--font-heading,"Plus Jakarta Sans",sans-serif)', fontWeight:800, fontSize:17, background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>LockyDev</span>
            </Link>
          </div>
          <div style={{ padding:'20px 20px 8px', flexShrink:0 }}>
            <p style={{ fontSize:11, fontWeight:600, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.12em', margin:0 }}>Navigation</p>
          </div>
          <nav style={{ flex:1, padding:'0 12px' }}>
            {NAV.map(({ href, label, Icon }) => {
              const active = isActive(href)
              return (
                <Link key={href} href={href}
                  style={{ position:'relative', display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:12, fontSize:14, fontWeight:500, textDecoration:'none', marginBottom:2, color:active?'#6C63FF':'var(--text-muted)', background:active?'rgba(108,99,255,0.1)':'transparent', transition:'background 0.15s, color 0.15s' }}
                  onMouseEnter={e=>{if(!active){e.currentTarget.style.background='rgba(255,255,255,0.04)';e.currentTarget.style.color='var(--text-primary)'}}}
                  onMouseLeave={e=>{if(!active){e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text-muted)'}}}>
                  {active && <span style={{ position:'absolute', left:0, top:'50%', transform:'translateY(-50%)', width:3, height:20, borderRadius:'0 3px 3px 0', background:'linear-gradient(135deg,#6C63FF,#FF6584)' }} />}
                  <Icon size={16} style={{ flexShrink:0 }} />
                  <span style={{ flex:1 }}>{label}</span>
                  {active && <ChevronRight size={12} style={{ opacity:0.4, flexShrink:0 }} />}
                </Link>
              )
            })}
          </nav>
          <div style={{ margin:'0 16px', height:1, background:'rgba(255,255,255,0.05)', flexShrink:0 }} />
          <div style={{ padding:16, flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, padding:12, borderRadius:16, background:'rgba(255,255,255,0.03)', marginBottom:10 }}>
              <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:13, color:'#fff', flexShrink:0 }}>{initials}</div>
              <div style={{ minWidth:0, flex:1 }}>
                <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', margin:0, lineHeight:'1.3' }}>{user.name}</p>
                <p style={{ fontSize:11, color:'var(--text-faint)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', margin:'2px 0 0', lineHeight:'1.3' }}>{user.email}</p>
              </div>
            </div>
            <button onClick={logout} style={{ display:'flex', alignItems:'center', gap:10, width:'100%', padding:'10px 12px', borderRadius:12, border:'none', cursor:'pointer', fontSize:14, fontWeight:500, background:'transparent', color:'var(--text-muted)', fontFamily:'inherit', transition:'background 0.15s, color 0.15s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.08)';e.currentTarget.style.color='#EF4444'}}
              onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text-muted)'}}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </aside>
      )}

      {/* ── MAIN ── */}
      <main style={T.main}>
        {/* Topbar */}
        <div style={T.topbar}>
          {/* Left: page title breadcrumb */}
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {!isDesktop && (
              <div style={{ width:28, height:28, borderRadius:8, background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', marginRight:4 }}>
                <Zap size={14} color="white" fill="white" />
              </div>
            )}
            <span style={{ fontSize:15, fontWeight:600, color:'var(--text-primary)' }}>
              {NAV.find(n=>isActive(n.href))?.label ?? 'Dashboard'}
            </span>
          </div>

          {/* Right: notification + profile */}
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {/* Profile incomplete hint */}
            {incomplete && (
              <Link href="/dashboard/profile" style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 12px', borderRadius:20, background:'rgba(245,158,11,0.12)', border:'1px solid rgba(245,158,11,0.25)', color:'#F59E0B', fontSize:12, fontWeight:500, textDecoration:'none' }}>
                <Bell size={13} />
                {isDesktop ? 'Complete your profile' : ''}
              </Link>
            )}

            {/* Profile dropdown */}
            <div ref={dropRef} style={{ position:'relative' }}>
              <button onClick={()=>setProfileDrop(p=>!p)}
                style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 10px 5px 5px', borderRadius:20, border:'1px solid rgba(255,255,255,0.08)', background:profileDrop?'rgba(255,255,255,0.06)':'rgba(255,255,255,0.03)', cursor:'pointer', transition:'background 0.15s' }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff', flexShrink:0 }}>{initials}</div>
                {isDesktop && <span style={{ fontSize:13, fontWeight:500, color:'var(--text-primary)', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name?.split(' ')[0]}</span>}
                <ChevronDown size={13} style={{ color:'var(--text-muted)', transform:profileDrop?'rotate(180deg)':'none', transition:'transform 0.2s' }} />
              </button>
              {profileDrop && (
                <div style={{ position:'absolute', right:0, top:'calc(100% + 8px)', width:220, background:'var(--bg-surface)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, boxShadow:'0 16px 48px rgba(0,0,0,0.4)', zIndex:100, overflow:'hidden' }}>
                  <div style={{ padding:'14px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</p>
                    <p style={{ fontSize:11, color:'var(--text-faint)', margin:'2px 0 0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.email}</p>
                    {user.company && <p style={{ fontSize:11, color:'var(--text-faint)', margin:'1px 0 0' }}>{user.company}</p>}
                  </div>
                  <div style={{ padding:'8px 8px' }}>
                    <Link href="/dashboard/profile" onClick={()=>setProfileDrop(false)}
                      style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:10, fontSize:13, color:'var(--text-muted)', textDecoration:'none', transition:'background 0.15s, color 0.15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.05)';e.currentTarget.style.color='var(--text-primary)'}}
                      onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text-muted)'}}>
                      <Settings size={14} /> Profile Settings
                    </Link>
                    <Link href="/packages" onClick={()=>setProfileDrop(false)}
                      style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:10, fontSize:13, color:'var(--text-muted)', textDecoration:'none', transition:'background 0.15s, color 0.15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.05)';e.currentTarget.style.color='var(--text-primary)'}}
                      onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text-muted)'}}>
                      <ExternalLink size={14} /> Browse Packages
                    </Link>
                  </div>
                  <div style={{ padding:'8px 8px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                    <button onClick={()=>{setProfileDrop(false);logout()}}
                      style={{ display:'flex', alignItems:'center', gap:10, width:'100%', padding:'9px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:13, background:'transparent', color:'#EF4444', fontFamily:'inherit', transition:'background 0.15s' }}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.08)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile incomplete banner */}
        {incomplete && (
          <div style={{ margin:'16px 24px 0', padding:'12px 16px', borderRadius:14, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:32, height:32, borderRadius:10, background:'rgba(245,158,11,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <Bell size={15} style={{ color:'#F59E0B' }} />
              </div>
              <div>
                <p style={{ fontSize:13, fontWeight:600, color:'#F59E0B', margin:0 }}>Complete your profile</p>
                <p style={{ fontSize:12, color:'rgba(245,158,11,0.7)', margin:'1px 0 0' }}>Add your phone, company, and address for invoicing and order notifications.</p>
              </div>
            </div>
            <Link href="/dashboard/profile" style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:10, background:'rgba(245,158,11,0.15)', color:'#F59E0B', fontSize:12, fontWeight:600, textDecoration:'none', whiteSpace:'nowrap' }}>
              Fill Now →
            </Link>
          </div>
        )}

        {/* Page content */}
        <div style={{ padding:'20px 24px 0', flex:1 }}>
          {children}
        </div>
      </main>

      {/* ── MOBILE BOTTOM NAV ── */}
      {!isDesktop && (
        <nav style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:50, display:'flex', alignItems:'center', justifyContent:'space-around', background:'var(--bg-surface)', borderTop:'1px solid rgba(255,255,255,0.07)', height:60, paddingBottom:'env(safe-area-inset-bottom,0px)' }}>
          {NAV.map(({ href, label, Icon }) => {
            const active = isActive(href)
            return (
              <Link key={href} href={href} style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:3, padding:'4px 12px', minWidth:52, textDecoration:'none', color:active?'#6C63FF':'#4A4D6A' }}>
                <div style={{ width:32, height:32, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', background:active?'rgba(108,99,255,0.15)':'transparent' }}>
                  <Icon size={18} />
                </div>
                <span style={{ fontSize:10, fontWeight:500, lineHeight:1 }}>{label}</span>
              </Link>
            )
          })}
        </nav>
      )}
    </div>
  )
}
