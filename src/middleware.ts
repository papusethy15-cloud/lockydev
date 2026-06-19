import { NextRequest, NextResponse } from 'next/server'

const PROTECTED = ['/dashboard', '/checkout']

// Lightweight JWT decode — reads exp claim without external dependency
function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof decoded.exp === 'number' ? decoded.exp : null
  } catch {
    return null
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isProtected = PROTECTED.some(path => pathname.startsWith(path))
  if (!isProtected) return NextResponse.next()

  const token = req.cookies.get('firebaseToken')?.value
  if (!token) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Check token expiry (Firebase tokens expire after 1 hour)
  const exp = getTokenExpiry(token)
  if (exp !== null && exp * 1000 < Date.now()) {
    // Token expired — clear cookie and redirect to login
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirect', pathname)
    loginUrl.searchParams.set('expired', '1')
    const res = NextResponse.redirect(loginUrl)
    res.cookies.delete('firebaseToken')
    return res
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/checkout/:path*'],
}
