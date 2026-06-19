import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import Script from 'next/script'
import './globals.css'
import { fetchSEOSettings, fetchCompanySettings, SEO_DEFAULTS, COMPANY_DEFAULTS } from '@/lib/getSeoSettings'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'], weight: ['400','500','600','700','800'],
  variable: '--font-jakarta', display: 'swap',
})
const inter = Inter({
  subsets: ['latin'], weight: ['300','400','500','600'],
  variable: '--font-inter', display: 'swap',
})
const mono = JetBrains_Mono({
  subsets: ['latin'], weight: ['400','500'],
  variable: '--font-jbm', display: 'swap',
})

// generateMetadata fetches from Firestore settings/seo + settings/company
// Falls back to hardcoded defaults if Firestore not available
export async function generateMetadata(): Promise<Metadata> {
  const [seo, company] = await Promise.all([
    fetchSEOSettings(),
    fetchCompanySettings(),
  ])

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://lockydev.com'
  const siteName = company.companyName || COMPANY_DEFAULTS.companyName

  return {
    title: {
      default:  seo.metaTitle || SEO_DEFAULTS.metaTitle,
      template: `%s | ${siteName}`,
    },
    description: seo.metaDescription || SEO_DEFAULTS.metaDescription,
    keywords:    seo.metaKeywords
      ? seo.metaKeywords.split(',').map(k => k.trim())
      : SEO_DEFAULTS.metaKeywords.split(',').map(k => k.trim()),
    metadataBase: new URL(siteUrl),

    // Favicon from Cloudinary (admin uploads in Settings → Company Info)
    icons: company.favicon
      ? { icon: company.favicon, shortcut: company.favicon, apple: company.favicon }
      : { icon: '/favicon.ico' },

    openGraph: {
      type:        'website',
      locale:      'en_IN',
      siteName,
      title:       seo.metaTitle       || SEO_DEFAULTS.metaTitle,
      description: seo.metaDescription || SEO_DEFAULTS.metaDescription,
      // OG image from admin (Settings → SEO → Default Social Share Image)
      ...(seo.ogImage && {
        images: [{ url: seo.ogImage, width: 1200, height: 630, alt: siteName }],
      }),
      ...(company.logo && !seo.ogImage && {
        images: [{ url: company.logo, width: 400, height: 120, alt: siteName }],
      }),
    },

    twitter: {
      card:    'summary_large_image',
      creator: company.twitterHandle || '@lockydev',
      title:   seo.metaTitle       || SEO_DEFAULTS.metaTitle,
      description: seo.metaDescription || SEO_DEFAULTS.metaDescription,
      ...(seo.ogImage && { images: [seo.ogImage] }),
    },

    // Google Search Console verification (Settings → SEO → Search Console Verification)
    verification: seo.searchConsoleCode
      ? { google: seo.searchConsoleCode }
      : undefined,

    robots: {
      index: true, follow: true,
      googleBot: { index: true, follow: true },
    },

    alternates: { canonical: siteUrl },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Fetch GA ID server-side to inject script
  const seo = await fetchSEOSettings()

  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Google Analytics — injected from Settings → SEO → Google Analytics ID */}
        {seo.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${seo.googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${seo.googleAnalyticsId}', { page_path: window.location.pathname });
              `}
            </Script>
          </>
        )}
        {/* Facebook Pixel — from Settings → SEO → Facebook Pixel ID */}
        {seo.facebookPixelId && (
          <Script id="facebook-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
              n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
              document,'script','https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${seo.facebookPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}
      </head>
      <body className="antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background:'#1A1A2E', color:'#F1F1F1', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'12px', fontSize:'0.875rem' },
            success: { iconTheme: { primary:'#10B981', secondary:'#1A1A2E' } },
            error:   { iconTheme: { primary:'#EF4444', secondary:'#1A1A2E' } },
          }}
        />
      </body>
    </html>
  )
}
