// Server-side SEO settings fetcher
// Reads from Firestore settings/seo (saved by admin → Settings → SEO Defaults)
// Fields saved by admin:
//   metaTitle, metaDescription, metaKeywords, ogImage,
//   googleAnalyticsId, searchConsoleCode, facebookPixelId, robotsTxt

import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// NOTE: We use the client SDK approach here since we don't have Admin SDK credentials
// Instead we fetch via REST API which works publicly for allowed documents

export interface SEOSettings {
  metaTitle:           string
  metaDescription:     string
  metaKeywords:        string
  ogImage:             string
  googleAnalyticsId:   string
  searchConsoleCode:   string
  facebookPixelId:     string
  robotsTxt:           string
}

export const SEO_DEFAULTS: SEOSettings = {
  metaTitle:         'LockyDev — Web & App Development Agency',
  metaDescription:   'We build modern websites, web apps, and mobile apps for businesses across India. Fast delivery, SEO optimised, Firebase powered.',
  metaKeywords:      'web development, app development, website design, SEO, lockydev, Odisha',
  ogImage:           '',
  googleAnalyticsId: '',
  searchConsoleCode: '',
  facebookPixelId:   '',
  robotsTxt:         'User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /checkout\nDisallow: /api\nSitemap: https://lockydev.com/sitemap.xml',
}

// Fetch via Firestore REST API (no auth needed since settings/seo is public read)
export async function fetchSEOSettings(): Promise<SEOSettings> {
  try {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    if (!projectId) return SEO_DEFAULTS

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/settings/seo`
    const res = await fetch(url, { next: { revalidate: 300 } }) // cache 5 min

    if (!res.ok) return SEO_DEFAULTS

    const json = await res.json()
    const fields = json.fields || {}

    const str = (key: string) => fields[key]?.stringValue || ''

    return {
      metaTitle:         str('metaTitle')         || SEO_DEFAULTS.metaTitle,
      metaDescription:   str('metaDescription')   || SEO_DEFAULTS.metaDescription,
      metaKeywords:      str('metaKeywords')       || SEO_DEFAULTS.metaKeywords,
      ogImage:           str('ogImage')            || '',
      googleAnalyticsId: str('googleAnalyticsId')  || '',
      searchConsoleCode: str('searchConsoleCode')  || '',
      facebookPixelId:   str('facebookPixelId')    || '',
      robotsTxt:         str('robotsTxt')          || SEO_DEFAULTS.robotsTxt,
    }
  } catch {
    return SEO_DEFAULTS
  }
}

// Fetch company settings via REST API (settings/company is public read)
export interface CompanySettingsPublic {
  companyName: string
  tagline:     string
  logo:        string
  favicon:     string
  email:       string
  phone:       string
  whatsapp:    string
  twitterHandle: string
}

export const COMPANY_DEFAULTS: CompanySettingsPublic = {
  companyName:   'LockyDev',
  tagline:       'Building Digital Excellence',
  logo:          '',
  favicon:       '',
  email:         'hello@lockydev.com',
  phone:         '+91 00000 00000',
  whatsapp:      '910000000000',
  twitterHandle: '@lockydev',
}

export async function fetchCompanySettings(): Promise<CompanySettingsPublic> {
  try {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    if (!projectId) return COMPANY_DEFAULTS

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/settings/company`
    const res = await fetch(url, { next: { revalidate: 300 } })

    if (!res.ok) return COMPANY_DEFAULTS

    const json = await res.json()
    const fields = json.fields || {}
    const str = (key: string) => fields[key]?.stringValue || ''

    // socialLinks.twitter is nested map in Firestore REST response
    const socialLinks = fields.socialLinks?.mapValue?.fields || {}
    const twitter = socialLinks.twitter?.stringValue || ''

    return {
      companyName:   str('companyName')  || COMPANY_DEFAULTS.companyName,
      tagline:       str('tagline')      || COMPANY_DEFAULTS.tagline,
      logo:          str('logo')         || '',
      favicon:       str('favicon')      || '',
      email:         str('email')        || COMPANY_DEFAULTS.email,
      phone:         str('phone')        || COMPANY_DEFAULTS.phone,
      whatsapp:      str('whatsapp')     || COMPANY_DEFAULTS.whatsapp,
      twitterHandle: twitter ? `@${twitter.replace(/.*twitter\.com\//,'')}` : COMPANY_DEFAULTS.twitterHandle,
    }
  } catch {
    return COMPANY_DEFAULTS
  }
}
