'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { DEFAULT_CONFIG, type SiteConfig } from '@/lib/siteConfig'

const SiteConfigContext = createContext<SiteConfig>(DEFAULT_CONFIG)

export function useSiteConfig(): SiteConfig {
  return useContext(SiteConfigContext)
}

export default function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG)

  useEffect(() => {
    // Listens to settings/company saved by admin → SettingsCompanyPage
    // Fields: companyName, tagline, logo, favicon, email, phone, whatsapp,
    //         address, socialLinks, gstNumber, panNumber, bankDetails
    const unsub = onSnapshot(
      doc(db, 'settings', 'company'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data()
          setConfig({
            companyName: d.companyName || DEFAULT_CONFIG.companyName,
            tagline:     d.tagline     || DEFAULT_CONFIG.tagline,
            logo:        d.logo        || '',
            favicon:     d.favicon     || '',
            email:       d.email       || DEFAULT_CONFIG.email,
            phone:       d.phone       || DEFAULT_CONFIG.phone,
            whatsapp:    d.whatsapp    || DEFAULT_CONFIG.whatsapp,
            address:     { ...DEFAULT_CONFIG.address,     ...(d.address     || {}) },
            socialLinks: { ...DEFAULT_CONFIG.socialLinks, ...(d.socialLinks || {}) },
            gstNumber:   d.gstNumber   || '',
            panNumber:   d.panNumber   || '',
            bankDetails: d.bankDetails || undefined,
          })
        }
      },
      (err) => {
        // If Firestore rules block public read, we silently use defaults
        // Fix: in Firebase Console → Firestore → Rules, change:
        //   match /settings/company { allow read: if true; allow write: if isAdmin(); }
        console.warn('SiteConfig: using defaults —', err.code)
      }
    )
    return unsub
  }, [])

  // Inject favicon from Cloudinary whenever it changes
  useEffect(() => {
    if (!config.favicon || typeof document === 'undefined') return
    const existing = document.querySelector<HTMLLinkElement>("link[rel~='icon']")
    const link = existing || document.createElement('link')
    if (!existing) { link.rel = 'icon'; document.head.appendChild(link) }
    link.href = config.favicon
  }, [config.favicon])

  return (
    <SiteConfigContext.Provider value={config}>
      {children}
    </SiteConfigContext.Provider>
  )
}
