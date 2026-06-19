'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import {
  LogIn, Eye, EyeOff, Zap, ArrowRight, Shield,
  CheckCircle2, Star, Lock, Mail, ArrowLeft,
} from 'lucide-react'
import { fadeUp } from '@/lib/animations'
import toast from 'react-hot-toast'

import { useAuthStore } from '@/store'
function getAuthError(code: string | undefined): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':    return 'Invalid email or password.'
    case 'auth/user-not-found':    return 'No account found with this email.'
    case 'auth/too-many-requests': return 'Too many failed attempts. Try again later.'
    case 'auth/user-disabled':     return 'This account has been disabled.'
    default:                       return 'Sign in failed. Please try again.'
  }
}

function GradientOrb({ style, color, delay = 0 }: { style: React.CSSProperties; color: string; delay?: number }) {
  return (
    <motion.div
      animate={{ scale: [1, 1.08, 0.95, 1], rotate: [0, 8, -4, 0] }}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay }}
      style={{ position: 'absolute', borderRadius: '50%', background: color, filter: 'blur(2px)', pointerEvents: 'none', ...style }}
    />
  )
}

function MiniStat({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <span style={{ fontFamily: 'var(--font-jakarta, sans-serif)', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1, background: `linear-gradient(135deg, ${color}, ${color}99)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{value}</span>
      <span style={{ fontSize: '0.72rem', color: '#4A4D6A', fontWeight: 500 }}>{label}</span>
    </div>
  )
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const score = (password.length >= 8 ? 1 : 0) + (/[A-Z]/.test(password) ? 1 : 0) + (/[0-9]/.test(password) ? 1 : 0) + (/[^A-Za-z0-9]/.test(password) ? 1 : 0)
  const labels = ['Weak', 'Fair', 'Good', 'Strong']
  const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#10B981']
  return (
    <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.4rem', alignItems: 'center' }}>
      {[0,1,2,3].map(i => <div key={i} style={{ flex: 1, height: '3px', borderRadius: '999px', background: i < score ? colors[score-1] : 'rgba(255,255,255,0.08)', transition: 'background 0.3s ease' }} />)}
      <span style={{ fontSize: '0.7rem', color: score > 0 ? colors[score-1] : '#4A4D6A', fontWeight: 600, marginLeft: '0.5rem', minWidth: '3.5rem' }}>{labels[score-1] || ''}</span>
    </div>
  )
}

function LoginPageInner() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  // Smart redirect:
  // - If redirect param is set (came from protected page or nav link) → go there
  // - If no redirect (client visited /login directly) → go to dashboard
  // - But if redirect is '/' (came from Navbar Sign In) → go to dashboard too
  const rawRedirect  = searchParams.get('redirect')
  const redirect     = (!rawRedirect || rawRedirect === '/') ? '/dashboard' : rawRedirect
  const expired      = searchParams.get('expired') === '1'
  const { user: authUser, loading: authLoading } = useAuthStore()

  // Redirect already-logged-in users away from login page
  useEffect(() => {
    if (!authLoading && authUser) router.replace(redirect)
  }, [authUser, authLoading, router, redirect])

  // Show expired session toast
  useEffect(() => {
    if (expired) toast('Your session expired. Please sign in again.', { icon: '🔒' })
  }, [expired])

  const [email,         setEmail]         = useState('')
  const [password,      setPassword]      = useState('')
  const [show,          setShow]          = useState(false)
  const [loading,       setLoading]       = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [resetMode,     setResetMode]     = useState(false)
  const [resetSent,     setResetSent]     = useState(false)
  const [resetLoading,  setResetLoading]  = useState(false)
  const [focusedField,  setFocusedField]  = useState<'email' | 'password' | null>(null)

  async function setSessionCookie(idToken: string) {
    await fetch('/api/auth/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) })
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault(); setLoading(true)
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const token = await cred.user.getIdToken()
      await setSessionCookie(token)
      toast.success('Welcome back!'); router.push(redirect)
    } catch (err: unknown) { toast.error(getAuthError((err as { code?: string }).code)) }
    finally { setLoading(false) }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true)
    try {
      // Try popup first, fall back to redirect if popup is blocked
      let cred
      try {
        cred = await signInWithPopup(auth, googleProvider)
      } catch (popupErr: unknown) {
        const pCode = (popupErr as { code?: string }).code
        // Popup was blocked or closed — try redirect flow
        if (pCode === 'auth/popup-blocked' || pCode === 'auth/popup-cancelled') {
          const { signInWithRedirect } = await import('firebase/auth')
          await signInWithRedirect(auth, googleProvider)
          return // redirect flow — page will reload
        }
        if (pCode === 'auth/popup-closed-by-user' || pCode === 'auth/cancelled-popup-request') {
          setGoogleLoading(false); return
        }
        // Show real error message for debugging
        const msg = (popupErr as { message?: string }).message || String(popupErr)
        // Common fix: authDomain must include this Vercel URL in Firebase Console
        if (pCode === 'auth/unauthorized-domain') {
          toast.error('This domain is not authorized in Firebase. Add it in Firebase Console → Auth → Authorized Domains.')
        } else {
          toast.error(`Google sign-in error: ${pCode || msg}`)
        }
        setGoogleLoading(false); return
      }

      if (!cred) { setGoogleLoading(false); return }

      const token = await cred.user.getIdToken()
      await setSessionCookie(token)

      // Create Firestore user doc on first login
      try {
        const { doc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore')
        const uRef  = doc(db, 'users', cred.user.uid)
        const uSnap = await getDoc(uRef)
        if (!uSnap.exists()) {
          await setDoc(uRef, {
            uid:     cred.user.uid,
            name:    cred.user.displayName || '',
            email:   cred.user.email || '',
            avatar:  cred.user.photoURL  || '',
            phone:   '',
            company: '',
            role:    'client',
            isActive:   true,
            isVerified: cred.user.emailVerified,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      } catch (firestoreErr) {
        console.warn('Firestore user doc error (non-fatal):', firestoreErr)
      }

      toast.success(`Welcome, ${cred.user.displayName?.split(' ')[0] || 'back'}! 👋`)
      router.push(redirect)
    } catch (err: unknown) {
      const code = (err as { code?: string }).code
      const msg  = (err as { message?: string }).message || ''
      console.error('Google login error:', code, msg)
      if (code === 'auth/unauthorized-domain') {
        toast.error('Domain not authorized. Please add this domain in Firebase Console → Auth → Authorized Domains.')
      } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        toast.error(`Sign-in failed: ${code || msg || 'Unknown error'}`)
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  // Handle redirect result (after signInWithRedirect returns)
  useEffect(() => {
    const checkRedirectResult = async () => {
      try {
        const { getRedirectResult } = await import('firebase/auth')
        const result = await getRedirectResult(auth)
        if (result?.user) {
          const token = await result.user.getIdToken()
          await setSessionCookie(token)
          toast.success(`Welcome, ${result.user.displayName?.split(' ')[0] || 'back'}! 👋`)
          router.push(redirect)
        }
      } catch (e: unknown) {
        const code = (e as { code?: string }).code
        if (code && code !== 'auth/no-auth-event') {
          toast.error(`Sign-in failed: ${code}`)
        }
      }
    }
    checkRedirectResult()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault()
    if (!email) { toast.error('Enter your email address first.'); return }
    setResetLoading(true)
    try { await sendPasswordResetEmail(auth, email); setResetSent(true); toast.success('Password reset email sent!') }
    catch { toast.error('Could not send reset email. Check the address.') }
    finally { setResetLoading(false) }
  }

  const Spinner = ({ color = 'rgba(255,255,255,0.3)', topColor = '#fff' }) => (
    <span style={{ width: '1rem', height: '1rem', border: `2px solid ${color}`, borderTopColor: topColor, borderRadius: '50%', display: 'inline-block', animation: 'ld-spin 0.7s linear infinite' }} />
  )

  return (
    <div style={{ minHeight: '100svh', display: 'grid', gridTemplateColumns: '1fr', background: '#0A0A14', overflow: 'hidden', position: 'relative' }}>
      {/* Dot grid */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.14) 1px,transparent 1px)', backgroundSize: '32px 32px', opacity: 0.5, pointerEvents: 'none' }} />
      {/* Gradient orbs */}
      <GradientOrb color="radial-gradient(circle,rgba(108,99,255,0.25) 0%,transparent 65%)" style={{ top: '-20rem', left: '-15rem', width: '55rem', height: '55rem' }} delay={0} />
      <GradientOrb color="radial-gradient(circle,rgba(255,101,132,0.18) 0%,transparent 65%)" style={{ bottom: '-18rem', right: '-12rem', width: '48rem', height: '48rem' }} delay={5} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', minHeight: '100svh', position: 'relative', zIndex: 10 }} className="ld-login-grid">

        {/* ━━━ LEFT BRAND PANEL ━━━ */}
        <div className="ld-left-panel" style={{ display: 'none', flexDirection: 'column', justifyContent: 'flex-start', gap: '2rem', padding: '2.5rem 3rem', overflowY: 'auto', background: 'rgba(12,12,22,0.6)', backdropFilter: 'blur(8px)', borderRight: '1px solid rgba(255,255,255,0.06)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: '28rem', height: '28rem', background: 'radial-gradient(ellipse,rgba(108,99,255,0.12),transparent 70%)', pointerEvents: 'none' }} />
          {/* Logo */}
          <motion.div initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.45 }}>
            <Link href="/" style={{ display:'inline-flex', alignItems:'center', gap:'0.75rem', textDecoration:'none' }}>
              <div style={{ width:'2.5rem', height:'2.5rem', borderRadius:'12px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 24px rgba(108,99,255,0.5)', flexShrink:0 }}>
                <Zap size={18} color="white" fill="white" />
              </div>
              <span style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.25rem', color:'#F1F1F1' }}>
                Locky<span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Dev</span>
              </span>
            </Link>
          </motion.div>
          {/* Center */}
          <div style={{ position:'relative', zIndex:2 }}>
            <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5, delay:0.15 }} style={{ marginBottom:0 }}>
              <p style={{ fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#6C63FF', display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem' }}>
                <span style={{ display:'block', width:'24px', height:'2px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius:'999px' }} />
                Client Portal
              </p>
              <h2 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'clamp(2rem,3.5vw,2.75rem)', lineHeight:1.1, letterSpacing:'-0.03em', color:'#F1F1F1', margin:'0 0 1.25rem' }}>
                Track your projects,<br />
                <span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>all in one place.</span>
              </h2>
              <p style={{ color:'#8B8FA8', fontSize:'0.9375rem', lineHeight:1.75, maxWidth:'26rem', marginBottom:0 }}>Access your orders, track milestones, download invoices, and communicate with the team — all from your personal dashboard.</p>
            </motion.div>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3, duration:0.5 }} style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
              {[
                { text: 'Real-time project milestone tracking', color: '#6C63FF' },
                { text: 'Secure file sharing & downloads',      color: '#FF6584' },
                { text: 'Live order status & invoice history',  color: '#10B981' },
                { text: 'Direct chat with the dev team',        color: '#F59E0B' },
              ].map(({ text, color }, i) => (
                <motion.div key={text} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.5+i*0.1, duration:0.4 }} style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                  <div style={{ width:'1.5rem', height:'1.5rem', borderRadius:'50%', background:`${color}18`, border:`1px solid ${color}35`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <CheckCircle2 size={11} style={{ color }} />
                  </div>
                  <span style={{ color:'#8B8FA8', fontSize:'0.875rem' }}>{text}</span>
                </motion.div>
              ))}
            </motion.div>
            <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4, duration:0.5 }} style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
              <MiniStat value="50+"  label="Projects" color="#6C63FF" />
              <MiniStat value="30+"  label="Clients"  color="#FF6584" />
              <MiniStat value="4.9★" label="Rating"   color="#F59E0B" />
            </motion.div>
          </div>
          {/* Testimonial */}
          <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5, duration:0.5 }}
            style={{ marginTop:'auto', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'16px', padding:'1.25rem 1.5rem', position:'relative', zIndex:2 }}>
            <div style={{ position:'absolute', top:'-0.75rem', left:'1.25rem', width:'1.75rem', height:'1.75rem', borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', color:'#fff', fontWeight:800, lineHeight:1 }}>"</div>
            <p style={{ color:'#8B8FA8', fontSize:'0.8125rem', lineHeight:1.7, margin:'0 0 0.875rem', fontStyle:'italic' }}>LockyDev built our entire e-commerce platform in 3 weeks. The quality is exceptional and the dashboard makes it so easy to track everything.</p>
            <div style={{ display:'flex', alignItems:'center', gap:'0.625rem' }}>
              <div style={{ width:'2rem', height:'2rem', borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', fontWeight:700, color:'#fff', flexShrink:0 }}>PR</div>
              <div>
                <p style={{ margin:0, fontSize:'0.8125rem', fontWeight:600, color:'#F1F1F1' }}>Priya Rao</p>
                <p style={{ margin:0, fontSize:'0.7rem', color:'#4A4D6A' }}>Founder, ShopNexa</p>
              </div>
              <div style={{ marginLeft:'auto', display:'flex', gap:'2px' }}>
                {[1,2,3,4,5].map(i => <Star key={i} size={11} style={{ color:'#F59E0B', fill:'#F59E0B' }} />)}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ━━━ RIGHT FORM PANEL ━━━ */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'2rem 1.5rem', minHeight:'100svh', position:'relative' }}>
          <motion.div variants={fadeUp} initial="hidden" animate="visible" style={{ width:'100%', maxWidth:'26rem' }}>

            {/* Mobile-only logo */}
            <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', justifyContent:'center', marginBottom:'2rem' }} className="ld-mobile-logo">
              <Link href="/" style={{ display:'inline-flex', alignItems:'center', gap:'0.625rem', textDecoration:'none' }}>
                <div style={{ width:'2.25rem', height:'2.25rem', borderRadius:'10px', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 20px rgba(108,99,255,0.45)' }}>
                  <Zap size={16} color="white" fill="white" />
                </div>
                <span style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.125rem', color:'#F1F1F1' }}>
                  Locky<span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Dev</span>
                </span>
              </Link>
            </motion.div>

            {/* Card */}
            <div style={{ background:'rgba(26,26,46,0.75)', backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'24px', overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(108,99,255,0.08)', position:'relative' }}>
              {/* Top gradient line */}
              <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg,#6C63FF,#FF6584,#6C63FF)', backgroundSize:'200% 100%', animation:'ld-gradient 4s ease infinite' }} />

              <AnimatePresence mode="wait">
                {resetMode ? (
                  /* ── RESET MODE ── */
                  <motion.div key="reset" initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-30 }} transition={{ duration:0.25 }} style={{ padding:'2.5rem 2rem' }}>
                    <button onClick={() => { setResetMode(false); setResetSent(false) }}
                      style={{ display:'flex', alignItems:'center', gap:'0.375rem', color:'#8B8FA8', fontSize:'0.8125rem', fontWeight:500, background:'none', border:'none', cursor:'pointer', padding:'0.25rem 0', marginBottom:'1.75rem', transition:'color 0.2s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#F1F1F1' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B8FA8' }}>
                      <ArrowLeft size={14} /> Back to sign in
                    </button>
                    {resetSent ? (
                      <div style={{ textAlign:'center', padding:'1rem 0' }}>
                        <motion.div initial={{ scale:0, rotate:-30 }} animate={{ scale:1, rotate:0 }} transition={{ type:'spring', stiffness:200, damping:12 }}
                          style={{ width:'4rem', height:'4rem', borderRadius:'50%', background:'rgba(16,185,129,0.12)', border:'2px solid rgba(16,185,129,0.35)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.25rem' }}>
                          <CheckCircle2 size={24} style={{ color:'#10B981' }} />
                        </motion.div>
                        <h3 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'1.125rem', color:'#F1F1F1', marginBottom:'0.5rem' }}>Check your inbox</h3>
                        <p style={{ color:'#8B8FA8', fontSize:'0.875rem', lineHeight:1.65 }}>We&apos;ve sent a password reset link to <strong style={{ color:'#F1F1F1' }}>{email}</strong></p>
                      </div>
                    ) : (
                      <>
                        <div style={{ marginBottom:'1.75rem' }}>
                          <div style={{ width:'3rem', height:'3rem', borderRadius:'14px', background:'rgba(108,99,255,0.12)', border:'1px solid rgba(108,99,255,0.25)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}>
                            <Lock size={18} style={{ color:'#6C63FF' }} />
                          </div>
                          <h2 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:700, fontSize:'1.375rem', color:'#F1F1F1', marginBottom:'0.375rem' }}>Reset your password</h2>
                          <p style={{ color:'#8B8FA8', fontSize:'0.875rem' }}>Enter your email and we&apos;ll send a reset link.</p>
                        </div>
                        <form onSubmit={handleForgotPassword} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                          <div>
                            <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8B8FA8', marginBottom:'0.5rem' }}>Email address</label>
                            <div style={{ position:'relative' }}>
                              <Mail size={15} style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color: focusedField==='email' ? '#6C63FF' : '#4A4D6A', pointerEvents:'none', transition:'color 0.2s' }} />
                              <input type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)} placeholder="your@email.com" className="input-field" style={{ paddingLeft:'2.5rem' }} required />
                            </div>
                          </div>
                          <button type="submit" disabled={resetLoading} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', gap:'0.5rem' }}>
                            {resetLoading ? <Spinner /> : <ArrowRight size={15} />}
                            {resetLoading ? 'Sending…' : 'Send reset link'}
                          </button>
                        </form>
                      </>
                    )}
                  </motion.div>
                ) : (
                  /* ── SIGN-IN MODE ── */
                  <motion.div key="login" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0, x:-30 }} transition={{ duration:0.25 }} style={{ padding:'2.5rem 2rem' }}>
                    {/* Header */}
                    <div style={{ marginBottom:'2rem' }}>
                      <h1 style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:800, fontSize:'1.625rem', letterSpacing:'-0.02em', color:'#F1F1F1', marginBottom:'0.375rem', lineHeight:1.2 }}>Welcome back</h1>
                      <p style={{ color:'#8B8FA8', fontSize:'0.875rem' }}>Sign in to your client dashboard</p>
                    </div>

                    {/* Google button */}
                    <button onClick={handleGoogleLogin} disabled={googleLoading}
                      style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.625rem', padding:'0.75rem 1.5rem', borderRadius:'12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', color:'#F1F1F1', fontSize:'0.9375rem', fontWeight:600, fontFamily:'var(--font-jakarta,sans-serif)', cursor:'pointer', transition:'all 0.2s', marginBottom:'1.5rem' }}
                      onMouseEnter={e => { const b=e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.08)'; b.style.borderColor='rgba(255,255,255,0.18)'; b.style.transform='translateY(-1px)' }}
                      onMouseLeave={e => { const b=e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.04)'; b.style.borderColor='rgba(255,255,255,0.1)'; b.style.transform='translateY(0)' }}>
                      {googleLoading ? <Spinner color="rgba(108,99,255,0.3)" topColor="#6C63FF" /> : (
                        <svg viewBox="0 0 24 24" width="18" height="18" style={{ flexShrink:0 }}>
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                      )}
                      Continue with Google
                    </button>

                    {/* Divider */}
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                      <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.07)' }} />
                      <span style={{ fontSize:'0.75rem', color:'#4A4D6A', fontWeight:500 }}>or sign in with email</span>
                      <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.07)' }} />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleEmailLogin} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                      {/* Email field */}
                      <div>
                        <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8B8FA8', marginBottom:'0.5rem' }}>Email</label>
                        <div style={{ position:'relative' }}>
                          <Mail size={15} style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color: focusedField==='email' ? '#6C63FF' : '#4A4D6A', pointerEvents:'none', transition:'color 0.2s' }} />
                          <input type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)} placeholder="your@email.com" className="input-field" style={{ paddingLeft:'2.5rem' }} required autoComplete="email" />
                        </div>
                      </div>
                      {/* Password field */}
                      <div>
                        <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8B8FA8', marginBottom:'0.5rem' }}>Password</label>
                        <div style={{ position:'relative' }}>
                          <Lock size={15} style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color: focusedField==='password' ? '#6C63FF' : '#4A4D6A', pointerEvents:'none', transition:'color 0.2s' }} />
                          <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} placeholder="••••••••" className="input-field" style={{ paddingLeft:'2.5rem', paddingRight:'2.75rem' }} required autoComplete="current-password" />
                          <button type="button" onClick={() => setShow(v => !v)}
                            style={{ position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#4A4D6A', display:'flex', alignItems:'center', padding:'0.25rem', transition:'color 0.2s', borderRadius:'4px' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B8FA8' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#4A4D6A' }}
                            aria-label={show ? 'Hide password' : 'Show password'}>
                            {show ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                        <PasswordStrength password={show ? password : ''} />
                      </div>
                      {/* Forgot password */}
                      <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'-0.25rem' }}>
                        <button type="button" onClick={() => setResetMode(true)}
                          style={{ background:'none', border:'none', cursor:'pointer', fontSize:'0.8125rem', color:'#8B8FA8', fontWeight:500, padding:'0.125rem 0', transition:'color 0.2s' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6C63FF' }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B8FA8' }}>
                          Forgot password?
                        </button>
                      </div>
                      {/* Submit */}
                      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', gap:'0.5rem', marginTop:'0.25rem', fontSize:'0.9375rem', padding:'0.875rem 1.75rem' }}>
                        {loading ? <Spinner /> : <LogIn size={15} />}
                        {loading ? 'Signing in…' : 'Sign In'}
                      </button>
                    </form>

                    {/* Security badge */}
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', marginTop:'1.5rem', padding:'0.625rem 1rem', borderRadius:'10px', background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.15)' }}>
                      <Shield size={12} style={{ color:'#10B981' }} />
                      <span style={{ fontSize:'0.7rem', color:'#8B8FA8', fontWeight:500 }}>Protected by Firebase Authentication</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Register link */}
            <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.6 }} style={{ textAlign:'center', fontSize:'0.875rem', color:'#8B8FA8', marginTop:'1.5rem' }}>
              Don&apos;t have an account?{' '}
              <Link href="/register" style={{ color:'#6C63FF', fontWeight:600, textDecoration:'none', transition:'color 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#8B85FF' }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#6C63FF' }}>
                Create account <ArrowRight size={13} style={{ display:'inline', verticalAlign:'middle' }} />
              </Link>
            </motion.p>
            {/* Back to home */}
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.7 }} style={{ textAlign:'center', marginTop:'1rem' }}>
              <Link href="/" style={{ display:'inline-flex', alignItems:'center', gap:'0.375rem', fontSize:'0.8125rem', color:'#4A4D6A', textDecoration:'none', transition:'color 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#8B8FA8' }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#4A4D6A' }}>
                <ArrowLeft size={13} /> Back to website
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes ld-spin { to { transform: rotate(360deg); } }
        @keyframes ld-gradient { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @media (min-width: 1024px) {
          .ld-login-grid { grid-template-columns: 1fr 1fr !important; }
          .ld-left-panel { display: flex !important; }
          .ld-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100svh', background: '#0A0A14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid rgba(108,99,255,0.2)', borderTopColor: '#6C63FF', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      </div>
    }>
      <LoginPageInner />
    </Suspense>
  )
}
