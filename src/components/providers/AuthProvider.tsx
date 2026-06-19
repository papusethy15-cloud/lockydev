'use client'
/**
 * AuthProvider — initialises the Firebase Auth listener on every page.
 * Must be rendered in the root or public layout so useAuthStore
 * is populated before Navbar checks for a logged-in user.
 */
import { useAuth } from '@/hooks/useAuth'

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuth()   // subscribes to onAuthStateChanged → populates useAuthStore
  return <>{children}</>
}
