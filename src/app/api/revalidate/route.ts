import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret')
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const { path, tag } = await req.json()
    if (tag)  revalidateTag(tag)
    if (path) revalidatePath(path)
    return NextResponse.json({ revalidated: true, path, tag })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
