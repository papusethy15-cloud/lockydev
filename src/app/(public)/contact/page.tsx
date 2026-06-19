'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight, Mail, Phone, MapPin, MessageCircle,
  Send, CheckCircle2, ArrowRight, Clock, Zap,
  User, AtSign, Smartphone, Tag, MessageSquare,
  Globe, Code2, Search, Settings, Cpu, Smartphone as Mobile,
} from 'lucide-react'
import { stagger, fadeUp, viewportOnce } from '@/lib/animations'
import { waLink, WA_MESSAGES } from '@/lib/whatsapp'
import CTABanner from '@/components/public/CTABanner'
import { useSiteConfig } from '@/components/providers/SiteConfigProvider'
import { submitContact } from '@/lib/firestore'

// ── Service options for subject select ───────────────────────────────────────
const SERVICES = [
  { value: 'website',     label: '🌐 Website Development', icon: Globe     },
  { value: 'webapp',      label: '⚡ Web Application',      icon: Code2     },
  { value: 'mobile',      label: '📱 Mobile App',           icon: Mobile    },
  { value: 'seo',         label: '🔍 SEO Services',         icon: Search    },
  { value: 'maintenance', label: '🔧 Maintenance Plan',     icon: Settings  },
  { value: 'uiux',        label: '🎨 UI/UX Design',         icon: Cpu       },
  { value: 'other',       label: '💬 Other / Not Sure',     icon: MessageSquare },
]

// ── Budget options ────────────────────────────────────────────────────────────
const BUDGETS = [
  { value: 'under10k',  label: 'Under ₹10,000'       },
  { value: '10k-30k',   label: '₹10,000 – ₹30,000'  },
  { value: '30k-75k',   label: '₹30,000 – ₹75,000'  },
  { value: '75k-150k',  label: '₹75,000 – ₹1,50,000'},
  { value: 'above150k', label: 'Above ₹1,50,000'     },
  { value: 'notsure',   label: 'Not sure yet'         },
]

// ── Timeline options ──────────────────────────────────────────────────────────
const TIMELINES = [
  { value: 'asap',    label: 'As soon as possible' },
  { value: '1month',  label: 'Within 1 month'      },
  { value: '3months', label: '1 – 3 months'        },
  { value: 'flexible',label: 'Flexible'             },
]

// ── Input field wrapper ───────────────────────────────────────────────────────
function Field({
  label, icon, required, error, children,
}: {
  label: string
  icon: React.ReactNode
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8B8FA8', marginBottom: '0.5rem' }}>
        <span style={{ color: '#4A4D6A' }}>{icon}</span>
        {label}
        {required && <span style={{ color: '#FF6584', marginLeft: '1px' }}>*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ fontSize: '0.7rem', color: '#EF4444', marginTop: '0.3rem' }}>
            ⚠ {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Orb background ────────────────────────────────────────────────────────────
function Orb({ style }: { style: React.CSSProperties }) {
  return <div style={{ position: 'absolute', borderRadius: '50%', pointerEvents: 'none', ...style }} />
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ContactPage() {
  const config = useSiteConfig()

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    subject: '', budget: '', timeline: '', message: '',
  })
  const [errors,  setErrors]  = useState<Record<string, string>>({})
  const [focused, setFocused] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sent,    setSent]    = useState(false)

  function set(k: string, v: string) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => { const n = { ...e }; delete n[k]; return n })
  }

  function inputStyle(key: string): React.CSSProperties {
    return {
      paddingLeft: '2.5rem',
      borderColor: errors[key] ? '#EF4444' : focused === key ? '#6C63FF' : undefined,
      boxShadow:   errors[key] ? '0 0 0 3px rgba(239,68,68,0.12)' : focused === key ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined,
    }
  }
  function iconColor(key: string) {
    return errors[key] ? '#EF4444' : focused === key ? '#6C63FF' : '#4A4D6A'
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    // Validate
    const errs: Record<string, string> = {}
    if (!form.name.trim())    errs.name    = 'Your name is required.'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address.'
    if (!form.message.trim()) errs.message = 'Please write a brief message.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSending(true)
    try {
      await submitContact({
        name:    form.name.trim(),
        email:   form.email.trim(),
        phone:   form.phone.trim() || undefined,
        subject: [form.subject, form.budget, form.timeline].filter(Boolean).join(' | ') || undefined,
        message: form.message.trim(),
      })
      setSent(true)
    } catch {
      setErrors({ message: 'Failed to send. Please try WhatsApp or email directly.' })
    } finally {
      setSending(false)
    }
  }

  const waHref = waLink(config.whatsapp, WA_MESSAGES.projectDiscussion(config.companyName))
  const city    = config.address?.city    || ''
  const state   = config.address?.state   || 'Odisha'
  const location = [city, state, 'India'].filter(Boolean).join(', ')

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <Orb style={{ top: '-14rem', right: '-10rem', width: '50rem', height: '50rem', background: 'radial-gradient(circle,rgba(108,99,255,0.13) 0%,transparent 65%)' }} />
        <Orb style={{ bottom: '-10rem', left: '-8rem',  width: '40rem', height: '40rem', background: 'radial-gradient(circle,rgba(255,101,132,0.09) 0%,transparent 65%)' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(108,99,255,0.1) 1px,transparent 1px)', backgroundSize: '36px 36px', opacity: 0.4, pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Breadcrumb */}
          <motion.nav variants={fadeUp} initial="hidden" animate="visible"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: '#4A4D6A', marginBottom: '2rem' }}>
            <Link href="/" style={{ color: '#8B8FA8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={12} style={{ color: '#4A4D6A' }} />
            <span style={{ color: '#F1F1F1' }}>Contact</span>
          </motion.nav>

          <motion.div variants={stagger} initial="hidden" animate="visible" style={{ maxWidth: '44rem' }}>
            <motion.span variants={fadeUp} style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6C63FF', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ display: 'block', width: '1.5rem', height: '2px', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius: '999px' }} />
              Get in Touch
            </motion.span>
            <motion.h1 variants={fadeUp} style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: 'clamp(2.5rem,6vw,4.25rem)', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: '1.25rem' }}>
              <span style={{ color: '#F1F1F1' }}>Let&apos;s Build Something </span>
              <span style={{ background: 'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Great Together</span>
            </motion.h1>
            <motion.p variants={fadeUp} style={{ color: '#8B8FA8', fontSize: 'clamp(1rem,2.2vw,1.125rem)', lineHeight: 1.75, marginBottom: '2rem' }}>
              Have a project in mind? Tell us about it. We respond within 24 hours — usually much faster.
            </motion.p>
            {/* Response time pills */}
            <motion.div variants={fadeUp} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
              {[
                { icon: <Clock size={12} style={{ color: '#10B981' }} />,          text: 'Reply within 24 hours'   },
                { icon: <Zap   size={12} style={{ color: '#F59E0B' }} />,          text: 'Free consultation call'  },
                { icon: <CheckCircle2 size={12} style={{ color: '#6C63FF' }} />,   text: 'Fixed-price proposals'   },
              ].map(({ icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.875rem', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.8125rem', color: '#8B8FA8' }}>
                  {icon}{text}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────── */}
      <section style={{ paddingBottom: '5rem' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem' }} className="contact-layout">

            {/* ── LEFT: FORM ────────────────────────────────────────── */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>
              <AnimatePresence mode="wait">
                {sent ? (
                  /* ── SUCCESS STATE ── */
                  <motion.div key="success"
                    initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    style={{ background: 'rgba(26,26,46,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '4rem 2rem', textAlign: 'center', backdropFilter: 'blur(24px)', position: 'relative', overflow: 'hidden' }}
                  >
                    {/* Top line */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,#6C63FF,#FF6584)' }} />
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.1 }}
                      style={{ width: '5rem', height: '5rem', borderRadius: '50%', background: 'linear-gradient(135deg,#6C63FF,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 0 40px rgba(108,99,255,0.4)' }}
                    >
                      <CheckCircle2 size={28} style={{ color: '#fff' }} />
                    </motion.div>
                    <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.75rem', color: '#F1F1F1', marginBottom: '0.75rem' }}>
                      Message Sent!
                    </h2>
                    <p style={{ color: '#8B8FA8', fontSize: '1rem', lineHeight: 1.7, marginBottom: '0.625rem' }}>
                      Thanks, <strong style={{ color: '#F1F1F1' }}>{form.name}</strong>! We&apos;ve received your message and will reply to <strong style={{ color: '#F1F1F1' }}>{form.email}</strong> within 24 hours.
                    </p>
                    <p style={{ color: '#4A4D6A', fontSize: '0.875rem', marginBottom: '2.5rem' }}>
                      For urgent queries, reach us on WhatsApp below.
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <a href={waHref} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'linear-gradient(135deg,#25D366,#128C7E)', color: '#fff', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none', boxShadow: '0 4px 20px rgba(37,211,102,0.3)' }}>
                        <MessageCircle size={16} /> Chat on WhatsApp
                      </a>
                      <button onClick={() => { setSent(false); setForm({ name:'',email:'',phone:'',subject:'',budget:'',timeline:'',message:'' }) }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#8B8FA8', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', cursor: 'pointer' }}>
                        Send Another
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* ── FORM ── */
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div style={{ background: 'rgba(26,26,46,0.75)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', overflow: 'hidden', backdropFilter: 'blur(24px)', boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
                      {/* Top gradient line */}
                      <div style={{ height: '2px', background: 'linear-gradient(90deg,#6C63FF,#FF6584,#6C63FF)', backgroundSize: '200% 100%', animation: 'ct-gradient 4s ease infinite' }} />

                      <div style={{ padding: '2rem 2rem 2.25rem' }}>
                        <h2 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800, fontSize: '1.375rem', color: '#F1F1F1', marginBottom: '0.375rem' }}>Send a Message</h2>
                        <p style={{ color: '#8B8FA8', fontSize: '0.875rem', marginBottom: '2rem' }}>Fill in the details below and we&apos;ll get back to you promptly.</p>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                          {/* Name + Email */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }} className="ct-two-col">
                            <Field label="Full Name" icon={<User size={12} />} required error={errors.name}>
                              <div style={{ position: 'relative' }}>
                                <User size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor('name'), pointerEvents: 'none', transition: 'color 0.2s' }} />
                                <input value={form.name} onChange={e => set('name', e.target.value)}
                                  onFocus={() => setFocused('name')} onBlur={() => setFocused(null)}
                                  placeholder="Your name" className="input-field" style={inputStyle('name')} required />
                              </div>
                            </Field>
                            <Field label="Email" icon={<AtSign size={12} />} required error={errors.email}>
                              <div style={{ position: 'relative' }}>
                                <AtSign size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor('email'), pointerEvents: 'none', transition: 'color 0.2s' }} />
                                <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                                  onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                                  placeholder="your@email.com" className="input-field" style={inputStyle('email')} required autoComplete="email" />
                              </div>
                            </Field>
                          </div>

                          {/* Phone + Service */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }} className="ct-two-col">
                            <Field label="Phone" icon={<Smartphone size={12} />}>
                              <div style={{ position: 'relative' }}>
                                <Smartphone size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor('phone'), pointerEvents: 'none', transition: 'color 0.2s' }} />
                                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                                  onFocus={() => setFocused('phone')} onBlur={() => setFocused(null)}
                                  placeholder="+91 XXXXX XXXXX" className="input-field"
                                  style={{ paddingLeft: '2.5rem', borderColor: focused === 'phone' ? '#6C63FF' : undefined, boxShadow: focused === 'phone' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }} />
                              </div>
                            </Field>
                            <Field label="Service Needed" icon={<Tag size={12} />}>
                              <div style={{ position: 'relative' }}>
                                <Tag size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor('subject'), pointerEvents: 'none', transition: 'color 0.2s' }} />
                                <select value={form.subject} onChange={e => set('subject', e.target.value)}
                                  onFocus={() => setFocused('subject')} onBlur={() => setFocused(null)}
                                  className="input-field"
                                  style={{ paddingLeft: '2.5rem', appearance: 'none', borderColor: focused === 'subject' ? '#6C63FF' : undefined, boxShadow: focused === 'subject' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }}>
                                  <option value="">Select a service…</option>
                                  {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </select>
                              </div>
                            </Field>
                          </div>

                          {/* Budget + Timeline */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }} className="ct-two-col">
                            <Field label="Budget Range" icon={<CheckCircle2 size={12} />}>
                              <select value={form.budget} onChange={e => set('budget', e.target.value)}
                                onFocus={() => setFocused('budget')} onBlur={() => setFocused(null)}
                                className="input-field"
                                style={{ appearance: 'none', borderColor: focused === 'budget' ? '#6C63FF' : undefined, boxShadow: focused === 'budget' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }}>
                                <option value="">Select budget…</option>
                                {BUDGETS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                              </select>
                            </Field>
                            <Field label="Timeline" icon={<Clock size={12} />}>
                              <select value={form.timeline} onChange={e => set('timeline', e.target.value)}
                                onFocus={() => setFocused('timeline')} onBlur={() => setFocused(null)}
                                className="input-field"
                                style={{ appearance: 'none', borderColor: focused === 'timeline' ? '#6C63FF' : undefined, boxShadow: focused === 'timeline' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }}>
                                <option value="">Select timeline…</option>
                                {TIMELINES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                              </select>
                            </Field>
                          </div>

                          {/* Message */}
                          <Field label="Message" icon={<MessageSquare size={12} />} required error={errors.message}>
                            <textarea value={form.message} onChange={e => set('message', e.target.value)}
                              onFocus={() => setFocused('message')} onBlur={() => setFocused(null)}
                              placeholder="Tell us about your project — what you want to build, who it's for, any reference sites you like…"
                              rows={5} className="input-field"
                              style={{ resize: 'none', borderColor: errors.message ? '#EF4444' : focused === 'message' ? '#6C63FF' : undefined, boxShadow: errors.message ? '0 0 0 3px rgba(239,68,68,0.12)' : focused === 'message' ? '0 0 0 3px rgba(108,99,255,0.15)' : undefined }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem' }}>
                              <span />
                              <span style={{ fontSize: '0.7rem', color: form.message.length > 800 ? '#F59E0B' : '#4A4D6A' }}>{form.message.length} / 1000</span>
                            </div>
                          </Field>

                          {/* Submit */}
                          <button type="submit" disabled={sending}
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', padding: '0.9375rem', fontSize: '1rem', marginTop: '0.25rem' }}>
                            {sending ? (
                              <><span style={{ width: '1rem', height: '1rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'ct-spin 0.7s linear infinite' }} />Sending…</>
                            ) : (
                              <><Send size={16} />Send Message</>
                            )}
                          </button>

                          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#4A4D6A', marginTop: '-0.25rem' }}>
                            Your message is saved to our secure admin dashboard. We reply within 24 hours.
                          </p>
                        </form>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* ── RIGHT: INFO ───────────────────────────────────────── */}
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Contact cards */}
              {[
                { icon: <Mail size={18} style={{ color: '#6C63FF' }} />,         color: '#6C63FF', label: 'Email Us',         value: config.email || 'hello@lockydev.com', href: `mailto:${config.email || 'hello@lockydev.com'}`,   sub: 'We reply within 24 hours' },
                { icon: <Phone size={18} style={{ color: '#10B981' }} />,        color: '#10B981', label: 'Call Us',           value: config.phone || '+91 00000 00000',    href: `tel:${(config.phone||'').replace(/\s/g,'')}`,     sub: 'Mon – Sat, 9am – 7pm IST' },
                { icon: <MessageCircle size={18} style={{ color: '#25D366' }} />,color: '#25D366', label: 'WhatsApp',          value: 'Chat with us now',                   href: waHref,                                            sub: 'Fastest response channel' },
                { icon: <MapPin size={18} style={{ color: '#FF6584' }} />,       color: '#FF6584', label: 'Location',          value: location,                             href: null,                                              sub: 'Remote-first, India-based' },
              ].map(({ icon, color, label, value, href, sub }) => (
                <motion.div key={label} variants={fadeUp}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.25rem 1.375rem', background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', transition: 'all 0.2s' }}
                  whileHover={{ borderColor: `${color}25`, y: -3, transition: { duration: 0.2 } }}>
                  <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '13px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4A4D6A', margin: '0 0 0.2rem' }}>{label}</p>
                    {href ? (
                      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        style={{ display: 'block', fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: '#F1F1F1', textDecoration: 'none', marginBottom: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.2s' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = color }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#F1F1F1' }}>
                        {value}
                      </a>
                    ) : (
                      <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem', color: '#F1F1F1', margin: '0 0 0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</p>
                    )}
                    <p style={{ fontSize: '0.75rem', color: '#4A4D6A', margin: 0 }}>{sub}</p>
                  </div>
                </motion.div>
              ))}

              {/* WhatsApp CTA card */}
              <motion.div variants={fadeUp}
                style={{ background: 'linear-gradient(135deg,rgba(37,211,102,0.1),rgba(18,140,126,0.06))', border: '1px solid rgba(37,211,102,0.2)', borderRadius: '18px', padding: '1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-2rem', right: '-2rem', width: '8rem', height: '8rem', borderRadius: '50%', background: 'radial-gradient(circle,rgba(37,211,102,0.12),transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  <MessageCircle size={18} style={{ color: '#25D366' }} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1rem', color: '#F1F1F1', marginBottom: '0.5rem' }}>Prefer WhatsApp?</h3>
                <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  We respond within minutes during business hours. Chat, share files, or call — all in one place.
                </p>
                <a href={waHref} target="_blank" rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', display: 'flex' }}>
                  <MessageCircle size={16} /> Chat on WhatsApp
                </a>
              </motion.div>

              {/* Process mini-card */}
              <motion.div variants={fadeUp}
                style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '0.9375rem', color: '#F1F1F1', marginBottom: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Zap size={15} style={{ color: '#6C63FF' }} /> What Happens Next?
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  {[
                    { n: '01', color: '#6C63FF', title: 'We review your message',    desc: 'Within 24 hours (often much faster).' },
                    { n: '02', color: '#FF6584', title: 'Free discovery call',        desc: '30-min call to understand your needs.' },
                    { n: '03', color: '#10B981', title: 'Fixed-price proposal',       desc: 'Detailed scope, timeline, and price.' },
                    { n: '04', color: '#F59E0B', title: 'Project kickoff',            desc: 'We start building within 48 hours.' },
                  ].map(({ n, color, title, desc }) => (
                    <div key={n} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <div style={{ width: '1.75rem', height: '1.75rem', borderRadius: '8px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.65rem', fontWeight: 800, color }}>
                        {n}
                      </div>
                      <div>
                        <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.8125rem', color: '#F1F1F1', margin: '0 0 0.15rem' }}>{title}</p>
                        <p style={{ fontSize: '0.75rem', color: '#8B8FA8', margin: 0 }}>{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Browse packages nudge */}
              <motion.div variants={fadeUp}
                style={{ padding: '1.25rem 1.5rem', background: 'rgba(108,99,255,0.06)', border: '1px solid rgba(108,99,255,0.18)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.5, margin: 0 }}>
                  Know what you need? <strong style={{ color: '#F1F1F1' }}>Browse our packages</strong> and purchase directly.
                </p>
                <Link href="/packages"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1rem', borderRadius: '10px', background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)', color: '#6C63FF', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  Packages <ArrowRight size={13} />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      <CTABanner />

      <style>{`
        @keyframes ct-spin     { to { transform: rotate(360deg); } }
        @keyframes ct-gradient { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        .contact-layout { grid-template-columns: 1fr; }
        .ct-two-col     { grid-template-columns: 1fr; }
        @media (min-width: 480px) { .ct-two-col { grid-template-columns: 1fr 1fr !important; } }
        @media (min-width: 1024px) { .contact-layout { grid-template-columns: 1fr 380px !important; } }
      `}</style>
    </>
  )
}
