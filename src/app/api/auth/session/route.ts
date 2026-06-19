import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json()
    if (!idToken) return NextResponse.json({ error: 'No token' }, { status: 400 })
    const res = NextResponse.json({ success: true })
    res.cookies.set('firebaseToken', idToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', maxAge: 60 * 60 * 24 * 7, path: '/',
    })
    return res
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true })
  res.cookies.delete('firebaseToken')
  return res
}
