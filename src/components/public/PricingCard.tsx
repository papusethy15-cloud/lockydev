'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Check, Star, ArrowRight } from 'lucide-react'
import { fadeUp } from '@/lib/animations'
import { formatCurrency } from '@/lib/utils'
import type { Package } from '@/types'
import type { BillingOption } from './BillingToggle'

interface Props {
  pkg: Package
  billing: BillingOption
  featured?: boolean
}

function resolvePrice(pkg: Package, billing: BillingOption) {
  const base       = pkg.pricing?.basePrice        ?? 0
  const discounted = pkg.pricing?.discountedPrice   ?? 0
  const monthly    = pkg.subscriptionPricing?.monthly ?? 0
  const yearly     = pkg.subscriptionPricing?.yearly  ?? 0
  const type       = pkg.pricingType

  if (type === 'onetime') {
    return { price: discounted > 0 ? discounted : base, period: '', savings: discounted > 0 ? base - discounted : 0 }
  }
  if (type === 'subscription') {
    if (billing === 'yearly' && yearly > 0) return { price: yearly, period: '/yr', savings: monthly > 0 ? monthly * 12 - yearly : 0 }
    return { price: monthly, period: '/mo', savings: 0 }
  }
  // both
  if (billing === 'onetime') return { price: discounted > 0 ? discounted : base, period: '', savings: discounted > 0 ? base - discounted : 0 }
  if (billing === 'yearly' && yearly > 0) return { price: yearly, period: '/yr', savings: monthly > 0 ? monthly * 12 - yearly : 0 }
  return { price: monthly, period: '/mo', savings: 0 }
}

const CAT_COLORS: Record<string, string> = {
  website:'#6C63FF', webapp:'#FF6584', mobileapp:'#10B981',
  seo:'#F59E0B', uiux:'#3B82F6', maintenance:'#EC4899',
}
const CAT_LABELS: Record<string, string> = {
  mobileapp:'Mobile App', uiux:'UI/UX Design', website:'Website',
  webapp:'Web App', seo:'SEO', maintenance:'Maintenance',
}

export default function PricingCard({ pkg, billing, featured = false }: Props) {
  const { price, period, savings } = resolvePrice(pkg, billing)
  const catColor = CAT_COLORS[pkg.category] || '#6C63FF'
  const catLabel = CAT_LABELS[pkg.category] || pkg.category
  const [hovered, setHovered] = useState(false)

  // Use plain CSS hover via state — no Framer Motion whileHover
  // This avoids the stacking context issue that hides text on hover
  const cardStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '20px',
    padding: '1.875rem',
    background: '#1A1A2E',
    border: featured ? '1px solid transparent' : '1px solid rgba(255,255,255,0.08)',
    // Featured gradient border via outline trick (no zIndex issues)
    outline: featured ? '1px solid transparent' : 'none',
    backgroundClip: 'padding-box',
    boxShadow: featured
      ? hovered
        ? '0 0 80px rgba(108,99,255,0.4), 0 0 0 1px #6C63FF'
        : '0 0 50px rgba(108,99,255,0.25), 0 0 0 1px #6C63FF'
      : hovered
        ? '0 12px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(108,99,255,0.25)'
        : '0 4px 24px rgba(0,0,0,0.3)',
    transform: featured
      ? hovered ? 'scale(1.03) translateY(-8px)' : 'scale(1.03)'
      : hovered ? 'translateY(-8px)' : 'none',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'default',
  }

  return (
    <motion.div
      variants={fadeUp}
      style={cardStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Featured: gradient top border line */}
      {featured && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
          borderRadius: '20px 20px 0 0',
          background: 'linear-gradient(135deg,#6C63FF,#FF6584)',
        }} />
      )}

      {/* Most Popular badge */}
      {featured && (
        <div style={{
          position: 'absolute', top: '-1rem', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: '0.375rem', whiteSpace: 'nowrap',
          padding: '0.375rem 1rem', borderRadius: '9999px',
          background: 'linear-gradient(135deg,#6C63FF,#FF6584)',
          color: '#fff', fontSize: '0.75rem', fontWeight: 700,
          boxShadow: '0 4px 20px rgba(108,99,255,0.5)',
          zIndex: 10,
        }}>
          <Star size={11} fill="white" /> Most Popular
        </div>
      )}

      {/* Category badge + name + description */}
      <div style={{ marginBottom: '1.25rem' }}>
        <span style={{
          display: 'inline-block', padding: '0.2rem 0.625rem', borderRadius: '9999px',
          fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.04em', marginBottom: '0.625rem',
          background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}35`,
        }}>
          {catLabel}
        </span>
        <h3 style={{
          fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700,
          fontSize: '1.125rem', color: '#F1F1F1', marginBottom: '0.375rem', lineHeight: 1.3,
        }}>
          {pkg.name}
        </h3>
        <p style={{ color: '#8B8FA8', fontSize: '0.8125rem', lineHeight: 1.6 }}>
          {pkg.shortDescription}
        </p>
      </div>

      {/* Price */}
      <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {price > 0 ? (
          <>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.25rem' }}>
              <span style={{
                fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 800,
                fontSize: '2.25rem', lineHeight: 1, color: '#F1F1F1',
              }}>
                {formatCurrency(price)}
              </span>
              {period && (
                <span style={{ color: '#8B8FA8', fontSize: '0.875rem', marginBottom: '0.2rem' }}>
                  {period}
                </span>
              )}
            </div>
            {savings > 0 && (
              <p style={{ color: '#10B981', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.3rem' }}>
                Save {formatCurrency(savings)}{period === '/yr' ? '/year' : ''}
              </p>
            )}
            {/* Available billing type pills */}
            <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.625rem', flexWrap: 'wrap' }}>
              {(pkg.pricingType === 'both' || pkg.pricingType === 'onetime') && (
                <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', background: 'rgba(108,99,255,0.1)', color: '#6C63FF', border: '1px solid rgba(108,99,255,0.2)', fontWeight: 600 }}>One-Time</span>
              )}
              {(pkg.pricingType === 'both' || pkg.pricingType === 'subscription') && (pkg.subscriptionPricing?.monthly || 0) > 0 && (
                <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)', fontWeight: 600 }}>Monthly</span>
              )}
              {(pkg.pricingType === 'both' || pkg.pricingType === 'subscription') && (pkg.subscriptionPricing?.yearly || 0) > 0 && (
                <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)', fontWeight: 600 }}>Yearly</span>
              )}
            </div>
          </>
        ) : (
          <p style={{ fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 700, fontSize: '1.5rem', color: '#8B8FA8' }}>
            Get a Quote
          </p>
        )}
        <p style={{ color: '#4A4D6A', fontSize: '0.75rem', marginTop: '0.5rem' }}>
          {pkg.deliveryDays} day delivery · {pkg.revisions} revision{pkg.revisions !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Features */}
      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', flex: 1, marginBottom: '1.5rem', listStyle: 'none', padding: 0 }}>
        {pkg.features?.slice(0, 6).map((f, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.875rem', color: '#8B8FA8', lineHeight: 1.5 }}>
            <Check size={14} style={{ color: '#10B981', flexShrink: 0, marginTop: '0.2rem' }} />
            {f}
          </li>
        ))}
        {(pkg.features?.length || 0) > 6 && (
          <li style={{ color: '#4A4D6A', fontSize: '0.75rem', paddingLeft: '1.375rem' }}>
            +{pkg.features.length - 6} more features included
          </li>
        )}
      </ul>

      {/* CTA */}
      <Link
        href={`/packages/${pkg.slug}`}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
          padding: '0.75rem 1.5rem', borderRadius: '12px',
          fontFamily: 'var(--font-jakarta,sans-serif)', fontWeight: 600, fontSize: '0.9375rem',
          textDecoration: 'none',
          ...(featured
            ? { background: 'linear-gradient(135deg,#6C63FF,#FF6584)', color: '#fff', border: 'none', boxShadow: '0 4px 20px rgba(108,99,255,0.4)' }
            : { background: 'rgba(108,99,255,0.1)', color: '#6C63FF', border: '1px solid rgba(108,99,255,0.3)' }
          ),
        }}
      >
        Get Started <ArrowRight size={15} />
      </Link>
    </motion.div>
  )
}
