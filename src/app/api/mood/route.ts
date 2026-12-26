import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const profileId = req.nextUrl.searchParams.get('profileId')
  if (!profileId) {
    return NextResponse.json({ error: 'profileId required' }, { status: 400 })
  }
  const entries = await db.moodEntry.findMany({
    where: { profileId },
    orderBy: { createdAt: 'desc' },
    take: 14,
  })
  return NextResponse.json({ entries })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const profileId = String(body?.profileId ?? '')
    const score = Number(body?.score)
    const note =
      typeof body?.note === 'string' && body.note.trim()
        ? body.note.trim().slice(0, 500)
        : null
    if (!profileId || !Number.isInteger(score) || score < 1 || score > 5) {
      return NextResponse.json({ error: 'profileId and score(1-5) required' }, { status: 400 })
    }

    const profile = await db.profile.findUnique({ where: { id: profileId } })
    if (!profile) {
      await db.profile.create({ data: { id: profileId } })
    }

    const entry = await db.moodEntry.create({
      data: { profileId, score, note },
    })
    const entries = await db.moodEntry.findMany({
      where: { profileId },
      orderBy: { createdAt: 'desc' },
      take: 14,
    })
    return NextResponse.json({ entry, entries })
  } catch (err) {
    console.error('mood error', err)
    return NextResponse.json({ error: 'Could not save mood' }, { status: 500 })
  }
}
