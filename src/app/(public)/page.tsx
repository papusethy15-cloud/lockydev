// Homepage — metadata is handled by root layout.tsx (fetchSEOSettings from Firestore)
// Admin controls meta title/description via Settings → SEO Defaults
import HeroSection         from '@/components/public/HeroSection'
import StatsSection        from '@/components/public/StatsSection'
import ServicesSection     from '@/components/public/ServicesSection'
import FeaturedPackages    from '@/components/public/FeaturedPackages'
import WhyChooseUs         from '@/components/public/WhyChooseUs'
import PortfolioSection    from '@/components/public/PortfolioSection'
import TestimonialsSection from '@/components/public/TestimonialsSection'
import BlogPreview         from '@/components/public/BlogPreview'
import CTABanner           from '@/components/public/CTABanner'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <ServicesSection />
      <FeaturedPackages />
      <WhyChooseUs />
      <PortfolioSection />
      <TestimonialsSection />
      <BlogPreview />
      <CTABanner />
    </>
  )
}
