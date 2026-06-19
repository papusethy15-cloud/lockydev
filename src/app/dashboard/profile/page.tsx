'use client'
import { useEffect, useState } from 'react'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { db, auth } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/store'
import { Save, Lock, User, Building2, MapPin, Phone, Mail, ShieldCheck, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import type { ClientUser } from '@/types'

function Label({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize:11, fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 6px' }}>{children}</p>
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div style={{ display:'flex', flexDirection:'column' }}><Label>{label}</Label>{children}</div>
}
function Input({ value, onChange, placeholder='', type='text', readOnly=false, required=false }: {
  value:string; onChange?:(v:string)=>void; placeholder?:string; type?:string; readOnly?:boolean; required?:boolean
}) {
  const [focus, setFocus] = useState(false)
  return (
    <input value={value} type={type} placeholder={placeholder} readOnly={readOnly} required={required}
      onChange={e=>onChange?.(e.target.value)}
      onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)}
      style={{ padding:'10px 14px', borderRadius:12, border:`1px solid ${focus?'rgba(108,99,255,0.5)':'rgba(255,255,255,0.1)'}`, background:readOnly?'rgba(255,255,255,0.02)':'rgba(255,255,255,0.04)', color:readOnly?'var(--text-faint)':'var(--text-primary)', fontSize:13, outline:'none', width:'100%', fontFamily:'inherit', cursor:readOnly?'not-allowed':'text', transition:'border-color 0.15s', boxSizing:'border-box' as const }}
    />
  )
}

function SectionCard({ title, icon:Icon, children, accent='#6C63FF' }: { title:string; icon:React.ElementType; children:React.ReactNode; accent?:string }) {
  return (
    <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, overflow:'hidden' }}>
      <div style={{ padding:'16px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:32, height:32, borderRadius:10, background:`${accent}20`, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon size={15} style={{ color:accent }} />
        </div>
        <h2 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:15, color:'var(--text-primary)', margin:0 }}>{title}</h2>
      </div>
      <div style={{ padding:20 }}>{children}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()
  const { setUser } = useAuthStore()
  const [form, setForm] = useState({ name:'', phone:'', company:'', gstNumber:'', address:{ line1:'', city:'', state:'', pincode:'', country:'India' } })
  const [pwForm, setPwForm] = useState({ current:'', next:'', confirm:'' })
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  useEffect(() => {
    if (user) setForm({ name:user.name||'', phone:user.phone||'', company:user.company||'', gstNumber:user.gstNumber||'', address:{ line1:'', city:'', state:'', pincode:'', country:'India', ...user.address } })
  }, [user])

  const set = (k:string, v:string) => setForm(f=>({...f,[k]:v}))
  const setAddr = (k:string, v:string) => setForm(f=>({...f,address:{...f.address,[k]:v}}))

  const isIncomplete = !form.phone || !form.company || !form.address.city

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); if (!user) return
    setSaving(true)
    try {
      await setDoc(doc(db,'users',user.uid), {
        ...form,
        uid: user.uid,
        email: user.email,
        role: user.role || 'client',
        isActive: true,
        updatedAt: serverTimestamp(),
      }, { merge: true })
      setUser({...user,...form} as ClientUser)
      toast.success('Profile saved!')
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.next.length < 8) { toast.error('Password must be at least 8 characters'); return }
    const fu = auth.currentUser
    if (!fu?.email) return
    setSavingPw(true)
    try {
      await reauthenticateWithCredential(fu, EmailAuthProvider.credential(fu.email, pwForm.current))
      await updatePassword(fu, pwForm.next)
      setPwForm({ current:'', next:'', confirm:'' })
      toast.success('Password changed!')
    } catch (err:unknown) {
      toast.error((err as {code?:string}).code==='auth/wrong-password'?'Current password is incorrect.':'Failed to change password.')
    } finally { setSavingPw(false) }
  }

  const isGoogleUser = auth.currentUser?.providerData?.some(p=>p.providerId==='google.com')

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, paddingBottom:40, maxWidth:720 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:26, letterSpacing:'-0.02em', color:'var(--text-primary)', margin:0 }}>Profile Settings</h1>
        <p style={{ fontSize:13, color:'var(--text-muted)', margin:'4px 0 0' }}>Manage your account details and billing info.</p>
      </div>

      {/* Incomplete warning */}
      {isIncomplete && (
        <div style={{ padding:'14px 18px', borderRadius:14, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', display:'flex', alignItems:'flex-start', gap:12 }}>
          <AlertCircle size={18} style={{ color:'#F59E0B', marginTop:1, flexShrink:0 }} />
          <div>
            <p style={{ fontSize:13, fontWeight:600, color:'#F59E0B', margin:0 }}>Profile incomplete</p>
            <p style={{ fontSize:12, color:'rgba(245,158,11,0.8)', margin:'2px 0 0', lineHeight:1.5 }}>
              Please add your {[!form.phone&&'phone number',!form.company&&'company name',!form.address.city&&'address'].filter(Boolean).join(', ')} for accurate invoicing and notifications.
            </p>
          </div>
        </div>
      )}

      {/* Avatar + account type */}
      <div style={{ background:'var(--bg-card)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:20, display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
        <div style={{ width:64, height:64, borderRadius:'50%', background:'linear-gradient(135deg,#6C63FF,#FF6584)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-heading,sans-serif)', fontWeight:800, fontSize:22, color:'#fff', flexShrink:0 }}>
          {user?.name?.split(' ').map((n:string)=>n[0]).slice(0,2).join('').toUpperCase() || 'U'}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ fontFamily:'var(--font-heading,sans-serif)', fontWeight:700, fontSize:18, color:'var(--text-primary)', margin:0 }}>{user?.name || 'Your Name'}</p>
          <p style={{ fontSize:13, color:'var(--text-muted)', margin:'2px 0 0' }}>{user?.email}</p>
          {user?.company && <p style={{ fontSize:12, color:'var(--text-faint)', margin:'2px 0 0' }}>{user.company}</p>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:20, background:isGoogleUser?'rgba(59,130,246,0.12)':'rgba(108,99,255,0.12)', border:`1px solid ${isGoogleUser?'rgba(59,130,246,0.25)':'rgba(108,99,255,0.25)'}` }}>
          <ShieldCheck size={13} style={{ color:isGoogleUser?'#3B82F6':'#6C63FF' }} />
          <span style={{ fontSize:12, fontWeight:600, color:isGoogleUser?'#3B82F6':'#6C63FF' }}>{isGoogleUser ? 'Google Account' : 'Email Account'}</span>
        </div>
      </div>

      {/* Personal info */}
      <form onSubmit={saveProfile}>
        <SectionCard title="Personal Information" icon={User}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="Full Name">
                <Input value={form.name} onChange={v=>set('name',v)} placeholder="Your full name" required />
              </Field>
              <Field label="Phone Number">
                <Input value={form.phone} onChange={v=>set('phone',v)} placeholder="+91 XXXXX XXXXX" type="tel" />
              </Field>
            </div>
            <Field label="Email Address">
              <Input value={user?.email||''} readOnly />
            </Field>
          </div>
        </SectionCard>

        <div style={{ height:12 }} />

        <SectionCard title="Business Details" icon={Building2} accent="#3B82F6">
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="Company Name">
                <Input value={form.company} onChange={v=>set('company',v)} placeholder="Your company or business" />
              </Field>
              <Field label="GST Number">
                <Input value={form.gstNumber} onChange={v=>set('gstNumber',v)} placeholder="22AAAAA0000A1Z5" />
              </Field>
            </div>
          </div>
        </SectionCard>

        <div style={{ height:12 }} />

        <SectionCard title="Billing Address" icon={MapPin} accent="#10B981">
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Field label="Street Address">
              <Input value={form.address.line1} onChange={v=>setAddr('line1',v)} placeholder="123, Street Name, Area" />
            </Field>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
              <Field label="City">
                <Input value={form.address.city} onChange={v=>setAddr('city',v)} placeholder="City" />
              </Field>
              <Field label="State">
                <Input value={form.address.state} onChange={v=>setAddr('state',v)} placeholder="State" />
              </Field>
              <Field label="Pincode">
                <Input value={form.address.pincode} onChange={v=>setAddr('pincode',v)} placeholder="000000" />
              </Field>
            </div>
          </div>
        </SectionCard>

        <div style={{ marginTop:16 }}>
          <button type="submit" disabled={saving}
            style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'11px 24px', borderRadius:12, border:'none', background:'linear-gradient(135deg,#6C63FF,#8B5CF6)', color:'#fff', fontSize:14, fontWeight:600, cursor:saving?'not-allowed':'pointer', opacity:saving?0.7:1, fontFamily:'inherit', transition:'opacity 0.15s', boxShadow:'0 4px 16px rgba(108,99,255,0.3)' }}>
            {saving ? <><span style={{ width:14, height:14, borderRadius:'50%', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', animation:'dbspin 0.7s linear infinite', display:'inline-block' }} /> Saving…</> : <><Save size={15} /> Save Profile</>}
          </button>
        </div>
      </form>

      {/* Change password (only for non-Google users) */}
      {!isGoogleUser && (
        <form onSubmit={changePassword}>
          <SectionCard title="Change Password" icon={Lock} accent="#F59E0B">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {[
                ['current','Current Password','Your current password'],
                ['next','New Password','At least 8 characters'],
                ['confirm','Confirm New Password','Repeat your new password'],
              ].map(([k,l,ph])=>(
                <Field key={k} label={l}>
                  <Input value={pwForm[k as keyof typeof pwForm]} onChange={v=>setPwForm(f=>({...f,[k]:v}))} type="password" placeholder={ph} required />
                </Field>
              ))}
              <button type="submit" disabled={savingPw}
                style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'11px 24px', borderRadius:12, border:'none', background:'rgba(245,158,11,0.15)', color:'#F59E0B', fontSize:14, fontWeight:600, cursor:savingPw?'not-allowed':'pointer', opacity:savingPw?0.7:1, fontFamily:'inherit', transition:'background 0.15s', border_color:'rgba(245,158,11,0.3)' } as React.CSSProperties}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(245,158,11,0.22)'}
                onMouseLeave={e=>e.currentTarget.style.background='rgba(245,158,11,0.15)'}>
                {savingPw ? 'Changing…' : <><Lock size={15} /> Change Password</>}
              </button>
            </div>
          </SectionCard>
        </form>
      )}
      {isGoogleUser && (
        <div style={{ padding:'14px 18px', borderRadius:14, background:'rgba(59,130,246,0.08)', border:'1px solid rgba(59,130,246,0.15)', display:'flex', alignItems:'center', gap:10 }}>
          <ShieldCheck size={16} style={{ color:'#3B82F6', flexShrink:0 }} />
          <p style={{ fontSize:13, color:'rgba(59,130,246,0.9)', margin:0 }}>Password management is handled by your Google account.</p>
        </div>
      )}
      <style>{`@keyframes dbspin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
