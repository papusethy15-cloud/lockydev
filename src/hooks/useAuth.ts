'use client'
import { useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { useAuthStore } from '@/store'
import type { ClientUser } from '@/types'

export function useAuth() {
  const { user, loading, setUser, setLoading } = useAuthStore()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid))
          if (snap.exists()) {
            setUser({ uid: firebaseUser.uid, ...snap.data() } as ClientUser)
          } else {
            // First Google login — create the Firestore user document
            const newUser: ClientUser = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              emailVerified: firebaseUser.emailVerified,
              role: 'client',
              isActive: true,
              isVerified: firebaseUser.emailVerified,
              phone: '',
              company: '',
              createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
            }
            try {
              const { doc, setDoc, serverTimestamp } = await import('firebase/firestore')
              await setDoc(doc(db, 'users', firebaseUser.uid), {
                ...newUser,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              })
            } catch (e) {
              console.warn('Could not create user doc:', e)
            }
            setUser(newUser)
          }
        } catch {
          setUser(null)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsub
  }, [setUser, setLoading])

  return { user, loading }
}

// Call this to sign out everywhere
export async function logout() {
  await signOut(auth)
  await fetch('/api/auth/session', { method: 'DELETE' })
  window.location.href = '/login'
}
