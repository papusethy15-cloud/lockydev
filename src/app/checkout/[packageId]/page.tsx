'use client'
import { useEffect, useState, Suspense } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronRight, ShoppingCart, MessageCircle, Phone, Mail,
  CheckCircle2, AlertCircle, CreditCard, Lock, Loader2,
  Tag, X, Percent,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getPackageBySlug, getPackagePrice } from '@/lib/firestore'
import { formatCurrency } from '@/lib/utils'
import { validateCoupon, fetchTaxConfig, type TaxConfig, type CouponResult } from '@/lib/coupon'
import type { Package } from '@/types'
import toast from 'react-hot-toast'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

type Billing = 'onetime' | 'monthly' | 'yearly'

interface PaymentConfig {
  enabled: boolean
  activeGateway: 'razorpay' | 'stripe' | 'both'
  currency: string
}

interface CompanyContact {
  whatsapp: string; phone: string; email: string; companyName: string
}

async function fetchPaymentConfig(): Promise<PaymentConfig> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'payment'))
    if (snap.exists()) {
      const d = snap.data()
      return { enabled: d.enabled ?? false, activeGateway: d.activeGateway ?? 'razorpay', currency: d.currency ?? 'INR' }
    }
  } catch { /* fallthrough */ }
  return { enabled: false, activeGateway: 'razorpay', currency: 'INR' }
}

async function fetchCompanyContact(): Promise<CompanyContact> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'company'))
    if (snap.exists()) {
      const d = snap.data()
      return { whatsapp: d.whatsapp || '', phone: d.phone || '', email: d.email || '', companyName: d.companyName || 'LockyDev' }
    }
  } catch { /* fallthrough */ }
  return { whatsapp: '910000000000', phone: '+91 00000 00000', email: 'hello@lockydev.com', companyName: 'LockyDev' }
}

// ── Contact-admin fallback ────────────────────────────────────────────────────
function ContactAdminBox({ pkg, billing, total, company }: {
  pkg: Package; billing: Billing; total: number; company: CompanyContact
}) {
  const msgText = encodeURIComponent(
    `Hi ${company.companyName}! I'd like to purchase:\n📦 *${pkg.name}*\n💳 Billing: ${billing}\n💰 Total: ${formatCurrency(total)}\n\nPlease guide me on payment.`
  )
  const waNumber = company.whatsapp.replace(/[^0-9]/g, '')
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 p-4 rounded-xl bg-warning/10 border border-warning/20">
        <AlertCircle size={18} className="text-warning flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-warning">Online payment is not yet enabled</p>
          <p className="text-xs text-text-muted mt-1 leading-relaxed">
            Contact us via WhatsApp, phone, or email. We accept UPI, bank transfer, and cash.
          </p>
        </div>
      </div>
      <a href={`https://wa.me/${waNumber}?text=${msgText}`} target="_blank" rel="noopener noreferrer"
        className="btn btn-whatsapp w-full justify-center gap-2 text-sm font-semibold py-3">
        <MessageCircle size={18} /> Order via WhatsApp
      </a>
      {company.phone && (
        <a href={`tel:${company.phone.replace(/\s/g,'')}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[rgba(255,255,255,0.08)] text-sm text-text-muted hover:border-primary/40 hover:text-primary transition-all">
          <Phone size={15} /> {company.phone}
        </a>
      )}
      {company.email && (
        <a href={`mailto:${company.email}?subject=Purchase Enquiry: ${pkg.name}&body=Hi, I'd like to purchase ${pkg.name} (${billing} billing).`}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[rgba(255,255,255,0.08)] text-sm text-text-muted hover:border-primary/40 hover:text-primary transition-all">
          <Mail size={15} /> {company.email}
        </a>
      )}
      <p className="text-xs text-text-faint text-center">We'll confirm your order and share payment details within 24 hours</p>
    </div>
  )
}

// ── Coupon input box ──────────────────────────────────────────────────────────
function CouponBox({
  subtotal, taxConfig, onApplied, onRemoved, applied,
}: {
  subtotal: number
  taxConfig: TaxConfig
  onApplied: (result: CouponResult) => void
  onRemoved: () => void
  applied: CouponResult | null
}) {
  const [code,     setCode]     = useState('')
  const [checking, setChecking] = useState(false)

  const apply = async () => {
    if (!code.trim()) return toast.error('Enter a coupon code')
    setChecking(true)
    const result = await validateCoupon(code.trim(), subtotal, 'packages', taxConfig.taxRate)
    setChecking(false)
    if (result.valid) {
      onApplied(result)
      toast.success(result.message)
    } else {
      toast.error(result.error)
    }
  }

  if (applied) {
    return (
      <div className="flex items-center justify-between p-3 rounded-xl bg-success/10 border border-success/20">
        <div className="flex items-center gap-2">
          <Tag size={14} className="text-success" />
          <div>
            <p className="text-sm font-semibold text-success">{applied.coupon.code}</p>
            <p className="text-xs text-text-muted">{applied.message}</p>
          </div>
        </div>
        <button onClick={onRemoved}
          className="p-1.5 rounded-lg text-text-faint hover:text-danger hover:bg-danger/10 transition-colors">
          <X size={14} />
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint pointer-events-none" />
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && apply()}
            placeholder="Enter coupon code"
            className="w-full bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-xl pl-9 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-faint outline-none focus:border-primary/40 transition-colors font-mono uppercase"
            style={{ letterSpacing: '0.05em' }}
          />
        </div>
        <button onClick={apply} disabled={checking}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/20 transition-all disabled:opacity-50">
          {checking ? <Loader2 size={13} className="animate-spin" /> : <Percent size={13} />}
          Apply
        </button>
      </div>
    </div>
  )
}

// ── Main Checkout Page Content (wrapped in Suspense) ─────────────────────────
function CheckoutPageContent() {
  const { packageId } = useParams()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()

  const [pkg, setPkg] = useState<Package | null>(null)
  const [billing, setBilling] = useState<Billing>('onetime')
  const [selectedOptionals, setSelectedOptionals] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({ enabled: false, activeGateway: 'razorpay', currency: 'INR' })
  const [company, setCompany] = useState<CompanyContact>({ whatsapp: '910000000000', phone: '', email: '', companyName: 'LockyDev' })
  const [taxConfig, setTaxConfig] = useState<TaxConfig>({ enabled: false, taxType: 'none', taxRate: 0, label: 'No Tax' })
  const [couponResult, setCouponResult] = useState<CouponResult | null>(null)

  // Redirect to login if not authenticated (after auth loads)
  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?redirect=/checkout/${packageId}`)
    }
  }, [authLoading, user, packageId, router])

  // Load package and configs
  useEffect(() => {
    if (!packageId) return
    Promise.all([
      getPackageBySlug(String(packageId)),
      fetchPaymentConfig(),
      fetchCompanyContact(),
      fetchTaxConfig(),
    ]).then(([p, pc, cc, tc]) => {
      setPkg(p); setPaymentConfig(pc); setCompany(cc); setTaxConfig(tc)
      setLoading(false)
    })
  }, [packageId])

  // Show loading while auth or data is loading
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    )
  }

  // Redirect if not authenticated (show nothing while redirecting)
  if (!user) {
    return null
  }

  if (!pkg) {
    return (
      <div className="flex items-center justify-center min-h-screen text-text-muted">Package not found.</div>
    )
  }

  // ── Price computation ─────────────────────────────────────────────────────
  const basePrice = getPackagePrice(pkg, billing)
  const optionalTotal = pkg.elements
    .filter(el => el.isOptional && selectedOptionals.includes(el.id))
    .reduce((s, el) => s + el.price, 0)
  const subtotal = basePrice + optionalTotal

  // Coupon discount (applied to subtotal before tax)
  const discount = couponResult ? couponResult.discountAmount : 0
  const discountedSub = subtotal - discount

  // GST / Tax — only when enabled in invoice settings
  const tax = taxConfig.enabled ? Math.round(discountedSub * (taxConfig.taxRate / 100)) : 0
  const total = discountedSub + tax

  const canSubscribe = pkg.pricingType === 'subscription' || pkg.pricingType === 'both'
  const canOneTime = pkg.pricingType === 'onetime' || pkg.pricingType === 'both'

  const toggleOptional = (id: string) =>
    setSelectedOptionals(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  // When subtotal changes (billing/optionals changed), revalidate coupon
  useEffect(() => {
    if (couponResult) {
      // Re-validate silently
      validateCoupon(couponResult.coupon.code, subtotal, 'packages', taxConfig.taxRate)
        .then(result => { if (result.valid) setCouponResult(result) })
    }
  }, [subtotal, couponResult, taxConfig.taxRate])

  // ── Pay handler ───────────────────────────────────────────────────────────
  async function handlePay() {
    if (!paymentConfig.enabled) {
      toast.error('Online payment is not enabled. Please contact us via WhatsApp.')
      return
    }
    setPaying(true)
    try {
      const { getFunctions, httpsCallable } = await import('firebase/functions')
      const functions = getFunctions()
      const payload = {
        packageId: pkg!.id, billingType: billing,
        selectedElements: selectedOptionals, amount: total,
        couponCode:  couponResult?.coupon.code || null,
        discountAmount: discount,
        taxAmount:   tax,
        taxRate:     taxConfig.taxRate,
        taxEnabled:  taxConfig.enabled,
      }

      if (paymentConfig.activeGateway === 'razorpay' || paymentConfig.activeGateway === 'both') {
        const createOrder = httpsCallable(functions, 'createRazorpayOrder')
        const res: any    = await createOrder(payload)
        const { razorpayOrderId, amount: rzpAmount, currency, key } = res.data

        await new Promise<void>((resolve, reject) => {
          if ((window as any).Razorpay) { resolve(); return }
          const script = document.createElement('script')
          script.src = 'https://checkout.razorpay.com/v1/checkout.js'
          script.onload = () => resolve(); script.onerror = reject
          document.body.appendChild(script)
        })

        const rzp = new (window as any).Razorpay({
          key, amount: rzpAmount, currency,
          name: company.companyName, description: pkg!.name,
          order_id: razorpayOrderId,
          prefill: { name: user.name, email: user.email, contact: user.phone || '' },
          theme: { color: '#6C63FF' },
          handler: async (response: any) => {
            const verify = httpsCallable(functions, 'verifyRazorpayPayment')
            const vRes: any = await verify({ ...payload, razorpayOrderId, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature, totalAmount: total })
            toast.success('Payment successful! Order created.')
            router.push(`/dashboard/orders/${vRes.data.orderId}`)
          },
          modal: { ondismiss: () => { setPaying(false); toast.error('Payment cancelled') } },
        })
        rzp.open()
        return

      } else {
        const createPI  = httpsCallable(functions, 'createStripePaymentIntent')
        const piRes: any = await createPI(payload)
        const { loadStripe } = await import('@stripe/stripe-js')
        const stripe = await loadStripe(piRes.data.publishableKey)
        if (!stripe) throw new Error('Stripe failed to load')
        const { error, paymentIntent } = await stripe.confirmPayment({
          clientSecret: piRes.data.clientSecret,
          confirmParams: { return_url: `${window.location.origin}/dashboard` },
          redirect: 'if_required',
        })
        if (error) { toast.error(error.message || 'Payment failed') }
        else if (paymentIntent?.status === 'succeeded') {
          const confirm = httpsCallable(functions, 'confirmStripePayment')
          const cRes: any = await confirm({ ...payload, paymentIntentId: paymentIntent.id, totalAmount: total })
          toast.success('Payment successful! Order created.')
          router.push(`/dashboard/orders/${cRes.data.orderId}`)
        }
      }
    } catch (e: any) {
      const msg = e?.message || ''
      toast.error(msg.includes('not-found') ? 'Payment service unavailable. Contact us via WhatsApp.' : msg || 'Payment failed.')
    } finally {
      setPaying(false)
    }
  }

  return (
    <section className="pt-24 pb-16">
      <div className="container max-w-5xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-text-faint mb-8">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/packages" className="hover:text-primary transition-colors">Packages</Link>
          <ChevronRight size={12} />
          <span className="text-text-muted">Checkout</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── Left — configuration ─────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Package summary */}
            <div className="card p-6">
              <h2 className="font-heading font-bold text-lg mb-3">Package Summary</h2>
              <div className="flex items-start gap-4">
                {pkg.thumbnail && (
                  <img src={pkg.thumbnail} alt={pkg.name} className="w-20 h-14 rounded-xl object-cover flex-shrink-0" />
                )}
                <div>
                  <p className="font-heading font-bold">{pkg.name}</p>
                  <p className="text-text-muted text-sm mt-0.5">{pkg.shortDescription}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="badge badge-muted capitalize">{pkg.category}</span>
                    <span className="badge badge-muted">{pkg.deliveryDays}d delivery</span>
                    <span className="badge badge-muted">{pkg.revisions} revisions</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Billing type */}
            <div className="card p-6">
              <h2 className="font-heading font-bold text-lg mb-4">Billing Type</h2>
              <div className="space-y-2">
                {canOneTime && (
                  <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${billing === 'onetime' ? 'border-primary bg-primary/10' : 'border-[rgba(255,255,255,0.06)] hover:border-primary/30'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="billing" checked={billing === 'onetime'} onChange={() => setBilling('onetime')} className="accent-primary" />
                      <div>
                        <p className="font-semibold text-sm">One-Time Payment</p>
                        <p className="text-text-faint text-xs">Pay once, own it forever</p>
                      </div>
                    </div>
                    <span className="font-heading font-bold">{formatCurrency(pkg.pricing?.discountedPrice > 0 ? pkg.pricing.discountedPrice : pkg.pricing?.basePrice)}</span>
                  </label>
                )}
                {canSubscribe && pkg.subscriptionPricing?.monthly > 0 && (
                  <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${billing === 'monthly' ? 'border-primary bg-primary/10' : 'border-[rgba(255,255,255,0.06)] hover:border-primary/30'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="billing" checked={billing === 'monthly'} onChange={() => setBilling('monthly')} className="accent-primary" />
                      <div>
                        <p className="font-semibold text-sm">Monthly Subscription</p>
                        <p className="text-text-faint text-xs">Billed every 30 days</p>
                      </div>
                    </div>
                    <span className="font-heading font-bold">{formatCurrency(pkg.subscriptionPricing.monthly)}/mo</span>
                  </label>
                )}
                {canSubscribe && pkg.subscriptionPricing?.yearly > 0 && (
                  <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${billing === 'yearly' ? 'border-primary bg-primary/10' : 'border-[rgba(255,255,255,0.06)] hover:border-primary/30'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="billing" checked={billing === 'yearly'} onChange={() => setBilling('yearly')} className="accent-primary" />
                      <div>
                        <p className="font-semibold text-sm">Yearly Subscription</p>
                        <p className="text-text-faint text-xs">Save ~20% vs monthly</p>
                      </div>
                    </div>
                    <span className="font-heading font-bold">{formatCurrency(pkg.subscriptionPricing.yearly)}/yr</span>
                  </label>
                )}
              </div>
            </div>

            {/* Optional add-ons */}
            {pkg.elements?.filter(el => el.isOptional).length > 0 && (
              <div className="card p-6">
                <h2 className="font-heading font-bold text-lg mb-4">Optional Add-ons</h2>
                <div className="space-y-3">
                  {pkg.elements.filter(el => el.isOptional).map(el => (
                    <label key={el.id} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedOptionals.includes(el.id) ? 'border-primary bg-primary/10' : 'border-[rgba(255,255,255,0.06)] hover:border-primary/20'}`}>
                      <div className="flex items-center gap-3">
                        <input type="checkbox" checked={selectedOptionals.includes(el.id)} onChange={() => toggleOptional(el.id)} className="accent-primary" />
                        <div>
                          <p className="font-semibold text-sm">{el.name}</p>
                          {el.description && <p className="text-text-faint text-xs">{el.description}</p>}
                          {el.renewal > 0 && <p className="text-text-faint text-xs">Renews {formatCurrency(el.renewal)}/{el.renewalPeriod}</p>}
                        </div>
                      </div>
                      <span className="font-heading font-bold text-sm">+{formatCurrency(el.price)}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            {pkg.features?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-heading font-bold text-base mb-3">What's Included</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pkg.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                      <CheckCircle2 size={14} className="text-success flex-shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ── Right — order summary + pay ──────────────────────────── */}
          <div>
            <div className="sticky top-24 card p-6 space-y-5">
              <h3 className="font-heading font-bold text-lg">Order Summary</h3>

              {/* Price breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-text-muted">
                  <span>{pkg.name}</span>
                  <span>{formatCurrency(basePrice)}</span>
                </div>
                {selectedOptionals.map(id => {
                  const el = pkg.elements.find(e => e.id === id)
                  return el ? (
                    <div key={id} className="flex justify-between text-text-muted">
                      <span>+ {el.name}</span><span>{formatCurrency(el.price)}</span>
                    </div>
                  ) : null
                })}
                <div className="flex justify-between text-text-muted border-t border-[rgba(255,255,255,0.06)] pt-2">
                  <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                </div>

                {/* Coupon discount */}
                {couponResult && discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span className="flex items-center gap-1"><Tag size={11} /> Coupon ({couponResult.coupon.code})</span>
                    <span>− {formatCurrency(discount)}</span>
                  </div>
                )}

                {/* Tax — only shown when GST/VAT enabled */}
                {taxConfig.enabled && (
                  <div className="flex justify-between text-text-muted">
                    <span>{taxConfig.label}</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                )}
                {!taxConfig.enabled && (
                  <div className="flex justify-between text-success text-xs">
                    <span>Tax</span><span>Not applicable</span>
                  </div>
                )}

                <div className="flex justify-between font-heading font-extrabold text-base border-t border-[rgba(255,255,255,0.06)] pt-2">
                  <span>Total</span>
                  <span className="text-gradient">
                    {formatCurrency(total)}{billing !== 'onetime' ? (billing === 'monthly' ? '/mo' : '/yr') : ''}
                  </span>
                </div>

                {/* Savings badge */}
                {discount > 0 && (
                  <div className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-success/10 text-success text-xs font-semibold">
                    <CheckCircle2 size={12} /> You save {formatCurrency(discount)} with this coupon!
                  </div>
                )}
              </div>

              {/* Coupon box */}
              <CouponBox
                subtotal={subtotal}
                taxConfig={taxConfig}
                applied={couponResult}
                onApplied={setCouponResult}
                onRemoved={() => { setCouponResult(null); toast('Coupon removed') }}
              />

              {/* Payment section */}
              {paymentConfig.enabled ? (
                <div className="space-y-3">
                  <button onClick={handlePay} disabled={paying}
                    className="btn btn-primary w-full justify-center gap-2">
                    {paying
                      ? <><Loader2 size={16} className="animate-spin" /> Processing…</>
                      : <><ShoppingCart size={16} /> Pay {formatCurrency(total)}</>
                    }
                  </button>
                  <div className="flex items-center justify-center gap-1.5 text-xs text-text-faint">
                    <Lock size={11} /> Secured by {paymentConfig.activeGateway === 'both' ? 'Razorpay & Stripe' : paymentConfig.activeGateway === 'razorpay' ? 'Razorpay' : 'Stripe'}
                  </div>
                </div>
              ) : (
                <ContactAdminBox pkg={pkg} billing={billing} total={total} company={company} />
              )}

              {/* Trust badges */}
              <div className="pt-2 border-t border-[rgba(255,255,255,0.06)]">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { icon: <Lock size={12} />, label: 'Secure' },
                    { icon: <CreditCard size={12} />, label: 'Flexible Pay' },
                    { icon: <CheckCircle2 size={12} />, label: '100% Legit' },
                  ].map(b => (
                    <div key={b.label} className="flex flex-col items-center gap-1 text-text-faint text-xs">
                      {b.icon}{b.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Main Checkout Page (with Suspense boundary) ──────────────────────────────
export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    }>
      <CheckoutPageContent />
    </Suspense>
  )
}
