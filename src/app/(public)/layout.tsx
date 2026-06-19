import SiteConfigProvider from '@/components/providers/SiteConfigProvider'
import AuthProvider from '@/components/providers/AuthProvider'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteConfigProvider>
      <AuthProvider>
        <Navbar />
        <main style={{ paddingTop: '4rem' }}>{children}</main>
        <Footer />
      </AuthProvider>
    </SiteConfigProvider>
  )
}
