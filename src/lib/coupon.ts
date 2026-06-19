/**
 * Coupon validation utility — used by both checkout pages
 * Validates a coupon code against Firestore and returns discount info
 */

import { collection, getDocs, query, where, limit, doc, getDoc } from 'firebase/firestore'
import { db } from './firebase'

export type DiscountType = 'percentage' | 'fixed'
export type CouponScope  = 'all' | 'packages' | 'digital_products'

export interface Coupon {
  id: string
  code: string
  description: string
  discountType: DiscountType
  discountValue: number
  minOrderValue: number
  maxDiscount?: number
  scope: CouponScope
  usageLimit: number
  usedCount: number
  isActive: boolean
  expiresAt?: string
}

export interface CouponResult {
  valid: true
  coupon: Coupon
  discountAmount: number   // final computed discount in ₹
  finalTotal: number       // total after discount
  message: string
}

export interface CouponError {
  valid: false
  error: string
}

/**
 * Fetch and validate a coupon code
 * @param code          — the coupon code entered by user (case-insensitive)
 * @param orderSubtotal — the subtotal BEFORE tax (discount applies to subtotal)
 * @param scope         — 'packages' | 'digital_products' to check applicability
 * @param taxRate       — tax rate % (0 if GST disabled)
 */
export async function validateCoupon(
  code: string,
  orderSubtotal: number,
  scope: 'packages' | 'digital_products',
  taxRate: number = 0
): Promise<CouponResult | CouponError> {
  if (!code.trim()) return { valid: false, error: 'Enter a coupon code' }

  try {
    const snap = await getDocs(
      query(collection(db, 'coupons'),
        where('code', '==', code.trim().toUpperCase()),
        limit(1)
      )
    )

    if (snap.empty) return { valid: false, error: 'Invalid coupon code' }

    const coupon = { id: snap.docs[0].id, ...snap.docs[0].data() } as Coupon

    // Active check
    if (!coupon.isActive) return { valid: false, error: 'This coupon is no longer active' }

    // Expiry check
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return { valid: false, error: 'This coupon has expired' }
    }

    // Usage limit check
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, error: 'This coupon has reached its usage limit' }
    }

    // Minimum order check
    if (coupon.minOrderValue > 0 && orderSubtotal < coupon.minOrderValue) {
      const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
      return { valid: false, error: `Minimum order value of ${fmt(coupon.minOrderValue)} required` }
    }

    // Scope check
    if (coupon.scope !== 'all' && coupon.scope !== scope) {
      const scopeLabel = coupon.scope === 'packages' ? 'service packages' : 'digital products'
      return { valid: false, error: `This coupon only applies to ${scopeLabel}` }
    }

    // Compute discount
    let discountAmount = 0
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round(orderSubtotal * (coupon.discountValue / 100))
      if (coupon.maxDiscount && coupon.maxDiscount > 0) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscount)
      }
    } else {
      discountAmount = Math.min(coupon.discountValue, orderSubtotal)
    }

    const discountedSubtotal = orderSubtotal - discountAmount
    const tax       = taxRate > 0 ? Math.round(discountedSubtotal * (taxRate / 100)) : 0
    const finalTotal = discountedSubtotal + tax

    return {
      valid: true,
      coupon,
      discountAmount,
      finalTotal,
      message: coupon.discountType === 'percentage'
        ? `${coupon.discountValue}% off applied${coupon.maxDiscount ? ` (max ₹${coupon.maxDiscount})` : ''}`
        : `₹${coupon.discountValue} off applied`,
    }
  } catch {
    return { valid: false, error: 'Failed to validate coupon. Please try again.' }
  }
}

/**
 * Fetch tax/GST settings from Firestore settings/invoice
 * Returns { enabled, taxType, taxRate } — cached per render
 */
export interface TaxConfig {
  enabled: boolean   // true when taxType !== 'none'
  taxType: 'gst' | 'vat' | 'none'
  taxRate: number    // e.g. 18
  label: string      // e.g. 'GST (18%)' or 'VAT (20%)'
}

export async function fetchTaxConfig(): Promise<TaxConfig> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'invoice'))
    if (snap.exists()) {
      const d = snap.data()
      const taxType = (d.taxType || 'none') as 'gst' | 'vat' | 'none'
      const taxRate = taxType !== 'none' ? (Number(d.taxRate) || 0) : 0
      return {
        enabled: taxType !== 'none' && taxRate > 0,
        taxType,
        taxRate,
        label: taxType === 'gst'
          ? `GST (${taxRate}%)`
          : taxType === 'vat'
          ? `VAT (${taxRate}%)`
          : 'No Tax',
      }
    }
  } catch { /* fallback below */ }
  return { enabled: false, taxType: 'none', taxRate: 0, label: 'No Tax' }
}

// Re-export for backwards compatibility (renewals page imports this name)
export const fetchPaymentConfig = async (): Promise<{ enabled: boolean; activeGateway: string; currency: string }> => {
  try {
    const { getDoc, doc } = await import('firebase/firestore')
    const { db: firestoreDb } = await import('./firebase')
    const snap = await getDoc(doc(firestoreDb, 'settings', 'payment'))
    if (snap.exists()) {
      const d = snap.data()
      return { enabled: d.enabled ?? false, activeGateway: d.activeGateway ?? 'razorpay', currency: d.currency ?? 'INR' }
    }
  } catch { /* fallthrough */ }
  return { enabled: false, activeGateway: 'razorpay', currency: 'INR' }
}
