import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/seed'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  await ensureSeed()
  const audience = req.nextUrl.searchParams.get('audience')
  const category = req.nextUrl.searchParams.get('category')

  const podcasts = await db.podcast.findMany({
    where: {
      ...(audience ? { audience } : {}),
      ...(category && category !== 'all' ? { category } : {}),
    },
    orderBy: { id: 'asc' },
  })

  return NextResponse.json({ podcasts })
}
