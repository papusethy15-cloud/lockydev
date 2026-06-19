/**
 * Browser Push Notifications — using the Web Push API + Firebase Cloud Messaging (FCM)
 * 
 * Flow:
 *  1. Client visits dashboard → requests notification permission
 *  2. Browser generates FCM token → saved to Firestore users/{uid}.fcmToken
 *  3. Admin sends notification from admin dashboard → Cloud Function sends via FCM
 *  4. Client receives push notification even when browser is in background
 * 
 * For this implementation we use the Notifications API directly (no FCM SDK needed)
 * which works when the page is open. For background notifications, FCM + Service Worker is needed.
 */

'use client'

export type NotifPermission = 'default' | 'granted' | 'denied'

export interface AppNotification {
  id: string
  title: string
  body: string
  type: 'order' | 'payment' | 'renewal' | 'system' | 'promo'
  isRead: boolean
  link?: string            // e.g. /dashboard/orders/xxx
  createdAt: string        // ISO
  userId: string
}

// Check if browser supports notifications
export function isNotifSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

// Get current permission status
export function getNotifPermission(): NotifPermission {
  if (!isNotifSupported()) return 'denied'
  return Notification.permission as NotifPermission
}

// Request permission from user
export async function requestNotifPermission(): Promise<NotifPermission> {
  if (!isNotifSupported()) return 'denied'
  const result = await Notification.requestPermission()
  return result as NotifPermission
}

// Show a browser notification
export function showBrowserNotif(title: string, body: string, options?: {
  icon?: string; link?: string; tag?: string
}): void {
  if (!isNotifSupported() || Notification.permission !== 'granted') return
  const n = new Notification(title, {
    body,
    icon:  options?.icon || '/favicon.ico',
    badge: options?.icon || '/favicon.ico',
    tag:   options?.tag  || 'lockydev',
  })
  if (options?.link) {
    n.onclick = () => {
      window.focus()
      window.location.href = options.link!
      n.close()
    }
  }
}
