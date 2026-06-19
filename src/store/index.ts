'use client'
import { create } from 'zustand'
import type { ClientUser } from '@/types'

interface AuthState {
  user: ClientUser | null; loading: boolean
  setUser: (u: ClientUser | null) => void
  setLoading: (l: boolean) => void
}
export const useAuthStore = create<AuthState>((set) => ({
  user: null, loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
}))
