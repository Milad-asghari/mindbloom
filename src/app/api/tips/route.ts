import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/seed'
import type { TipData } from '@/lib/types'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  await ensureSeed()
  const audience = req.nextUrl.searchParams.get('audience')
  const category = req.nextUrl.searchParams.get('category')

  const tips = await db.tip.findMany({
    where: {
      ...(audience ? { audience } : {}),
      ...(category && category !== 'all' ? { category } : {}),
    },
    orderBy: [{ featured: 'desc' }, { title: 'asc' }],
  })

  const parsed: TipData[] = tips.map((t) => {
    let steps: string[] = []
    try {
      steps = JSON.parse(t.steps)
    } catch {
      steps = []
    }
    return {
      id: t.id,
      slug: t.slug,
      title: t.title,
      category: t.category,
      audience: t.audience,
      emoji: t.emoji,
      summary: t.summary,
      steps,
      minutes: t.minutes,
      featured: t.featured,
    }
  })

  return NextResponse.json({ tips: parsed })
}
