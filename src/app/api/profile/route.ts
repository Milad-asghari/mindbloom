import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

function serializeProfile(p: {
  id: string
  name: string | null
  persona: string
  goals: string
  summary: string | null
}) {
  let goals: string[] = []
  try {
    goals = JSON.parse(p.goals)
  } catch {
    goals = []
  }
  return {
    id: p.id,
    name: p.name,
    persona: p.persona,
    goals,
    summary: p.summary,
  }
}

export async function GET(req: NextRequest) {
  const profileId = req.nextUrl.searchParams.get('profileId')
  if (!profileId) {
    return NextResponse.json({ error: 'profileId required' }, { status: 400 })
  }
  const profile = await db.profile.findUnique({
    where: { id: profileId },
    include: {
      facts: { orderBy: { createdAt: 'desc' }, take: 20 },
    },
  })
  if (!profile) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json({
    profile: serializeProfile(profile),
    facts: profile.facts,
  })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body?.profileId) {
    return NextResponse.json({ error: 'profileId required' }, { status: 400 })
  }
  const data = {
    name: body.name ?? null,
    persona: body.persona === 'kid' ? 'kid' : 'adult',
    goals: JSON.stringify(Array.isArray(body.goals) ? body.goals.slice(0, 8) : []),
  }
  const profile = await db.profile.upsert({
    where: { id: body.profileId },
    update: data,
    create: { id: body.profileId, ...data },
  })
  return NextResponse.json({ profile: serializeProfile(profile) })
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body?.profileId) {
    return NextResponse.json({ error: 'profileId required' }, { status: 400 })
  }
  const update: Record<string, unknown> = {}
  if (body.name !== undefined) update.name = body.name
  if (body.persona !== undefined)
    update.persona = body.persona === 'kid' ? 'kid' : 'adult'
  if (body.goals !== undefined) update.goals = JSON.stringify(body.goals)
  if (body.summary !== undefined) update.summary = body.summary

  const profile = await db.profile.upsert({
    where: { id: body.profileId },
    update,
    create: { id: body.profileId },
  })
  return NextResponse.json({ profile: serializeProfile(profile) })
}
