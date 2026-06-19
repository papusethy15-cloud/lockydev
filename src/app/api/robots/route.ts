import { NextResponse } from 'next/server'
import { fetchSEOSettings, SEO_DEFAULTS } from '@/lib/getSeoSettings'

// GET /robots.txt — reads robotsTxt field from Firestore settings/seo
// Admin sets this in Settings → SEO → robots.txt textarea
export async function GET() {
  const seo = await fetchSEOSettings()
  const robotsTxt = seo.robotsTxt || SEO_DEFAULTS.robotsTxt

  return new NextResponse(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
