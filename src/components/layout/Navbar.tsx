'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LogIn, LayoutDashboard, Zap, ChevronDown, FileText, RefreshCw, LogOut, Settings, Chrome } from 'lucide-react'
import { useAuthStore } from '@/store'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { logout } from '@/hooks/useAuth'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { label: 'Services',  href: '/services'  },
  { label: 'Packages',  href: '/packages'  },
  { label: 'Store',     href: '/store'     },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Blog',      href: '/blog'      },
  { label: 'About',     href: '/about'     },
  { label: 'Contact',   href: '/contact'   },
]

export default function Navbar() {
  const pathname      = usePathname()
  const { user }      = useAuthStore()
  const config        = useSiteConfig()   // logo, companyName from Firestore settings/company
  const [scrolled, setScrolled]       = useState(false)
  const [open, setOpen]               = useState(false)
  const [dropOpen, setDropOpen]       = useState(false)
  const [showGoogleBanner, setShowGoogleBanner] = useState(false)
  const dropRef                       = useRef<HTMLDivElement>(null)

  // Show Google sign-in suggestion banner after 4 seconds for non-logged-in users
  useEffect(() => {
    if (user) { setShowGoogleBanner(false); return }
    const dismissed = sessionStorage.getItem('ld_google_banner_dismissed')
    if (dismissed) return
    const t = setTimeout(() => setShowGoogleBanner(true), 4000)
    return () => clearTimeout(t)
  }, [user])

  const dismissBanner = () => {
    setShowGoogleBanner(false)
    sessionStorage.setItem('ld_google_banner_dismissed', '1')
  }

  const quickGoogleLogin = async () => {
    try {
      let cred
      try {
        cred = await signInWithPopup(auth, googleProvider)
      } catch (popupErr: unknown) {
        const pCode = (popupErr as { code?: string }).code
        if (pCode === 'auth/popup-blocked' || pCode === 'auth/popup-cancelled') {
          // Redirect to login page — will handle redirect result there
          window.location.href = `/login?redirect=${encodeURIComponent(pathname)}`
          return
        }
        if (pCode === 'auth/popup-closed-by-user' || pCode === 'auth/cancelled-popup-request') return
        if (pCode === 'auth/unauthorized-domain') {
          toast.error('Domain not authorized in Firebase. Contact admin.')
        } else {
          toast.error(`Sign-in failed: ${pCode || 'Unknown error'}`)
        }
        return
      }
      if (!cred) return

      const token = await cred.user.getIdToken()
      await fetch('/api/auth/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token }) })

      // Create user doc if first login
      try {
        const { setDoc, doc, getDoc, serverTimestamp } = await import('firebase/firestore')
        const { db: firestoreDb } = await import('@/lib/firebase')
        const uRef  = doc(firestoreDb, 'users', cred.user.uid)
        const uSnap = await getDoc(uRef)
        if (!uSnap.exists()) {
          await setDoc(uRef, {
            uid: cred.user.uid, name: cred.user.displayName || '',
            email: cred.user.email || '', avatar: cred.user.photoURL || '',
            role: 'client', isActive: true,
            createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
          })
        }
      } catch (e) { console.warn('User doc create error:', e) }

      dismissBanner()
      toast.success(`Welcome, ${cred.user.displayName?.split(' ')[0] || 'back'}! 👋`)
    } catch (e: unknown) {
      const code = (e as { code?: string }).code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        toast.error(`Sign-in failed: ${code || 'Please try again'}`)
      }
    }
  }

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    fn(); window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])
  useEffect(() => {
    const h = (e: MouseEvent) => { if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href + '/'))

  // ── Logo element — shows Cloudinary logo if admin uploaded one, else text fallback
  const LogoMark = ({ size = 'md' }: { size?: 'sm' | 'md' }) => {
    const iconSize = size === 'sm' ? { w: '1.75rem', h: '1.75rem', r: '8px', z: 13 } : { w: '2rem', h: '2rem', r: '10px', z: 15 }
    const textSize = size === 'sm' ? '1rem' : '1.1rem'
    const name = config.companyName || 'LockyDev'

    return (
      <Link href="/" style={{ display:'flex', alignItems:'center', gap:'0.625rem', textDecoration:'none', flexShrink:0 }}>
        {config.logo ? (
          // Admin uploaded a logo via Settings → Company Info
          <img
            src={config.logo}
            alt={name}
            style={{ height: size === 'sm' ? '1.75rem' : '2rem', width:'auto', objectFit:'contain', maxWidth:'8rem' }}
          />
        ) : (
          // Fallback: icon + text
          <>
            <div style={{ width:iconSize.w, height:iconSize.h, borderRadius:iconSize.r, background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 16px rgba(108,99,255,0.4)', flexShrink:0 }}>
              <Zap size={iconSize.z} color="white" fill="white" />
            </div>
            <span style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:textSize, letterSpacing:'-0.02em', color:'#F1F1F1' }}>
              {name.includes('Dev')
                ? <>{name.replace('Dev','')}<span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Dev</span></>
                : name
              }
            </span>
          </>
        )}
      </Link>
    )
  }

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          position:'fixed', top:0, left:0, right:0, zIndex:50,
          transition:'background 0.3s, backdrop-filter 0.3s, border-color 0.3s',
          background: scrolled ? 'rgba(10,10,20,0.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(24px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(24px)' : 'none',
          borderBottom: `1px solid ${scrolled ? 'rgba(255,255,255,0.06)' : 'transparent'}`,
        }}
      >
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', height:'4rem', maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>

          <LogoMark />

          {/* Desktop nav */}
          <nav className="lg-nav" style={{ alignItems:'center', gap:'0.25rem' }}>
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} style={{
                padding:'0.5rem 0.875rem', borderRadius:'10px',
                fontSize:'0.875rem', fontWeight:500, textDecoration:'none', transition:'all 0.2s',
                color: isActive(link.href) ? '#6C63FF' : '#8B8FA8',
                background: isActive(link.href) ? 'rgba(108,99,255,0.1)' : 'transparent',
              }}>
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="lg-cta" style={{ alignItems:'center', gap:'0.75rem' }}>
            {user ? (
              /* ── Profile dropdown ── */
              <div ref={dropRef} style={{ position:'relative' }}>
                <button
                  onClick={() => setDropOpen(p => !p)}
                  style={{ display:'flex', alignItems:'center', gap:'8px', padding:'5px 10px 5px 5px', borderRadius:'20px', border:'1px solid rgba(255,255,255,0.1)', background: dropOpen ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)', cursor:'pointer', transition:'background 0.15s' }}>
                  {/* Avatar */}
                  <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff', flexShrink:0 }}>
                    {user.name ? user.name.split(' ').map((n:string)=>n[0]).slice(0,2).join('').toUpperCase() : user.email?.slice(0,2).toUpperCase()}
                  </div>
                  <span style={{ fontSize:13, fontWeight:500, color:'#F1F1F1', maxWidth:100, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {user.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown size={13} style={{ color:'#8B8FA8', transition:'transform 0.2s', transform: dropOpen ? 'rotate(180deg)' : 'none' }} />
                </button>

                {/* Dropdown menu */}
                {dropOpen && (
                  <motion.div
                    initial={{ opacity:0, y:-8, scale:0.97 }}
                    animate={{ opacity:1, y:0, scale:1 }}
                    exit={{ opacity:0, y:-8 }}
                    transition={{ duration:0.15 }}
                    style={{ position:'absolute', right:0, top:'calc(100% + 10px)', width:220, background:'rgba(18,18,31,0.98)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, boxShadow:'0 16px 48px rgba(0,0,0,0.5)', zIndex:100, overflow:'hidden' }}>
                    {/* User info */}
                    <div style={{ padding:'14px 16px', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                      <p style={{ fontSize:13, fontWeight:600, color:'#F1F1F1', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</p>
                      <p style={{ fontSize:11, color:'#4A4D6A', margin:'2px 0 0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.email}</p>
                    </div>
                    {/* Menu items */}
                    <div style={{ padding:'6px 6px' }}>
                      {[
                        { href:'/dashboard',              icon:LayoutDashboard, label:'My Dashboard' },
                        { href:'/dashboard/orders',       icon:FileText,        label:'My Orders' },
                        { href:'/dashboard/subscriptions',icon:RefreshCw,       label:'Subscriptions' },
                        { href:'/dashboard/profile',      icon:Settings,        label:'Profile Settings' },
                      ].map(({ href, icon:Icon, label }) => (
                        <Link key={href} href={href} onClick={() => setDropOpen(false)}
                          style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:10, fontSize:13, color:'#8B8FA8', textDecoration:'none', transition:'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='#F1F1F1' }}
                          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#8B8FA8' }}>
                          <Icon size={14} style={{ flexShrink:0 }} />
                          {label}
                        </Link>
                      ))}
                    </div>
                    <div style={{ padding:'6px 6px', borderTop:'1px solid rgba(255,255,255,0.07)' }}>
                      <button onClick={() => { setDropOpen(false); logout() }}
                        style={{ display:'flex', alignItems:'center', gap:10, width:'100%', padding:'9px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:13, background:'transparent', color:'#EF4444', fontFamily:'inherit', transition:'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : (
              <>
                <Link href={`/login?redirect=${encodeURIComponent(pathname)}`} style={{ background:'transparent', color:'#8B8FA8', padding:'0.5rem 0.875rem', borderRadius:'10px', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:500, fontSize:'0.875rem', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'0.375rem' }}>
                  <LogIn size={14} /> Sign In
                </Link>
                <Link href="/packages" style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', color:'#fff', padding:'0.5rem 1.125rem', borderRadius:'10px', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.8125rem', textDecoration:'none', display:'inline-flex', alignItems:'center', boxShadow:'0 4px 16px rgba(108,99,255,0.35)' }}>
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button className="mobile-btn" onClick={() => setOpen(o => !o)} aria-label="Menu"
            style={{ background:'transparent', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', padding:'0.5rem', color:'#8B8FA8', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', width:'2.5rem', height:'2.5rem' }}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile drawer */}
      {/* ── Google Login Suggestion Banner ─────────────────────── */}
      <AnimatePresence>
        {showGoogleBanner && !user && (
          <motion.div
            key="google-banner"
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            style={{
              position: 'fixed', top: '4rem', left: 0, right: 0, zIndex: 49,
              background: 'rgba(108,99,255,0.95)', backdropFilter: 'blur(20px)',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '1rem', padding: '10px 1.5rem', flexWrap: 'wrap',
            }}>
            <p style={{ fontSize: 13, color: '#fff', margin: 0, fontWeight: 500 }}>
              🎉 Sign in to track orders, access docs &amp; manage subscriptions
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button onClick={quickGoogleLogin} style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '6px 16px', borderRadius: '10px',
                background: '#fff', color: '#1a1a2e',
                fontSize: 12, fontWeight: 700, cursor: 'pointer',
                border: 'none', fontFamily: 'inherit', transition: 'opacity 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </button>
              <button onClick={dismissBanner} style={{
                background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)',
                cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '4px 6px',
              }} aria-label="Dismiss">×</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile drawer ──────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div key="ov" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              style={{ position:'fixed', inset:0, zIndex:50, background:'rgba(0,0,0,0.65)', backdropFilter:'blur(4px)', WebkitBackdropFilter:'blur(4px)' }}
              onClick={() => setOpen(false)} />
            <motion.div key="dr" initial={{ x:'100%' }} animate={{ x:0 }} exit={{ x:'100%' }}
              transition={{ type:'spring', damping:28, stiffness:300 }}
              style={{ position:'fixed', top:0, right:0, bottom:0, width:'17rem', zIndex:51, background:'rgba(12,12,22,0.98)', backdropFilter:'blur(32px)', WebkitBackdropFilter:'blur(32px)', borderLeft:'1px solid rgba(255,255,255,0.07)', display:'flex', flexDirection:'column' }}
            >
              {/* Drawer header */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 1.25rem', height:'4rem', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <LogoMark size="sm" />
                <button onClick={() => setOpen(false)} style={{ background:'none', border:'none', color:'#4A4D6A', cursor:'pointer' }}><X size={18} /></button>
              </div>

              {/* Links */}
              <nav style={{ flex:1, padding:'1.25rem 0.875rem', display:'flex', flexDirection:'column', gap:'0.25rem' }}>
                {NAV_LINKS.map((link, i) => (
                  <motion.div key={link.href} initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay: i * 0.05 }}>
                    <Link href={link.href} style={{ display:'block', padding:'0.75rem 1rem', borderRadius:'12px', fontSize:'0.9375rem', fontWeight:500, textDecoration:'none', transition:'all 0.2s', color: isActive(link.href) ? '#6C63FF' : '#8B8FA8', background: isActive(link.href) ? 'rgba(108,99,255,0.12)' : 'transparent' }}>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* Footer CTA */}
              <div style={{ padding:'1rem', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', flexDirection:'column', gap:'0.625rem' }}>
                {user ? (
                  <>
                    {/* Mobile user info */}
                    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:12, background:'rgba(255,255,255,0.03)', marginBottom:4 }}>
                      <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'#fff', flexShrink:0 }}>
                        {user.name ? user.name.split(' ').map((n:string)=>n[0]).slice(0,2).join('').toUpperCase() : user.email?.slice(0,2).toUpperCase()}
                      </div>
                      <div style={{ minWidth:0 }}>
                        <p style={{ fontSize:13, fontWeight:600, color:'#F1F1F1', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</p>
                        <p style={{ fontSize:11, color:'#4A4D6A', margin:'1px 0 0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.email}</p>
                      </div>
                    </div>
                    <Link href="/dashboard" style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', color:'#fff', padding:'0.75rem', borderRadius:'12px', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.875rem', textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                      <LayoutDashboard size={15} /> My Dashboard
                    </Link>
                    <button onClick={() => { setOpen(false); logout() }}
                      style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'0.625rem', borderRadius:'12px', border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:'#EF4444', fontSize:'0.875rem', fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" style={{ background:'transparent', color:'#6C63FF', padding:'0.75rem', borderRadius:'12px', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.875rem', textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', border:'1px solid rgba(108,99,255,0.3)' }}>
                      <LogIn size={15} /> Sign In
                    </Link>
                    <Link href="/packages" style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', color:'#fff', padding:'0.75rem', borderRadius:'12px', fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, fontSize:'0.875rem', textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
