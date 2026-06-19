'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ChevronRight, Star, Download, ExternalLink, ShoppingCart,
  FileText, CheckCircle2, Layout, Plug, Smartphone, Package,
  Zap, MessageCircle, Phone, AlertCircle, Lock, Tag, X, Percent, Loader2 as CLoader,
} from 'lucide-react'
import ProductReviews from '@/components/public/ProductReviews'
import { useAuth } from '@/hooks/useAuth'
import { formatCurrency } from '@/lib/utils'
import { validateCoupon, fetchTaxConfig, type TaxConfig, type CouponResult } from '@/lib/coupon'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import toast from 'react-hot-toast'

type ProductType = 'theme' | 'plugin' | 'app' | 'template' | 'script' | 'other'

interface DigitalProduct {
  id: string; name: string; slug: string; type: ProductType
  shortDescription: string; description: string; thumbnail: string
  previewImages: string[]; demoUrl?: string
  price: number; salePrice?: number; currency: string
  isActive: boolean; isFeatured: boolean; tags: string[]
  techStack: string[]; version: string; lastUpdated: string
  downloadCount: number; rating: number; hasDocumentation: boolean
  documentationTitle?: string
}

interface CompanyContact { whatsapp: string; phone: string; email: string; companyName: string }
interface PaymentConfig  { enabled: boolean; activeGateway: string }

const TYPE_META: Record<ProductType, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  theme:    { label: 'Theme',    icon: <Layout size={14} />,     color: '#A78BFA', bg: 'rgba(167,139,250,0.12)' },
  plugin:   { label: 'Plugin',   icon: <Plug size={14} />,       color: '#60A5FA', bg: 'rgba(96,165,250,0.12)' },
  app:      { label: 'App',      icon: <Smartphone size={14} />, color: '#34D399', bg: 'rgba(52,211,153,0.12)' },
  template: { label: 'Template', icon: <Package size={14} />,    color: '#FBBF24', bg: 'rgba(251,191,36,0.12)' },
  script:   { label: 'Script',   icon: <Zap size={14} />,        color: '#F472B6', bg: 'rgba(244,114,182,0.12)' },
  other:    { label: 'Other',    icon: <Package size={14} />,    color: '#94A3B8', bg: 'rgba(148,163,184,0.12)' },
}

export default function ProductDetailClient({
  product, related,
}: { product: DigitalProduct; related: DigitalProduct[] }) {
  const { user } = useAuth()
  const router   = useRouter()

  const [activeImage, setActiveImage] = useState(0)
  const [payConfig,   setPayConfig]   = useState<PaymentConfig>({ enabled: false, activeGateway: 'razorpay' })
  const [company,     setCompany]     = useState<CompanyContact>({ whatsapp: '910000000000', phone: '', email: '', companyName: 'LockyDev' })
  const [paying,      setPaying]      = useState(false)
  const [taxConfig,   setTaxConfig]   = useState<TaxConfig>({ enabled: false, taxType: 'none', taxRate: 0, label: 'No Tax' })
  const [couponResult,setCouponResult]= useState<CouponResult | null>(null)
  const [couponCode,  setCouponCode]  = useState('')
  const [checkingCpn, setCheckingCpn]= useState(false)

  const allImages = [product.thumbnail, ...(product.previewImages || [])].filter(Boolean)
  const tm        = TYPE_META[product.type] || TYPE_META.other
  const displayPrice = product.salePrice && product.salePrice < product.price ? product.salePrice : product.price
  const hasDiscount  = product.salePrice && product.salePrice < product.price

  useEffect(() => {
    const load = async () => {
      try {
        const [paySnap, coSnap] = await Promise.all([
          getDoc(doc(db, 'settings', 'payment')),
          getDoc(doc(db, 'settings', 'company')),
        ])
        if (paySnap.exists()) setPayConfig({ enabled: paySnap.data().enabled ?? false, activeGateway: paySnap.data().activeGateway ?? 'razorpay' })
        if (coSnap.exists()) {
          const d = coSnap.data()
          setCompany({ whatsapp: d.whatsapp || '910000000000', phone: d.phone || '', email: d.email || '', companyName: d.companyName || 'LockyDev' })
        }
      } catch { /* use defaults */ }
      // Fetch tax config
      const tc = await fetchTaxConfig()
      setTaxConfig(tc)
    }
    load()
  }, [])

  // ── Price computation (outside handleBuy) ─────────────────────────────────
  const discount  = couponResult ? couponResult.discountAmount : 0
  const discSub   = displayPrice - discount
  const tax       = taxConfig.enabled ? Math.round(discSub * (taxConfig.taxRate / 100)) : 0
  const total     = discSub + tax

  const applyCoupon = async () => {
    if (!couponCode.trim()) return toast.error('Enter a coupon code')
    setCheckingCpn(true)
    const result = await validateCoupon(couponCode.trim(), displayPrice, 'digital_products', taxConfig.taxRate)
    setCheckingCpn(false)
    if (result.valid) { setCouponResult(result); toast.success(result.message) }
    else toast.error(result.error)
  }

  const msgText = encodeURIComponent(
    `Hi ${company.companyName}! I'd like to purchase:\n📦 *${product.name}* (${tm.label})\n💰 Price: ${formatCurrency(displayPrice, product.currency)}\n\nPlease share payment details.`
  )
  const waNumber = company.whatsapp.replace(/[^0-9]/g, '')

  async function handleBuy() {
    if (!user) { router.push(`/login?redirect=/store/${product.slug}`); return }
    if (!payConfig.enabled) {
      toast.error('Online payment not enabled. Please contact us via WhatsApp.')
      return
    }
    setPaying(true)
    try {
      const { getFunctions, httpsCallable } = await import('firebase/functions')
      const functions = getFunctions()

      if (payConfig.activeGateway === 'razorpay' || payConfig.activeGateway === 'both') {
        // Razorpay flow — pass productId so Cloud Function creates order with productId
        const createOrder = httpsCallable(functions, 'createRazorpayOrder')
        const res: any    = await createOrder({
          packageId: product.id,   // reuse packageId field for product lookup
          productId: product.id,   // explicit productId for digital product tracking
          isDigitalProduct: true,
          billingType: 'onetime',
          selectedElements: [],
          amount: total,
        })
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
          name: company.companyName, description: product.name,
          order_id: razorpayOrderId,
          prefill: { name: user.name, email: user.email, contact: user.phone || '' },
          theme: { color: '#6C63FF' },
          handler: async (response: any) => {
            const verify = httpsCallable(functions, 'verifyRazorpayPayment')
            const vRes: any = await verify({
              razorpayOrderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              packageId:        product.id,
              productId:        product.id,
              productName:      product.name,
              productType:      product.type,
              isDigitalProduct: true,
              billingType:      'onetime',
              selectedElements: [],
              totalAmount:      total,
            })
            toast.success('Purchase successful! Access your documentation in the dashboard.')
            router.push('/dashboard/docs')
          },
          modal: { ondismiss: () => { setPaying(false); toast.error('Payment cancelled') } },
        })
        rzp.open()
        return
      }

      // Stripe flow
      const createPI = httpsCallable(functions, 'createStripePaymentIntent')
      const piRes: any = await createPI({
        packageId: product.id, productId: product.id,
        isDigitalProduct: true, billingType: 'onetime',
        selectedElements: [], amount: total,
      })
      const { loadStripe } = await import('@stripe/stripe-js')
      const stripe = await loadStripe(piRes.data.publishableKey)
      if (!stripe) throw new Error('Stripe failed to load')
      const { error, paymentIntent } = await stripe.confirmPayment({
        clientSecret: piRes.data.clientSecret,
        confirmParams: { return_url: `${window.location.origin}/dashboard/docs` },
        redirect: 'if_required',
      })
      if (error) { toast.error(error.message || 'Payment failed') }
      else if (paymentIntent?.status === 'succeeded') {
        const confirm = httpsCallable(functions, 'confirmStripePayment')
        await confirm({ paymentIntentId: paymentIntent.id, packageId: product.id, productId: product.id, isDigitalProduct: true, billingType: 'onetime', selectedElements: [], totalAmount: total })
        toast.success('Purchase successful! Access your documentation in the dashboard.')
        router.push('/dashboard/docs')
      }
    } catch (e: any) {
      toast.error(e?.message?.includes('not-found') ? 'Payment service unavailable. Contact us via WhatsApp.' : e?.message || 'Payment failed')
    } finally {
      setPaying(false)
    }
  }

  return (
    <section className="pt-24 pb-16">
      <div className="container max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-text-faint mb-8">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/store" className="hover:text-primary transition-colors">Store</Link>
          <ChevronRight size={12} />
          <span className="text-text-muted capitalize">{tm.label}s</span>
          <ChevronRight size={12} />
          <span className="text-text-muted truncate max-w-[180px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left col — images + description */}
          <div className="lg:col-span-2 space-y-6">

            {/* Image gallery */}
            <div className="space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)] aspect-video bg-bg-card">
                {allImages[activeImage]
                  ? <img src={allImages[activeImage]} alt={product.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><Package size={64} className="text-text-faint" /></div>
                }
              </div>
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, i) => (
                    <button key={i} onClick={() => setActiveImage(i)}
                      className={`flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage ? 'border-primary' : 'border-[rgba(255,255,255,0.08)] hover:border-primary/40'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="font-heading font-bold text-lg mb-4">About This Product</h2>
              <div className="prose prose-invert prose-sm max-w-none text-text-muted leading-relaxed"
                dangerouslySetInnerHTML={{ __html: product.description || product.shortDescription }} />
            </div>

            {/* Tech stack */}
            {product.techStack?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-heading font-bold text-base mb-3">Built With</h2>
                <div className="flex flex-wrap gap-2">
                  {product.techStack.map(t => (
                    <span key={t} className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-3 py-1.5 rounded-lg">
                      <CheckCircle2 size={11} /> {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map(t => (
                  <span key={t} className="flex items-center gap-1 text-xs text-text-faint bg-bg-card border border-[rgba(255,255,255,0.08)] px-2.5 py-1 rounded-lg">
                    <Tag size={10} /> {t}
                  </span>
                ))}
              </div>
            )}

            {/* Documentation notice */}
            {product.hasDocumentation && (
              <div className="flex items-start gap-3 p-5 rounded-2xl bg-info/10 border border-info/20">
                <FileText size={20} className="text-info flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-info">Documentation Included</p>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">
                    After purchase, you'll get access to full documentation — installation guides, configuration, API references, and changelogs — in your client dashboard under <strong>My Docs</strong>.
                  </p>
                  {user && (
                    <Link href="/dashboard/docs" className="inline-flex items-center gap-1.5 text-xs text-info font-semibold mt-2 hover:underline">
                      <FileText size={11} /> View My Docs →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Reviews */}
            <ProductReviews productId={product.id} productName={product.name} />

            {/* Related */}
            {related.length > 0 && (
              <div>
                <h2 className="font-heading font-bold text-lg mb-4">Related Products</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {related.map(r => {
                    const rtm = TYPE_META[r.type] || TYPE_META.other
                    return (
                      <Link key={r.id} href={`/store/${r.slug}`}
                        className="card p-4 hover:border-primary/30 transition-all group">
                        {r.thumbnail && <img src={r.thumbnail} alt={r.name} className="w-full h-24 object-cover rounded-xl mb-3" />}
                        <span className="text-xs font-semibold" style={{ color: rtm.color }}>{rtm.label}</span>
                        <p className="font-semibold text-sm text-text-primary mt-1 group-hover:text-primary transition-colors">{r.name}</p>
                        <p className="text-xs text-text-faint mt-1">{formatCurrency(r.salePrice && r.salePrice < r.price ? r.salePrice : r.price, r.currency)}</p>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right col — purchase sidebar */}
          <div>
            <div className="sticky top-24 space-y-4">
              {/* Product header */}
              <div className="card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{ color: tm.color, background: tm.bg }}>
                    {tm.icon} {tm.label}
                  </span>
                  {product.isFeatured && <span className="flex items-center gap-1 text-xs text-warning bg-warning/10 px-2 py-0.5 rounded-full font-semibold"><Star size={10} fill="currentColor" /> Featured</span>}
                </div>

                <h1 className="font-heading font-extrabold text-xl text-text-primary leading-snug">{product.name}</h1>
                <p className="text-text-faint text-sm">{product.shortDescription}</p>

                {/* Meta info */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Version', value: `v${product.version}` },
                    { label: 'Downloads', value: String(product.downloadCount || 0) },
                    { label: 'Last Updated', value: product.lastUpdated ? new Date(product.lastUpdated).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—' },
                    { label: 'Documentation', value: product.hasDocumentation ? 'Included' : 'None' },
                  ].map(m => (
                    <div key={m.label} className="bg-bg-surface rounded-xl p-3">
                      <p className="text-text-faint mb-0.5">{m.label}</p>
                      <p className="font-semibold text-text-primary">{m.value}</p>
                    </div>
                  ))}
                </div>

                {/* Price */}
                <div className="border-t border-[rgba(255,255,255,0.06)] pt-4">
                  {/* Price breakdown */}
                  <div className="space-y-1.5 text-sm mb-4">
                    <div className="flex items-end gap-3">
                      <span className="font-heading font-extrabold text-3xl text-text-primary">
                        {formatCurrency(total, product.currency)}
                      </span>
                      {hasDiscount && (
                        <span className="text-text-faint line-through text-base mb-1">
                          {formatCurrency(product.price, product.currency)}
                        </span>
                      )}
                    </div>
                    {(discount > 0 || taxConfig.enabled) && (
                      <div className="space-y-1 text-xs text-text-faint border-t border-[rgba(255,255,255,0.06)] pt-2">
                        <div className="flex justify-between">
                          <span>Base price</span><span>{formatCurrency(displayPrice, product.currency)}</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between text-success">
                            <span className="flex items-center gap-1"><Tag size={10} /> Coupon</span>
                            <span>− {formatCurrency(discount)}</span>
                          </div>
                        )}
                        {taxConfig.enabled && (
                          <div className="flex justify-between">
                            <span>{taxConfig.label}</span><span>{formatCurrency(tax)}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Coupon input */}
                  {couponResult ? (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-success/10 border border-success/20 mb-3">
                      <div className="flex items-center gap-2">
                        <Tag size={12} className="text-success" />
                        <div>
                          <p className="text-xs font-bold text-success">{couponResult.coupon.code}</p>
                          <p className="text-xs text-text-faint">{couponResult.message}</p>
                        </div>
                      </div>
                      <button onClick={() => { setCouponResult(null); setCouponCode('') }}
                        className="p-1 rounded-lg text-text-faint hover:text-danger transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2 mb-3">
                      <div className="relative flex-1">
                        <Tag size={11} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint pointer-events-none" />
                        <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                          placeholder="Coupon code"
                          className="w-full bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-xl pl-8 pr-3 py-2 text-xs text-text-primary placeholder:text-text-faint outline-none focus:border-primary/40 font-mono uppercase" />
                      </div>
                      <button onClick={applyCoupon} disabled={checkingCpn}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/20 transition-all">
                        {checkingCpn ? <CLoader size={11} className="animate-spin" /> : <Percent size={11} />}
                        Apply
                      </button>
                    </div>
                  )}

                  {/* Buy / Contact CTAs */}
                  {payConfig.enabled ? (
                    <div className="space-y-3">
                      <button onClick={handleBuy} disabled={paying}
                        className="btn btn-primary w-full justify-center gap-2">
                        {paying ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ShoppingCart size={16} />}
                        {paying ? 'Processing…' : `Buy Now — ${formatCurrency(displayPrice, product.currency)}`}
                      </button>
                      <div className="flex items-center justify-center gap-1.5 text-xs text-text-faint">
                        <Lock size={11} /> Secure payment · Instant access
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-warning/10 border border-warning/20 text-xs text-warning">
                        <AlertCircle size={12} className="flex-shrink-0 mt-0.5" />
                        Contact us to purchase — we accept UPI, bank transfer, and cash.
                      </div>
                      <a href={`https://wa.me/${waNumber}?text=${msgText}`} target="_blank" rel="noopener noreferrer"
                        className="btn btn-whatsapp w-full justify-center gap-2 text-sm font-semibold">
                        <MessageCircle size={16} /> Order via WhatsApp
                      </a>
                      {company.phone && (
                        <a href={`tel:${company.phone.replace(/\s/g,'')}`}
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[rgba(255,255,255,0.08)] text-sm text-text-muted hover:border-primary/40 hover:text-primary transition-all">
                          <Phone size={14} /> {company.phone}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Demo link */}
                {product.demoUrl && (
                  <a href={product.demoUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[rgba(255,255,255,0.08)] text-sm text-text-muted hover:border-primary/40 hover:text-primary transition-all">
                    <ExternalLink size={14} /> View Live Demo
                  </a>
                )}
              </div>

              {/* What you get */}
              <div className="card p-5 space-y-3">
                <p className="text-sm font-semibold text-text-primary">What You Get</p>
                {[
                  'Lifetime access to source code',
                  'All future version updates',
                  product.hasDocumentation ? 'Full documentation in your dashboard' : null,
                  'Priority email support',
                  'Commercial use license',
                ].filter(Boolean).map(f => (
                  <div key={f!} className="flex items-center gap-2 text-sm text-text-muted">
                    <CheckCircle2 size={14} className="text-success flex-shrink-0" /> {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
