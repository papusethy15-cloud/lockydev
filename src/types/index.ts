import type { Timestamp } from 'firebase/firestore'

type FirestoreDate = Timestamp | Date | string | null | undefined

export interface CloudinaryImage { public_id?: string; secure_url: string; width?: number; height?: number }

export interface ClientUser {
  uid: string; name: string; email: string; phone?: string
  company?: string
  address?: { line1?: string; city?: string; state?: string; pincode?: string; country?: string }
  gstNumber?: string; avatar?: string
  emailVerified: boolean; isVerified?: boolean; isActive?: boolean
  role: 'client' | 'admin' | 'superadmin'
  createdAt: FirestoreDate; lastLogin?: FirestoreDate; updatedAt?: FirestoreDate
}

export type PackageCategory = 'website' | 'webapp' | 'mobileapp' | 'seo' | 'uiux' | 'maintenance'
export type PricingType = 'onetime' | 'subscription' | 'both'

export interface PackageElement {
  id: string; name: string; description?: string
  price: number; renewal: number
  renewalPeriod: 'monthly' | 'yearly' | 'none'
  isOptional: boolean
}

export interface Package {
  id: string
  name: string; slug: string; category: PackageCategory
  shortDescription: string
  description: string
  thumbnail: string
  gallery: string[]
  videoUrl: string
  features: string[]; techStack: string[]
  isActive: boolean; isFeatured: boolean
  pricingType: PricingType
  pricing: { basePrice: number; discountedPrice: number; currency: string }
  subscriptionPricing: { monthly: number; yearly: number }
  elements: PackageElement[]
  deliveryDays: number; revisions: number; displayOrder: number
  metaTitle: string; metaDescription: string; ogImage: string
  createdAt: FirestoreDate; updatedAt: FirestoreDate
}

export type BillingType = 'onetime' | 'monthly' | 'yearly'
export type OrderStatus = 'pending' | 'confirmed' | 'in_progress' | 'delivered' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'
export type DeliveryStatus = 'not_started' | 'in_progress' | 'review' | 'delivered'
export type SubscriptionStatus = 'active' | 'past_due' | 'paused' | 'cancelled' | 'expired'

export interface RenewalItem {
  elementId: string; elementName: string; amount: number
  dueDate: string; status: 'pending' | 'notified' | 'paid' | 'overdue'
}

export interface Order {
  id: string; invoiceNumber: string; userId: string
  packageId: string; packageName?: string; packageSnapshot?: Partial<Package>
  // Digital product fields (set when order is for a digital product)
  productId?: string          // links to digital_products/{productId}
  productName?: string        // snapshot of product name at time of purchase
  productType?: string        // 'theme' | 'plugin' | 'app' | etc.
  isDigitalProduct?: boolean  // true when order is for a digital product
  selectedElements: string[]
  billingType: BillingType
  status: OrderStatus; paymentStatus: PaymentStatus; paymentId?: string
  paymentMethod?: string      // 'razorpay' | 'stripe' | 'cash' | 'upi' | etc.
  deliveryStatus: DeliveryStatus; deliveryDate?: FirestoreDate
  subtotal: number; tax: number; totalAmount: number; currency: string
  billingAddress?: ClientUser['address']
  renewals: RenewalItem[]; adminNotes?: string
  createdAt: FirestoreDate; updatedAt: FirestoreDate
}

export interface Milestone {
  id: string; orderId: string; title: string; description: string
  status: 'pending' | 'in_progress' | 'completed'
  order: number; dueDate?: string; completedAt?: FirestoreDate; createdAt: FirestoreDate
}

export interface Message {
  id: string; orderId: string; senderId: string
  senderRole: 'client' | 'admin' | 'superadmin'; senderName: string
  message: string; attachments: string[]; readBy: string[]; createdAt: FirestoreDate
}

export interface OrderFile {
  id: string; orderId: string; uploadedBy: string
  uploaderRole: 'client' | 'admin'; name: string
  url: string; type: string; size: number; createdAt: FirestoreDate
}

export interface Subscription {
  id: string; userId: string; packageId: string; packageName?: string; orderId: string
  plan: 'monthly' | 'yearly'; status: SubscriptionStatus
  startDate: FirestoreDate; nextBillingDate: FirestoreDate
  amount: number; currency: string
  gateway: 'razorpay' | 'stripe'; gatewaySubscriptionId: string
  autoRenew: boolean; cancelledAt?: FirestoreDate; createdAt: FirestoreDate; updatedAt: FirestoreDate
}

export interface Payment {
  id: string; orderId: string; userId: string
  gateway: 'razorpay' | 'stripe'; gatewayPaymentId: string; gatewayOrderId?: string
  amount: number; currency: string; status: 'success' | 'failed' | 'refunded'
  method?: string; createdAt: FirestoreDate
}

export interface PortfolioProject {
  id: string; title: string; slug: string
  client?: string; category: PackageCategory
  thumbnail: string; images: string[]
  videoUrl?: string; description: string
  techStack: string[]; liveUrl?: string
  isFeatured: boolean; displayOrder: number
  completedAt?: FirestoreDate; createdAt: FirestoreDate
}

export interface BlogPost {
  id: string; title: string; slug: string
  author: string; authorAvatar?: string
  category: string; tags: string[]
  thumbnail: string; content: string; excerpt: string
  metaTitle: string; metaDescription: string
  isPublished: boolean; publishedAt?: FirestoreDate
  createdAt: FirestoreDate; updatedAt: FirestoreDate; views?: number
}

export interface Testimonial {
  id: string; name: string; company: string; role?: string
  avatar?: string; rating: number; text: string; isActive: boolean
}

export interface CompanySettings {
  companyName: string; tagline: string; logo: string; favicon?: string
  email: string; phone: string; whatsapp: string
  address: { line1: string; city: string; state: string; pincode: string; country: string }
  socialLinks: { facebook: string; instagram: string; twitter: string; linkedin: string; youtube: string; github: string }
  gstNumber?: string; panNumber?: string
  bankDetails?: { bankName: string; accountNumber: string; ifsc: string; holderName: string }
  updatedAt?: FirestoreDate
}

export interface InvoiceSettings {
  invoicePrefix: string; nextInvoiceNumber: number
  termsAndConditions: string; notes: string; footerText: string
  tax: { enabled: boolean; type: string; rate: number }
}

// ── Digital Products ──────────────────────────────────────────────────────────
export type DigitalProductType = 'theme' | 'plugin' | 'app' | 'template' | 'script' | 'other'

export interface DigitalProduct {
  id: string
  name: string; slug: string; type: DigitalProductType; category: string
  shortDescription: string; description: string
  thumbnail: string; previewImages: string[]; demoUrl?: string
  price: number; salePrice?: number; currency: string
  isActive: boolean; isFeatured: boolean
  tags: string[]; techStack: string[]
  version: string; lastUpdated: string
  downloadCount: number; rating: number
  hasDocumentation: boolean; documentationTitle?: string; documentationContent?: string
  metaTitle?: string; metaDescription?: string; ogImage?: string
  displayOrder: number; createdAt: FirestoreDate; updatedAt: FirestoreDate
}

// ── Coupons ───────────────────────────────────────────────────────────────────
export type DiscountType = 'percentage' | 'fixed'
export type CouponScope  = 'all' | 'packages' | 'digital_products'

export interface Coupon {
  id: string
  code: string; description: string
  discountType: DiscountType; discountValue: number
  minOrderValue: number; maxDiscount?: number
  scope: CouponScope
  usageLimit: number; usedCount: number
  isActive: boolean; expiresAt?: string
  createdAt: FirestoreDate
}

// ── Product Reviews ───────────────────────────────────────────────────────────
export interface ProductReview {
  id: string
  productId: string           // digital_products/{productId}
  productName: string
  userId: string              // reviewer's uid
  userName: string            // reviewer's display name
  userAvatar?: string
  orderId: string             // must have a paid order to review
  rating: number              // 1–5
  title: string
  body: string
  isVerifiedPurchase: boolean // always true (we verify via orderId)
  status: 'pending' | 'approved' | 'rejected'
  adminReply?: string
  helpfulCount: number        // upvotes
  createdAt: FirestoreDate
  updatedAt?: FirestoreDate
}

export interface Contact {
  id?: string; name: string; email: string; phone?: string
  subject?: string; message: string
  status?: 'unread' | 'read' | 'replied' | 'converted'
  adminReply?: string; adminNotes?: string; createdAt?: FirestoreDate
}
