import { db } from './firebase'
import {
  collection, doc, getDoc, getDocs, addDoc,
  query, where, orderBy, limit, serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'
import type {
  Package, PortfolioProject, BlogPost, Testimonial,
  CompanySettings, Contact, Order, Milestone, Message,
  OrderFile, Subscription, InvoiceSettings, Payment,
} from '@/types'

// ─── Packages ─────────────────────────────────────────────────────────────────
// Simplified queries — avoid composite indexes (where + orderBy)
// Sort in JS after fetching

export async function getFeaturedPackages(): Promise<Package[]> {
  try {
    // Simple single-field query — no composite index needed
    const snap = await getDocs(
      query(collection(db, 'packages'), where('isFeatured', '==', true))
    )
    const all = snap.docs.map(d => ({ id: d.id, ...d.data() } as Package))
    // Filter active and sort in JS
    return all
      .filter(p => p.isActive !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .slice(0, 3)
  } catch (e) {
    console.error('getFeaturedPackages:', e)
    return []
  }
}

export async function getAllPackages(category?: string): Promise<Package[]> {
  try {
    const snap = await getDocs(collection(db, 'packages'))
    let all = snap.docs.map(d => ({ id: d.id, ...d.data() } as Package))
    if (category && category !== 'all') all = all.filter(p => p.category === category)
    return all
      .filter(p => p.isActive !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch (e) {
    console.error('getAllPackages:', e)
    return []
  }
}

export async function getPackageBySlug(slug: string): Promise<Package | null> {
  try {
    const snap = await getDocs(
      query(collection(db, 'packages'), where('slug', '==', slug), limit(1))
    )
    if (snap.empty) return null
    return { id: snap.docs[0].id, ...snap.docs[0].data() } as Package
  } catch (e) {
    console.error('getPackageBySlug:', e)
    return null
  }
}

// Helper: get display price for a package
export function getPackagePrice(pkg: Package, billing: 'onetime' | 'monthly' | 'yearly'): number {
  if (billing === 'monthly') return pkg.subscriptionPricing?.monthly ?? 0
  if (billing === 'yearly')  return pkg.subscriptionPricing?.yearly  ?? 0
  const base      = pkg.pricing?.basePrice       ?? 0
  const discounted = pkg.pricing?.discountedPrice ?? 0
  return discounted > 0 ? discounted : base
}

// ─── Portfolio ─────────────────────────────────────────────────────────────────
export async function getFeaturedProjects(): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'portfolio'), where('isFeatured', '==', true))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as PortfolioProject))
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch (e) {
    console.error('getFeaturedProjects:', e)
    return []
  }
}

export async function getAllProjects(category?: string): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(collection(db, 'portfolio'))
    let all = snap.docs.map(d => ({ id: d.id, ...d.data() } as PortfolioProject))
    if (category) all = all.filter(p => p.category === category)
    return all.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  } catch (e) {
    console.error('getAllProjects:', e)
    return []
  }
}

export async function getProjectBySlug(slug: string): Promise<PortfolioProject | null> {
  try {
    const snap = await getDocs(
      query(collection(db, 'portfolio'), where('slug', '==', slug), limit(1))
    )
    return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() } as PortfolioProject
  } catch (e) { return null }
}

// ─── Blog ───────────────────────────────────────────────────────────────────────
// Collection: 'blogs' (admin writes to 'blogs')
export async function getRecentPosts(n = 3): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'blogs'), where('isPublished', '==', true))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as BlogPost))
      .sort((a, b) => {
        const ta = a.publishedAt?.seconds ?? 0
        const tb = b.publishedAt?.seconds ?? 0
        return tb - ta
      })
      .slice(0, n)
  } catch (e) {
    console.error('getRecentPosts:', e)
    return []
  }
}

export async function getAllPosts(category?: string): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'blogs'), where('isPublished', '==', true))
    )
    let all = snap.docs.map(d => ({ id: d.id, ...d.data() } as BlogPost))
    if (category) all = all.filter(p => p.category?.toLowerCase() === category.toLowerCase())
    return all.sort((a, b) => (b.publishedAt?.seconds ?? 0) - (a.publishedAt?.seconds ?? 0))
  } catch (e) { return [] }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const snap = await getDocs(
      query(collection(db, 'blogs'), where('slug', '==', slug), limit(1))
    )
    return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() } as BlogPost
  } catch (e) { return null }
}

// ─── Testimonials ──────────────────────────────────────────────────────────────
export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'testimonials'), where('isActive', '==', true))
    )
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Testimonial))
  } catch (e) { return [] }
}

// ─── Settings — company info for public pages ──────────────────────────────────
// NOTE: Firestore rules restrict settings to admin only.
// Public site should NOT call this unless rules are updated.
// Company info (logo, phone etc.) is hardcoded in Footer/Navbar for now.
export async function getCompanySettings(): Promise<CompanySettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'company'))
    return snap.exists() ? (snap.data() as CompanySettings) : null
  } catch (e) { return null }
}

export async function getInvoiceSettings(): Promise<InvoiceSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'invoice'))
    return snap.exists() ? (snap.data() as InvoiceSettings) : null
  } catch (e) { return null }
}

// ─── Contact form ──────────────────────────────────────────────────────────────
export async function submitContact(data: Omit<Contact, 'id' | 'status' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db, 'contacts'), {
    ...data,
    source:     data.source || 'website',  // 'website' | 'dashboard' so admin can filter
    status:     'unread',
    adminReply: '',
    adminNotes: '',
    isRead:     false,
    createdAt:  serverTimestamp(),
    updatedAt:  serverTimestamp(),
  })
  return ref.id
}

// ─── Client orders ─────────────────────────────────────────────────────────────
export async function getClientOrders(userId: string): Promise<Order[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'orders'), where('userId', '==', userId))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Order))
      .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
  } catch (e) { return [] }
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  try {
    const snap = await getDoc(doc(db, 'orders', orderId))
    return snap.exists() ? { id: snap.id, ...snap.data() } as Order : null
  } catch (e) { return null }
}

// ─── Order subcollections ──────────────────────────────────────────────────────
export async function getOrderMilestones(orderId: string): Promise<Milestone[]> {
  try {
    const snap = await getDocs(collection(db, 'order_milestones', orderId, 'milestones'))
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Milestone))
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  } catch (e) { return [] }
}

export async function getOrderFiles(orderId: string): Promise<OrderFile[]> {
  try {
    const snap = await getDocs(collection(db, 'order_files', orderId, 'files'))
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as OrderFile))
  } catch (e) { return [] }
}

export function listenToOrderMessages(orderId: string, cb: (msgs: Message[]) => void) {
  const q = query(collection(db, 'order_messages', orderId, 'messages'), orderBy('createdAt'))
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message))),
    () => cb([])
  )
}

export async function sendOrderMessage(
  orderId: string, senderId: string, senderName: string,
  senderRole: 'client' | 'admin', message: string, attachments: string[] = []
) {
  await addDoc(collection(db, 'order_messages', orderId, 'messages'), {
    orderId, senderId, senderName, senderRole, message,
    attachments, readBy: [senderId], createdAt: serverTimestamp(),
  })
}

// ─── Subscriptions ─────────────────────────────────────────────────────────────
export async function getClientSubscriptions(userId: string): Promise<Subscription[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'subscriptions'), where('userId', '==', userId))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Subscription))
      .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
  } catch (e) { return [] }
}

export async function getClientPayments(userId: string): Promise<Payment[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'payments'), where('userId', '==', userId))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Payment))
      .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
  } catch (e) { return [] }
}

export async function getClientRenewals(userId: string): Promise<{orderId:string; packageName:string; elementId:string; elementName:string; amount:number; dueDate:string; status:string}[]> {
  try {
    const orders = await getClientOrders(userId)
    const renewals: {orderId:string; packageName:string; elementId:string; elementName:string; amount:number; dueDate:string; status:string}[] = []
    orders.forEach(order => {
      if (order.renewals && Array.isArray(order.renewals)) {
        order.renewals.forEach((r: Record<string, unknown>) => {
          renewals.push({
            orderId: order.id,
            packageName: order.packageName || '',
            elementId: String(r.elementId || ''),
            elementName: String(r.elementName || ''),
            amount: Number(r.amount || 0),
            dueDate: String(r.dueDate || ''),
            status: String(r.status || 'pending'),
          })
        })
      }
    })
    return renewals.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
  } catch { return [] }
}

export async function submitSupportMessage(data: {
  userId: string; userName: string; userEmail: string;
  subject: string; message: string; orderId?: string
}): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'contacts'), {
      name: data.userName,
      email: data.userEmail,
      subject: data.subject,
      message: data.message,
      userId: data.userId,
      orderId: data.orderId || '',
      status: 'unread',
      source: 'dashboard',
      createdAt: serverTimestamp(),
    })
    return ref.id
  } catch (e: unknown) { throw e }
}

export async function getClientSupportMessages(userId: string): Promise<Contact[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'contacts'), where('userId', '==', userId))
    )
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Contact))
      .sort((a: Contact, b: Contact) => {
        const aS = (a.createdAt as {seconds?:number})?.seconds ?? 0
        const bS = (b.createdAt as {seconds?:number})?.seconds ?? 0
        return bS - aS
      })
  } catch { return [] }
}
