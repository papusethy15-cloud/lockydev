import AuthProvider from '@/components/providers/AuthProvider'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div style={{ minHeight: '100svh', background: '#0A0A14' }}>
        {children}
      </div>
    </AuthProvider>
  )
}
