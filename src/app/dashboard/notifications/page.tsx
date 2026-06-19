'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Bell, BellOff, CheckCheck, Trash2, ShoppingCart,
  CreditCard, RefreshCw, Settings, Megaphone, Circle,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import {
  collection, query, where, getDocs, updateDoc, deleteDoc,
  doc, orderBy, addDoc, serverTimestamp, onSnapshot,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import {
  isNotifSupported, getNotifPermission, requestNotifPermission,
  showBrowserNotif, type AppNotification, type NotifPermission,
} from '@/lib/pushNotifications'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

// ── Type icon map ─────────────────────────────────────────────────────────────
const TYPE_ICON: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  order:   { icon: <ShoppingCart size={15} />, color: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
  payment: { icon: <CreditCard size={15} />,   color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  renewal: { icon: <RefreshCw size={15} />,    color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  system:  { icon: <Settings size={15} />,     color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  promo:   { icon: <Megaphone size={15} />,    color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
}

function Sk({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div style={{ width: w, height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }} />
}

// ── Permission banner ─────────────────────────────────────────────────────────
function PermissionBanner({ permission, onRequest }: {
  permission: NotifPermission; onRequest: () => void
}) {
  if (permission === 'granted') return null
  if (permission === 'denied') return (
    <div style={{
      padding: '14px 18px', borderRadius: 14, background: 'rgba(239,68,68,0.08)',
      border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <BellOff size={18} style={{ color: '#EF4444', flexShrink: 0 }} />
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#EF4444', margin: 0 }}>Notifications blocked</p>
        <p style={{ fontSize: 12, color: 'rgba(239,68,68,0.8)', margin: '2px 0 0' }}>
          Enable notifications in your browser settings to receive real-time updates.
        </p>
      </div>
    </div>
  )
  return (
    <div style={{
      padding: '14px 18px', borderRadius: 14, background: 'rgba(108,99,255,0.08)',
      border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Bell size={18} style={{ color: '#6C63FF', flexShrink: 0 }} />
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Enable push notifications</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0' }}>
            Get real-time alerts for orders, payments, and renewals — even when this tab is in the background.
          </p>
        </div>
      </div>
      <button onClick={onRequest} style={{
        padding: '8px 18px', borderRadius: 10, background: 'linear-gradient(135deg,#6C63FF,#8B5CF6)',
        color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'inherit', flexShrink: 0,
      }}>
        Enable Notifications
      </button>
    </div>
  )
}

// ── Single notification row ───────────────────────────────────────────────────
function NotifRow({ n, onRead, onDelete }: {
  n: AppNotification; onRead: (id: string) => void; onDelete: (id: string) => void
}) {
  const meta = TYPE_ICON[n.type] || TYPE_ICON.system
  const date = n.createdAt ? formatDate(new Date(n.createdAt)) : ''

  const inner = (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 20px',
      borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.12s',
      background: n.isRead ? 'transparent' : 'rgba(108,99,255,0.04)',
      cursor: n.link ? 'pointer' : 'default',
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
      onMouseLeave={e => e.currentTarget.style.background = n.isRead ? 'transparent' : 'rgba(108,99,255,0.04)'}
      onClick={() => !n.isRead && onRead(n.id)}
    >
      {/* Icon */}
      <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: meta.color }}>
        {meta.icon}
      </div>
      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: n.isRead ? 500 : 700, fontSize: 13, color: 'var(--text-primary)', margin: 0 }}>
            {n.title}
            {!n.isRead && <Circle size={7} style={{ color: '#6C63FF', display: 'inline', marginLeft: 6, verticalAlign: 'middle', fill: '#6C63FF' }} />}
          </p>
          <span style={{ fontSize: 11, color: 'var(--text-faint)', flexShrink: 0, marginTop: 1 }}>{date}</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0', lineHeight: 1.5 }}>{n.body}</p>
        {n.link && (
          <p style={{ fontSize: 11, color: '#6C63FF', margin: '4px 0 0' }}>View details →</p>
        )}
      </div>
      {/* Delete */}
      <button onClick={e => { e.stopPropagation(); onDelete(n.id) }}
        style={{ padding: 6, borderRadius: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', flexShrink: 0 }}
        onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-faint)'}>
        <Trash2 size={14} />
      </button>
    </div>
  )

  return n.link ? <Link href={n.link} style={{ textDecoration: 'none', display: 'block' }}>{inner}</Link> : inner
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifs,     setNotifs]     = useState<AppNotification[]>([])
  const [loading,    setLoading]    = useState(true)
  const [permission, setPermission] = useState<NotifPermission>('default')
  const [filter,     setFilter]     = useState<'all' | 'unread'>('all')

  // ── Initialise permission state ─────────────────────────────────────────────
  useEffect(() => { setPermission(getNotifPermission()) }, [])

  const requestPerm = async () => {
    const p = await requestNotifPermission()
    setPermission(p)
    if (p === 'granted') toast.success('Notifications enabled! You\'ll now receive real-time alerts.')
  }

  // ── Real-time listener for this user's notifications ─────────────────────────
  useEffect(() => {
    if (!user) return
    const q = query(
      collection(db, 'user_notifications'),
      where('userId', '==', user.uid),
    )
    const unsub = onSnapshot(q, snap => {
      const data = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as AppNotification))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      setNotifs(data)
      setLoading(false)
      // Show browser popup for new unread ones
      const unread = data.filter(n => !n.isRead)
      if (unread.length > 0 && getNotifPermission() === 'granted') {
        const newest = unread[0]
        showBrowserNotif(newest.title, newest.body, { link: newest.link })
      }
    }, () => setLoading(false))
    return unsub
  }, [user])

  const markRead = async (id: string) => {
    await updateDoc(doc(db, 'user_notifications', id), { isRead: true })
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  const markAllRead = async () => {
    const unread = notifs.filter(n => !n.isRead)
    await Promise.all(unread.map(n => updateDoc(doc(db, 'user_notifications', n.id), { isRead: true })))
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })))
    toast.success('All marked as read')
  }

  const deleteNotif = async (id: string) => {
    await deleteDoc(doc(db, 'user_notifications', id))
    setNotifs(prev => prev.filter(n => n.id !== id))
  }

  const clearAll = async () => {
    if (!confirm('Delete all notifications?')) return
    await Promise.all(notifs.map(n => deleteDoc(doc(db, 'user_notifications', n.id))))
    setNotifs([])
    toast.success('All notifications cleared')
  }

  const filtered  = filter === 'unread' ? notifs.filter(n => !n.isRead) : notifs
  const unreadCnt = notifs.filter(n => !n.isRead).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>Notifications</h1>
            {unreadCnt > 0 && (
              <span style={{ padding: '2px 10px', borderRadius: 20, background: 'rgba(108,99,255,0.15)', color: '#6C63FF', fontSize: 12, fontWeight: 700 }}>{unreadCnt} new</span>
            )}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {loading ? 'Loading…' : `${notifs.length} total · ${unreadCnt} unread`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {unreadCnt > 0 && (
            <button onClick={markAllRead} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--text-muted)',
              fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
            }}>
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
          {notifs.length > 0 && (
            <button onClick={clearAll} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10,
              border: '1px solid rgba(239,68,68,0.2)', background: 'transparent', color: '#EF4444',
              fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
            }}>
              <Trash2 size={13} /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* Permission banner */}
      <PermissionBanner permission={permission} onRequest={requestPerm} />

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8 }}>
        {(['all', 'unread'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '7px 16px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            border: 'none', fontFamily: 'inherit', transition: 'all 0.15s', textTransform: 'capitalize',
            background: filter === f ? 'linear-gradient(135deg,#6C63FF,#8B5CF6)' : 'rgba(255,255,255,0.04)',
            color: filter === f ? '#fff' : 'var(--text-muted)',
          }}>
            {f} {f === 'unread' && unreadCnt > 0 ? `(${unreadCnt})` : ''}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{ display: 'flex', gap: 14 }}>
                <Sk w={36} h={36} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Sk w="60%" h={14} /><Sk w="80%" h={11} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Bell size={28} style={{ color: '#6C63FF' }} />
            </div>
            <p style={{ fontFamily: 'var(--font-heading,sans-serif)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>
              {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 280, lineHeight: 1.5 }}>
              {filter === 'unread' ? 'No unread notifications.' : 'Order updates, payment confirmations, and renewal reminders will appear here.'}
            </p>
          </div>
        ) : (
          filtered.map(n => <NotifRow key={n.id} n={n} onRead={markRead} onDelete={deleteNotif} />)
        )}
      </div>
    </div>
  )
}
