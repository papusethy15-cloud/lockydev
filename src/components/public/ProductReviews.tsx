'use client'
import { useEffect, useState } from 'react'
import {
  collection, query, where, getDocs,
  addDoc, updateDoc, doc, serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { Star, ThumbsUp, MessageSquare, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import type { ProductReview } from '@/types'

// ── Star rating component ─────────────────────────────────────────────────────
function StarRating({
  value, onChange, size = 20, readonly = false,
}: { value: number; onChange?: (v: number) => void; size?: number; readonly?: boolean }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button"
          onClick={() => !readonly && onChange?.(n)}
          onMouseEnter={() => !readonly && setHovered(n)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={readonly ? 'cursor-default' : 'cursor-pointer transition-transform hover:scale-110'}
          aria-label={`${n} star`}>
          <Star
            size={size}
            fill={(hovered || value) >= n ? '#F59E0B' : 'transparent'}
            stroke={(hovered || value) >= n ? '#F59E0B' : '#4A4D6A'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  )
}

// ── Rating breakdown bar ──────────────────────────────────────────────────────
function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="text-text-faint w-4 text-right">{label}</span>
      <Star size={10} fill="#F59E0B" stroke="#F59E0B" />
      <div className="flex-1 h-2 bg-bg-surface rounded-full overflow-hidden">
        <div className="h-full bg-warning rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-text-faint w-5 text-right">{count}</span>
    </div>
  )
}

// ── Single review card ────────────────────────────────────────────────────────
function ReviewCard({ review, onHelpful }: { review: ProductReview; onHelpful: (id: string) => void }) {
  const ts = review.createdAt as { seconds?: number } | string | null
  const date = ts
    ? new Date(typeof ts === 'object' && ts?.seconds ? ts.seconds * 1000 : Number(ts) || Date.now())
        .toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : ''

  return (
    <div className="bg-bg-surface border border-[rgba(255,255,255,0.06)] rounded-2xl p-5 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            {review.userAvatar
              ? <img src={review.userAvatar} alt={review.userName} className="w-9 h-9 rounded-full object-cover" />
              : <span className="text-primary text-sm font-bold">{review.userName?.[0]?.toUpperCase() || 'U'}</span>
            }
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">{review.userName}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <StarRating value={review.rating} readonly size={12} />
              {review.isVerifiedPurchase && (
                <span className="flex items-center gap-1 text-xs text-success">
                  <CheckCircle2 size={10} /> Verified Purchase
                </span>
              )}
            </div>
          </div>
        </div>
        <span className="text-xs text-text-faint flex-shrink-0">{date}</span>
      </div>

      {/* Title + body */}
      {review.title && (
        <p className="text-sm font-semibold text-text-primary">{review.title}</p>
      )}
      <p className="text-sm text-text-muted leading-relaxed">{review.body}</p>

      {/* Admin reply */}
      {review.adminReply && (
        <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
          <p className="text-xs font-semibold text-primary mb-1">Response from LockyDev</p>
          <p className="text-xs text-text-muted leading-relaxed">{review.adminReply}</p>
        </div>
      )}

      {/* Helpful */}
      <div className="flex items-center gap-2 pt-1 border-t border-[rgba(255,255,255,0.06)]">
        <button onClick={() => onHelpful(review.id)}
          className="flex items-center gap-1.5 text-xs text-text-faint hover:text-primary transition-colors">
          <ThumbsUp size={12} /> Helpful ({review.helpfulCount || 0})
        </button>
      </div>
    </div>
  )
}

// ── Write review form ─────────────────────────────────────────────────────────
function WriteReviewForm({
  productId, productName, onSubmitted,
}: { productId: string; productName: string; onSubmitted: () => void }) {
  const { user } = useAuth()
  const [rating,  setRating]  = useState(0)
  const [title,   setTitle]   = useState('')
  const [body,    setBody]    = useState('')
  const [saving,  setSaving]  = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)

  // Check if user has a paid order for this product
  useEffect(() => {
    if (!user) { setChecking(false); return }
    const check = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'orders'),
            where('userId', '==', user.uid),
            where('productId', '==', productId),
            where('paymentStatus', '==', 'paid')
          )
        )
        if (!snap.empty) setOrderId(snap.docs[0].id)
      } catch { /* ignore */ }
      setChecking(false)
    }
    check()
  }, [user, productId])

  const submit = async () => {
    if (!user) { toast.error('Please login to write a review'); return }
    if (!orderId) { toast.error('You must purchase this product to leave a review'); return }
    if (rating === 0) { toast.error('Please select a star rating'); return }
    if (!body.trim()) { toast.error('Please write your review'); return }

    // Check if already reviewed
    const existingSnap = await getDocs(
      query(collection(db, 'product_reviews'),
        where('userId', '==', user.uid),
        where('productId', '==', productId)
      )
    )
    if (!existingSnap.empty) {
      toast.error('You have already reviewed this product')
      return
    }

    setSaving(true)
    try {
      await addDoc(collection(db, 'product_reviews'), {
        productId,
        productName,
        userId:             user.uid,
        userName:           user.name || 'Anonymous',
        userAvatar:         user.avatar || '',
        orderId,
        rating,
        title:              title.trim(),
        body:               body.trim(),
        isVerifiedPurchase: true,
        status:             'pending',   // admin must approve
        adminReply:         '',
        helpfulCount:       0,
        createdAt:          serverTimestamp(),
      })
      toast.success('Review submitted! It will appear after admin approval.')
      setRating(0); setTitle(''); setBody('')
      onSubmitted()
    } catch {
      toast.error('Failed to submit review. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!user) return (
    <div className="bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-2xl p-6 text-center">
      <MessageSquare size={28} className="text-text-faint mx-auto mb-3" />
      <p className="text-sm font-semibold text-text-primary mb-1">Login to Write a Review</p>
      <p className="text-xs text-text-faint">Purchase this product and share your experience</p>
    </div>
  )

  if (checking) return (
    <div className="bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-2xl p-6 flex items-center justify-center gap-2">
      <Loader2 size={16} className="animate-spin text-primary" />
      <span className="text-sm text-text-faint">Checking purchase status…</span>
    </div>
  )

  if (!orderId) return (
    <div className="bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-2xl p-5 flex items-start gap-3">
      <AlertCircle size={16} className="text-text-faint flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-text-primary">Purchase Required</p>
        <p className="text-xs text-text-faint mt-0.5">Only verified buyers can leave a review for this product.</p>
      </div>
    </div>
  )

  return (
    <div className="bg-bg-surface border border-[rgba(255,255,255,0.08)] rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <CheckCircle2 size={14} className="text-success" />
        <p className="text-sm font-semibold text-text-primary">Write a Review</p>
        <span className="text-xs text-success ml-auto">Verified Purchase ✓</span>
      </div>

      {/* Star rating */}
      <div>
        <label className="text-xs font-semibold text-text-faint uppercase tracking-wider block mb-2">Your Rating *</label>
        <StarRating value={rating} onChange={setRating} size={28} />
      </div>

      {/* Title */}
      <div>
        <label className="text-xs font-semibold text-text-faint uppercase tracking-wider block mb-1.5">Review Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} maxLength={80}
          placeholder="Summarise your experience…"
          className="w-full bg-bg-card border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-faint outline-none focus:border-primary/40 transition-colors" />
      </div>

      {/* Body */}
      <div>
        <label className="text-xs font-semibold text-text-faint uppercase tracking-wider block mb-1.5">Your Review *</label>
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={4} maxLength={1000}
          placeholder="What did you like or dislike? How easy was it to set up?"
          className="w-full bg-bg-card border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-faint outline-none focus:border-primary/40 transition-colors resize-none" />
        <p className="text-xs text-text-faint mt-1 text-right">{body.length}/1000</p>
      </div>

      <button onClick={submit} disabled={saving}
        className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold text-sm py-3 rounded-xl transition-colors disabled:opacity-50">
        {saving ? <><Loader2 size={15} className="animate-spin" /> Submitting…</> : 'Submit Review'}
      </button>
      <p className="text-xs text-text-faint text-center">Reviews are moderated before appearing publicly.</p>
    </div>
  )
}

// ── Main ProductReviews component ─────────────────────────────────────────────
export default function ProductReviews({
  productId, productName,
}: { productId: string; productName: string }) {
  const [reviews,   setReviews]   = useState<ProductReview[]>([])
  const [loading,   setLoading]   = useState(true)
  const [showForm,  setShowForm]  = useState(false)

  const fetchReviews = async () => {
    try {
      const snap = await getDocs(
        query(collection(db, 'product_reviews'),
          where('productId', '==', productId),
          where('status', '==', 'approved')
        )
      )
      const data = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as ProductReview))
        .sort((a, b) => ((b.createdAt as {seconds?:number})?.seconds || 0) - ((a.createdAt as {seconds?:number})?.seconds || 0))
      setReviews(data)
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { fetchReviews() }, [productId, fetchReviews])

  const markHelpful = async (reviewId: string) => {
    try {
      const current = reviews.find(r => r.id === reviewId)?.helpfulCount || 0
      await updateDoc(doc(db, 'product_reviews', reviewId), {
        helpfulCount: current + 1,
      })
      setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r))
    } catch { /* ignore */ }
  }

  // Calculate rating stats
  const totalReviews  = reviews.length
  const avgRating     = totalReviews > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / totalReviews : 0
  const ratingCounts  = [5, 4, 3, 2, 1].map(n => ({ n, count: reviews.filter(r => r.rating === n).length }))

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-lg">
          Customer Reviews {totalReviews > 0 && <span className="text-text-faint font-normal text-base">({totalReviews})</span>}
        </h2>
        <button onClick={() => setShowForm(f => !f)}
          className="text-sm text-primary font-semibold hover:underline">
          {showForm ? 'Hide Form' : 'Write a Review'}
        </button>
      </div>

      {/* Rating summary */}
      {totalReviews > 0 && (
        <div className="flex items-start gap-8 p-5 bg-bg-surface rounded-2xl border border-[rgba(255,255,255,0.06)]">
          {/* Average */}
          <div className="text-center flex-shrink-0">
            <p className="font-heading font-extrabold text-4xl text-text-primary">{avgRating.toFixed(1)}</p>
            <StarRating value={Math.round(avgRating)} readonly size={14} />
            <p className="text-xs text-text-faint mt-1">{totalReviews} review{totalReviews !== 1 ? 's' : ''}</p>
          </div>
          {/* Bars */}
          <div className="flex-1 space-y-1.5">
            {ratingCounts.map(({ n, count }) => (
              <RatingBar key={n} label={String(n)} count={count} total={totalReviews} />
            ))}
          </div>
        </div>
      )}

      {/* Write review form */}
      {showForm && (
        <WriteReviewForm
          productId={productId}
          productName={productName}
          onSubmitted={() => { setShowForm(false); fetchReviews() }}
        />
      )}

      {/* Reviews list */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map(i => <div key={i} className="h-28 bg-bg-surface rounded-2xl animate-pulse" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-10">
          <Star size={36} className="text-text-faint mx-auto mb-3" />
          <p className="text-sm font-semibold text-text-primary mb-1">No reviews yet</p>
          <p className="text-xs text-text-faint">Be the first to review this product after purchasing.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(r => <ReviewCard key={r.id} review={r} onHelpful={markHelpful} />)}
        </div>
      )}
    </div>
  )
}
