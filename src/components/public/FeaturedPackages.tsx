'use client'
import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { stagger, viewportOnce } from '@/lib/animations'
import SectionHeading from './SectionHeading'
import BillingToggle, { type BillingOption } from './BillingToggle'
import PricingCard from './PricingCard'
import { getFeaturedPackages } from '@/lib/firestore'
import type { Package } from '@/types'

// Skeleton card shown while loading
function SkeletonCard() {
  return (
    <div style={{ background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', padding:'1.875rem' }}>
      <div style={{ height:'1rem', borderRadius:'6px', background:'rgba(255,255,255,0.06)', width:'30%', marginBottom:'0.75rem' }} />
      <div style={{ height:'1.5rem', borderRadius:'6px', background:'rgba(255,255,255,0.08)', width:'70%', marginBottom:'0.5rem' }} />
      <div style={{ height:'0.875rem', borderRadius:'6px', background:'rgba(255,255,255,0.04)', width:'90%', marginBottom:'1.5rem' }} />
      <div style={{ height:'2.5rem', borderRadius:'8px', background:'rgba(255,255,255,0.06)', width:'50%', marginBottom:'1.25rem' }} />
      {[80,90,75,85,70].map((w,i) => (
        <div key={i} style={{ height:'0.8rem', borderRadius:'4px', background:'rgba(255,255,255,0.04)', width:`${w}%`, marginBottom:'0.625rem' }} />
      ))}
      <div style={{ height:'2.75rem', borderRadius:'12px', background:'rgba(108,99,255,0.08)', border:'1px solid rgba(108,99,255,0.15)', marginTop:'1.5rem' }} />
    </div>
  )
}

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading,  setLoading]  = useState(true)
  const [billing,  setBilling]  = useState<BillingOption>('monthly')

  useEffect(() => {
    // Fetch packages where isFeatured === true from 'packages' collection
    // Admin sets this in: Admin Dashboard → Packages → Edit Package → Featured toggle ON
    getFeaturedPackages()
      .then(data => setPackages(data))
      .catch(() => setPackages([]))
      .finally(() => setLoading(false))
  }, [])

  // Determine which billing options to show based on what packages support
  const supportedBillings = useMemo(() => {
    if (!packages.length) return { onetime: true, monthly: true, yearly: true }
    const hasOnetime      = packages.some(p => p.pricingType === 'onetime'      || p.pricingType === 'both')
    const hasSubscription = packages.some(p => p.pricingType === 'subscription' || p.pricingType === 'both')
    const hasMonthly      = hasSubscription && packages.some(p => (p.subscriptionPricing?.monthly || 0) > 0)
    const hasYearly       = hasSubscription && packages.some(p => (p.subscriptionPricing?.yearly  || 0) > 0)
    return { onetime: hasOnetime, monthly: hasMonthly, yearly: hasYearly }
  }, [packages])

  // Auto-set billing to first supported option when packages load
  useEffect(() => {
    if (!packages.length) return
    if (supportedBillings.monthly)      setBilling('monthly')
    else if (supportedBillings.yearly)  setBilling('yearly')
    else if (supportedBillings.onetime) setBilling('onetime')
  }, [packages, supportedBillings])

  return (
    <section style={{ padding:'5rem 0', background:'linear-gradient(to bottom,transparent,rgba(108,99,255,0.025),transparent)' }}>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>

        {/* Header */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'1.5rem', marginBottom:'3.5rem' }}>
          <SectionHeading
            eyebrow="Pricing"
            title="Our Most Popular Plans"
            titleGradient="Most Popular Plans"
            subtitle="Transparent pricing, no hidden fees. Choose the plan that fits your business."
          />
          {/* Show billing toggle only when packages are loaded */}
          {!loading && packages.length > 0 && (
            <BillingToggle
              value={billing}
              onChange={setBilling}
              showOnetime={supportedBillings.onetime}
              showMonthly={supportedBillings.monthly}
              showYearly={supportedBillings.yearly}
            />
          )}
        </div>

        {/* Loading — show 3 skeleton cards */}
        {loading && (
          <div className="pricing-grid" style={{ display:'grid', gap:'1.5rem', alignItems:'start' }}>
            <SkeletonCard /><SkeletonCard /><SkeletonCard />
          </div>
        )}

        {/* No featured packages — guide admin */}
        {!loading && packages.length === 0 && (
          <div style={{ textAlign:'center', padding:'4rem 2rem', background:'#1A1A2E', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px' }}>
            <div style={{ width:'3.5rem', height:'3.5rem', borderRadius:'16px', background:'rgba(108,99,255,0.1)', border:'1px solid rgba(108,99,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            </div>
            <p style={{ fontFamily:'var(--font-jakarta,sans-serif)', fontWeight:600, color:'#F1F1F1', marginBottom:'0.5rem' }}>
              No featured packages yet
            </p>
            <p style={{ color:'#8B8FA8', fontSize:'0.875rem' }}>
              Go to Admin → Packages → Edit a package → toggle <strong style={{ color:'#6C63FF' }}>Featured</strong> ON
            </p>
          </div>
        )}

        {/* Real packages from Firestore */}
        {!loading && packages.length > 0 && (
          <motion.div
            variants={stagger} initial="hidden" whileInView="visible" viewport={viewportOnce}
            className="pricing-grid"
            style={{ display:'grid', gap:'1.5rem', alignItems:'start', paddingTop:'1rem' }}
          >
            {packages.map((pkg) => (
              <PricingCard
                key={pkg.id}
                pkg={pkg}
                billing={billing}
                // Use pkg.isFeatured from database — admin marks which one is "Most Popular"
                featured={pkg.isFeatured && packages.filter(p => p.isFeatured).length === 1
                  ? true  // only 1 is featured → highlight it
                  : packages.indexOf(pkg) === Math.floor((packages.length - 1) / 2) // middle card fallback
                }
              />
            ))}
          </motion.div>
        )}

        <div style={{ textAlign:'center', marginTop:'2.5rem' }}>
          <Link href="/packages" style={{
            display:'inline-flex', alignItems:'center', gap:'0.5rem',
            padding:'0.625rem 1.25rem', borderRadius:'10px',
            fontSize:'0.875rem', fontWeight:600, color:'#8B8FA8', textDecoration:'none',
          }}>
            View All Packages <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
