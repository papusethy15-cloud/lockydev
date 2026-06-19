'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import {
  UserPlus, Eye, EyeOff, Zap, ArrowRight, ArrowLeft,
  CheckCircle2, User, Mail, Phone, Building2, Lock, ShieldCheck,
} from 'lucide-react'
import { fadeUp } from '@/lib/animations'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store'

// ── Password strength ────────────────────────────────────────────────────────
function getStrength(pw: string) {
  let s = 0
  if (pw.length >= 8)            s++
  if (/[A-Z]/.test(pw))         s++
  if (/[0-9]/.test(pw))         s++
  if (/[^A-Za-z0-9]/.test(pw))  s++
  return s
}
const STR_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']
const STR_COLORS = ['', '#EF4444', '#F59E0B', '#3B82F6', '#10B981']

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const s = getStrength(password)
  return (
    <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.375rem', alignItems: 'center' }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i} style={{ flex: 1, height: '3px', borderRadius: '999px', background: i <= s ? STR_COLORS[s] : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />
      ))}
      <span style={{ fontSize: '0.7rem', color: STR_COLORS[s], fontWeight: 600, marginLeft: '0.5rem', minWidth: '3rem' }}>{STR_LABELS[s]}</span>
    </div>
  )
}

// ── Animated step dot ────────────────────────────────────────────────────────
function StepDot({ n, active, done }: { n: number; active: boolean; done: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.375rem' }}>
      <div style={{
        width: '2rem', height: '2rem', borderRadius: '50%',
        background: done ? 'linear-gradient(135deg,#6C63FF,#FF6584)' : active ? 'rgba(108,99,255,0.15)' : 'rgba(255,255,255,0.04)',
        border: done ? 'none' : active ? '2px solid #6C63FF' : '1px solid rgba(255,255,255,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.3s',
        fontSize: '0.75rem', fontWeight: 700,
        color: done ? '#fff' : active ? '#6C63FF' : '#4A4D6A',
      }}>
        {done ? <CheckCircle2 size={14} style={{ color: '#fff' }} /> : n}
      </div>
    </div>
  )
}

// ── Step progress bar ────────────────────────────────────────────────────────
function StepBar({ step }: { step: number }) {
  const labels = ['Personal', 'Security', 'Done']
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
      {labels.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < labels.length - 1 ? 1 : 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
            <StepDot n={i + 1} active={step === i + 1} done={step > i + 1} />
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: step >= i + 1 ? '#6C63FF' : '#4A4D6A', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</span>
          </div>
          {i < labels.length - 1 && (
            <div style={{ flex: 1, height: '1px', background: step > i + 1 ? 'linear-gradient(90deg,#6C63FF,#FF6584)' : 'rgba(255,255,255,0.08)', margin: '0 0.5rem', marginBottom: '1.2rem', transition: 'background 0.4s' }} />
          )}
        </div>
      ))}
    </div>
  )
}

// ── Input field wrapper ──────────────────────────────────────────────────────
function Field({
  label, icon, required, error, children,
}: {
  label: string; icon: React.ReactNode; required?: boolean; error?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8B8FA8', marginBottom: '0.5rem' }}>
        {icon}{label}{required && <span style={{ color: '#FF6584', marginLeft: '1px' }}>*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ fontSize: '0.7rem', color: '#EF4444', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            ⚠ {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return <span style={{ width: '1rem', height: '1rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'reg-spin 0.7s linear infinite' }} />
}

// ── GradientOrb ──────────────────────────────────────────────────────────────
function GradientOrb({ style, color, delay = 0 }: { style: React.CSSProperties; color: string; delay?: number }) {
  return (
    <motion.div
      animate={{ scale: [1, 1.07, 0.96, 1], rotate: [0, 6, -3, 0] }}
      transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay }}
      style={{ position: 'absolute', borderRadius: '50%', background: color, pointerEvents: 'none', ...style }}
    />
  )
}

// ── Left panel benefit item ───────────────────────────────────────────────────
function Benefit({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) {
  return (
    <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
      <div style={{ width: '2.25rem', height: '2.25rem', borderRadius: '10px', background: `${color}15`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.1rem' }}>
        {icon}
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: '#F1F1F1', marginBottom: '0.2rem' }}>{title}</p>
        <p style={{ margin: 0, fontSize: '0.78rem', color: '#8B8FA8', lineHeight: 1.55 }}>{desc}</p>
      </div>
    </div>
  )
}

// ── Main Register Page ───────────────────────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter()
  const { user: authUser, loading: authLoading } = useAuthStore()

  // Redirect already-logged-in users away from register page
  useEffect(() => {
    if (!authLoading && authUser) router.replace('/dashboard')
  }, [authUser, authLoading, router])
  const [step, setStep] = useState(1)

  // Form state
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [phone,    setPhone]    = useState('')
  const [company,  setCompany]  = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [showCf,   setShowCf]   = useState(false)
  const [agreed,   setAgreed]   = useState(false)
  const [loading,  setLoading]  = useState(false)

  // Per-field errors
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [focused, setFocused] = useState<string | null>(null)

  function setErr(k: string, v: string) { setErrors(e => ({ ...e, [k]: v })) }
  function clearErr(k: string) { setErrors(e => { const n = { ...e }; delete n[k]; return n }) }

  // ── Step 1 validation & advance ────────────────────────────────────────────
  function goStep2() {
    const errs: Record<string, string> = {}
    if (!name.trim())     errs.name  = 'Full name is required.'
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address.'
    if (!phone.trim() || phone.trim().length < 7)      errs.phone = 'Enter a valid phone number.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setStep(2)
  }

  // ── Final submit ────────────────────────────────────────────────────────────
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!agreed) { toast.error('Please accept the Terms of Service.'); return }
    if (getStrength(password) < 2) errs.password = 'Password is too weak (min 8 chars, mix letters & numbers).'
    if (password !== confirm)       errs.confirm  = 'Passwords do not match.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      await sendEmailVerification(cred.user)
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name, email, phone,
        company: company || '',
        role: 'client', isActive: true, isVerified: false,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      })
      const token = await cred.user.getIdToken()
      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      })
      setStep(3)
      toast.success('Account created! Please verify your email.')
    } catch (err: unknown) {
      const code = (err as { code?: string }).code
      const msg = code === 'auth/email-already-in-use' ? 'An account with this email already exists.'
        : code === 'auth/weak-password' ? 'Password is too weak. Use at least 8 characters.'
        : 'Registration failed. Please try again.'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  const inputStyle = (key: string): React.CSSProperties => ({
    paddingLeft: '2.5rem',
    borderColor: errors[key] ? '#EF4444' : focused === key ? '#6C63FF' : undefined,
    boxShadow: errors[key] ? '0 0 0 3px rgba(239,68,68,0.12)' : focused === key ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined,
  })
  const iconColor = (key: string) => focused === key ? '#6C63FF' : errors[key] ? '#EF4444' : '#4A4D6A'
  const iconStyle = (key: string): React.CSSProperties => ({
    position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)',
    color: iconColor(key), pointerEvents: 'none', transition: 'color 0.2s',
  })

  return (
    <div style={{ minHeight: '100svh', background: '#0A0A14', overflow: 'hidden', position: 'relative' }}>
      {/* BG */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.14) 1px,transparent 1px)', backgroundSize: '32px 32px', opacity: 0.45, pointerEvents: 'none' }} />
      <GradientOrb color="radial-gradient(circle,rgba(108,99,255,0.22) 0%,transparent 65%)" style={{ top: '-18rem', left: '-12rem', width: '50rem', height: '50rem' }} delay={0} />
      <GradientOrb color="radial-gradient(circle,rgba(255,101,132,0.16) 0%,transparent 65%)" style={{ bottom: '-15rem', right: '-10rem', width: '44rem', height: '44rem' }} delay={6} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', minHeight: '100svh', position: 'relative', zIndex: 10 }} className="reg-grid">

        {/* ━━━ LEFT BRAND PANEL ━━━ */}
        <div className="reg-left" style={{ display: 'none', flexDirection: 'column', justifyContent: 'flex-start', gap: '2.25rem', padding: '2.5rem 3rem', overflowY: 'auto', background: 'rgba(12,12,22,0.6)', backdropFilter: 'blur(8px)', borderRight: '1px solid rgba(255,255,255,0.06)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%,-50%)', width: '24rem', height: '24rem', background: 'radial-gradient(ellipse,rgba(255,101,132,0.08),transparent 70%)', pointerEvents: 'none' }} />

          {/* Logo */}
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(108,99,255,0.5)', flexShrink: 0 }}>
                <Zap size={18} color="white" fill="white" />
              </div>
              <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.25rem', color: '#F1F1F1' }}>
                Locky<span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Dev</span>
              </span>
            </Link>
          </motion.div>

          {/* Headline */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#FF6584', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ display: 'block', width: '24px', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
              Get Started Free
            </p>
            <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.5rem)', lineHeight: 1.12, letterSpacing: '-0.03em', color: '#F1F1F1', margin: '0 0 1rem' }}>
              Your project portal,<br />
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>ready in seconds.</span>
            </h2>
            <p style={{ color: '#8B8FA8', fontSize: '0.9375rem', lineHeight: 1.75, maxWidth: '26rem', margin: 0 }}>
              Join 30+ businesses who manage their digital projects with LockyDev. Create your free account and get started today.
            </p>
          </motion.div>

          {/* Benefits */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Benefit
              icon={<ShieldCheck size={14} style={{ color: '#10B981' }} />}
              title="Secure & private"
              desc="Firebase Auth with email verification. Your data stays yours."
              color="#10B981"
            />
            <Benefit
              icon={<CheckCircle2 size={14} style={{ color: '#6C63FF' }} />}
              title="Instant dashboard access"
              desc="Track orders, milestones and invoices from the moment you sign up."
              color="#6C63FF"
            />
            <Benefit
              icon={<Phone size={14} style={{ color: '#FF6584' }} />}
              title="Direct team communication"
              desc="Real-time chat and file sharing for every project."
              color="#FF6584"
            />
          </motion.div>

          {/* Process steps */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.5 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#4A4D6A', marginBottom: '1rem' }}>How it works</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { n: '01', title: 'Create account',      desc: 'Fill in your details — takes 60 seconds' },
                { n: '02', title: 'Verify your email',   desc: 'Check your inbox for a verification link' },
                { n: '03', title: 'Browse & purchase',   desc: 'Choose a package and start your project' },
              ].map(({ n, title, desc }) => (
                <div key={n} style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                  <div style={{ width: '1.75rem', height: '1.75rem', borderRadius: '8px', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.65rem', fontWeight: 800, color: '#6C63FF' }}>{n}</div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8125rem', fontWeight: 600, color: '#F1F1F1' }}>{title}</p>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#8B8FA8' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Trust strip */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.5 }}
            style={{ marginTop: 'auto', padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {['SK', 'PR', 'AR', 'MN'].map((init, i) => (
                <div key={i} style={{ width: '1.75rem', height: '1.75rem', borderRadius: '50%', background: `linear-gradient(135deg,${['#6C63FF','#FF6584','#10B981','#F59E0B'][i]},${['#4B44CC','#CC4D67','#0D9F6A','#D97706'][i]})`, border: '2px solid #0A0A14', marginLeft: i > 0 ? '-0.5rem' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700, color: '#fff', flexShrink: 0, zIndex: 4 - i }}>
                  {init}
                </div>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#8B8FA8', lineHeight: 1.5 }}>
              <strong style={{ color: '#F1F1F1' }}>30+ clients</strong> already managing projects on LockyDev
            </p>
          </motion.div>
        </div>

        {/* ━━━ RIGHT FORM PANEL ━━━ */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.5rem', minHeight: '100svh', position: 'relative' }}>
          <motion.div variants={fadeUp} initial="hidden" animate="visible" style={{ width: '100%', maxWidth: '27rem' }}>

            {/* Mobile logo */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }} className="reg-mobile-logo">
              <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
                <div style={{ width: '2.25rem', height: '2.25rem', borderRadius: '10px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(108,99,255,0.45)' }}>
                  <Zap size={16} color="white" fill="white" />
                </div>
                <span style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.125rem', color: '#F1F1F1' }}>
                  Locky<span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Dev</span>
                </span>
              </Link>
            </motion.div>

            {/* Card */}
            <div style={{ background: 'rgba(26,26,46,0.78)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(108,99,255,0.07)' }}>
              {/* Gradient top line */}
              <div style={{ height: '2px', background: 'linear-gradient(90deg,#FF6584,#6C63FF,#FF6584)', backgroundSize: '200% 100%', animation: 'reg-gradient 4s ease infinite' }} />

              <div style={{ padding: '2rem 2rem 2.25rem' }}>
                <AnimatePresence mode="wait">

                  {/* ── STEP 1: PERSONAL INFO ── */}
                  {step === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
                      <div style={{ marginBottom: '1.75rem' }}>
                        <StepBar step={1} />
                        <h1 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.02em', color: '#F1F1F1', marginBottom: '0.3rem', lineHeight: 1.2 }}>Create your account</h1>
                        <p style={{ color: '#8B8FA8', fontSize: '0.875rem' }}>Tell us a bit about yourself to get started.</p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Name + Phone */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                          <Field label="Full Name" icon={<User size={10} />} required error={errors.name}>
                            <div style={{ position: 'relative' }}>
                              <User size={14} style={iconStyle('name')} />
                              <input value={name} onChange={e => { setName(e.target.value); clearErr('name') }}
                                onFocus={() => setFocused('name')} onBlur={() => setFocused(null)}
                                placeholder="Your name" className="input-field" style={inputStyle('name')} required />
                            </div>
                          </Field>
                          <Field label="Phone" icon={<Phone size={10} />} required error={errors.phone}>
                            <div style={{ position: 'relative' }}>
                              <Phone size={14} style={iconStyle('phone')} />
                              <input type="tel" value={phone} onChange={e => { setPhone(e.target.value); clearErr('phone') }}
                                onFocus={() => setFocused('phone')} onBlur={() => setFocused(null)}
                                placeholder="+91 XXXXX" className="input-field" style={inputStyle('phone')} required />
                            </div>
                          </Field>
                        </div>

                        {/* Email */}
                        <Field label="Email Address" icon={<Mail size={10} />} required error={errors.email}>
                          <div style={{ position: 'relative' }}>
                            <Mail size={14} style={iconStyle('email')} />
                            <input type="email" value={email} onChange={e => { setEmail(e.target.value); clearErr('email') }}
                              onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                              placeholder="your@email.com" className="input-field" style={inputStyle('email')} required autoComplete="email" />
                          </div>
                        </Field>

                        {/* Company (optional) */}
                        <Field label="Company" icon={<Building2 size={10} />}>
                          <div style={{ position: 'relative' }}>
                            <Building2 size={14} style={iconStyle('company')} />
                            <input value={company} onChange={e => setCompany(e.target.value)}
                              onFocus={() => setFocused('company')} onBlur={() => setFocused(null)}
                              placeholder="Company name (optional)"
                              className="input-field"
                              style={{ paddingLeft: '2.5rem', borderColor: focused === 'company' ? '#6C63FF' : undefined, boxShadow: focused === 'company' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }} />
                          </div>
                        </Field>

                        {/* Continue button */}
                        <button type="button" onClick={goStep2} className="btn btn-primary"
                          style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem', padding: '0.875rem 1.75rem', fontSize: '0.9375rem' }}>
                          Continue <ArrowRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ── STEP 2: PASSWORD & TERMS ── */}
                  {step === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
                      <div style={{ marginBottom: '1.75rem' }}>
                        <StepBar step={2} />
                        <h1 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.02em', color: '#F1F1F1', marginBottom: '0.3rem', lineHeight: 1.2 }}>Secure your account</h1>
                        <p style={{ color: '#8B8FA8', fontSize: '0.875rem' }}>Choose a strong password for <strong style={{ color: '#F1F1F1' }}>{email}</strong></p>
                      </div>

                      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Password */}
                        <Field label="Password" icon={<Lock size={10} />} required error={errors.password}>
                          <div style={{ position: 'relative' }}>
                            <Lock size={14} style={iconStyle('password')} />
                            <input type={showPw ? 'text' : 'password'} value={password}
                              onChange={e => { setPassword(e.target.value); clearErr('password') }}
                              onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
                              placeholder="Min 8 characters" className="input-field"
                              style={{ ...inputStyle('password'), paddingRight: '2.75rem' }} required />
                            <button type="button" onClick={() => setShowPw(v => !v)}
                              style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4A4D6A', display: 'flex', alignItems: 'center', padding: '0.25rem', transition: 'color 0.2s', borderRadius: '4px' }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B8FA8' }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#4A4D6A' }}>
                              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                          <PasswordStrength password={password} />
                        </Field>

                        {/* Confirm password */}
                        <Field label="Confirm Password" icon={<Lock size={10} />} required error={errors.confirm}>
                          <div style={{ position: 'relative' }}>
                            <Lock size={14} style={iconStyle('confirm')} />
                            <input type={showCf ? 'text' : 'password'} value={confirm}
                              onChange={e => { setConfirm(e.target.value); clearErr('confirm') }}
                              onFocus={() => setFocused('confirm')} onBlur={() => setFocused(null)}
                              placeholder="Repeat password" className="input-field"
                              style={{ ...inputStyle('confirm'), paddingRight: '2.75rem' }} required />
                            <button type="button" onClick={() => setShowCf(v => !v)}
                              style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4A4D6A', display: 'flex', alignItems: 'center', padding: '0.25rem', transition: 'color 0.2s', borderRadius: '4px' }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B8FA8' }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#4A4D6A' }}>
                              {showCf ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                          {/* Match indicator */}
                          {confirm && password && (
                            <p style={{ fontSize: '0.7rem', marginTop: '0.25rem', color: confirm === password ? '#10B981' : '#EF4444', fontWeight: 600 }}>
                              {confirm === password ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </p>
                          )}
                        </Field>

                        {/* Terms */}
                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer', padding: '0.875rem 1rem', background: 'rgba(255,255,255,0.03)', border: `1px solid ${agreed ? 'rgba(108,99,255,0.3)' : 'rgba(255,255,255,0.07)'}`, borderRadius: '12px', transition: 'border-color 0.2s' }}>
                          <div style={{ position: 'relative', marginTop: '0.1rem', flexShrink: 0 }}>
                            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
                              style={{ position: 'absolute', opacity: 0, width: '1.125rem', height: '1.125rem', cursor: 'pointer' }} />
                            <div style={{ width: '1.125rem', height: '1.125rem', borderRadius: '5px', background: agreed ? 'linear-gradient(135deg,#6C63FF,#FF6584)' : 'rgba(255,255,255,0.04)', border: agreed ? 'none' : '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                              {agreed && <CheckCircle2 size={10} style={{ color: '#fff' }} />}
                            </div>
                          </div>
                          <span style={{ fontSize: '0.8125rem', color: '#8B8FA8', lineHeight: 1.6 }}>
                            I agree to the{' '}
                            <Link href="/terms" style={{ color: '#6C63FF', fontWeight: 600, textDecoration: 'none' }} onClick={e => e.stopPropagation()}>Terms of Service</Link>
                            {' '}and{' '}
                            <Link href="/privacy" style={{ color: '#6C63FF', fontWeight: 600, textDecoration: 'none' }} onClick={e => e.stopPropagation()}>Privacy Policy</Link>
                          </span>
                        </label>

                        {/* Buttons */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.625rem', marginTop: '0.25rem' }}>
                          <button type="button" onClick={() => setStep(1)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.875rem 1.25rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#8B8FA8', fontSize: '0.875rem', fontWeight: 600, fontFamily: 'var(--font-jakarta,sans-serif)', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
                            onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.08)'; b.style.color = '#F1F1F1' }}
                            onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.04)'; b.style.color = '#8B8FA8' }}>
                            <ArrowLeft size={14} /> Back
                          </button>
                          <button type="submit" disabled={loading} className="btn btn-primary"
                            style={{ justifyContent: 'center', gap: '0.5rem', padding: '0.875rem', fontSize: '0.9375rem' }}>
                            {loading ? <Spinner /> : <UserPlus size={15} />}
                            {loading ? 'Creating…' : 'Create Account'}
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {/* ── STEP 3: SUCCESS ── */}
                  {step === 3 && (
                    <motion.div key="step3" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}
                      style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                      <StepBar step={4} />
                      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.1 }}
                        style={{ width: '5rem', height: '5rem', borderRadius: '50%', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 0 40px rgba(108,99,255,0.4)' }}>
                        <CheckCircle2 size={28} style={{ color: '#fff' }} />
                      </motion.div>
                      <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.5rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>Account created!</h2>
                      <p style={{ color: '#8B8FA8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: '0.875rem' }}>
                        Welcome aboard, <strong style={{ color: '#F1F1F1' }}>{name}</strong>! We&apos;ve sent a verification link to <strong style={{ color: '#F1F1F1' }}>{email}</strong>. Please verify your email to unlock all features.
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.625rem 1rem', borderRadius: '10px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '1.75rem' }}>
                        <span style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 500 }}>⚠ Check your inbox and click the verification link before signing in.</span>
                      </div>
                      <button onClick={() => router.push('/dashboard')} className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', fontSize: '0.9375rem', padding: '0.875rem' }}>
                        Go to Dashboard <ArrowRight size={15} />
                      </button>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </div>

            {/* Sign-in link */}
            {step < 3 && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ textAlign: 'center', fontSize: '0.875rem', color: '#8B8FA8', marginTop: '1.5rem' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: '#6C63FF', fontWeight: 600, textDecoration: 'none' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#8B85FF' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#6C63FF' }}>
                  Sign In <ArrowRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
                </Link>
              </motion.p>
            )}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              style={{ textAlign: 'center', marginTop: '1rem' }}>
              <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#8B8FA8' }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#4A4D6A' }}>
                <ArrowLeft size={13} /> Back to website
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes reg-spin { to { transform: rotate(360deg); } }
        @keyframes reg-gradient { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @media (min-width: 1024px) {
          .reg-grid { grid-template-columns: 1fr 1fr !important; }
          .reg-left { display: flex !important; }
          .reg-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  )
}
