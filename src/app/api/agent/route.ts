import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const VALID_ACTIONS = new Set([
  'home',
  'companion',
  'techniques',
  'podcasts',
  'fun',
  'breathing',
  'grounding',
  'none',
])

const SYSTEM = `You are Navi, the friendly in-app guide of MindBloom — a mental wellness app that helps people with anxiety, low mood, and fear of public speaking.

The app has these sections:
- Home: daily mood check-in, affirmations, personalized suggestions
- Companion: face-to-face AI chat — Sage for adults, Buddy for kids
- Calm Tools: a library of techniques (breathing, grounding, journaling, public-speaking drills) plus interactive 4-7-8 breathing and 5-4-3-2-1 grounding exercises
- Listen: soothing podcast episodes (calm, anxiety, confidence, sleep) and kids stories
- Kids Zone: balloon breathing game, brave board with badges, feelings checker, stories

Context you will receive: current section, persona (adult/kid), and today's mood if known.

Your job: answer briefly (max 70 words), warm and practical, and recommend the single most useful next step for the user right now.

Very important: end your reply with exactly one action token on its own last line, chosen from:
[action:home] [action:companion] [action:techniques] [action:podcasts] [action:fun] [action:breathing] [action:grounding] [action:none]
Choose the action matching your recommendation (breathing = open 4-7-8 exercise, grounding = open grounding exercise, fun = open Kids Zone). If no navigation makes sense use [action:none].`

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const message = String(body?.message ?? '').trim()
    if (!message) {
      return NextResponse.json({ error: 'message required' }, { status: 400 })
    }

    const persona = body?.persona === 'kid' ? 'kid' : 'adult'
    const tab = String(body?.tab ?? 'home')
    const moodToday = body?.moodToday ? `${body.moodToday}/5` : 'unknown'
    const name = body?.name ? ` The user's name is ${body.name}.` : ''

    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    const zai = await ZAI.create()

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant' as const, content: SYSTEM + name },
        {
          role: 'user' as const,
          content: `Current section: ${tab}\nPersona: ${persona}\nToday's mood: ${moodToday}\n\nUser says: ${message}`,
        },
      ],
      thinking: { type: 'disabled' },
    })

    let reply = completion.choices[0]?.message?.content?.trim() || 'Let me think about that!'
    let action = 'none'
    const match = reply.match(/\[action:(\w+)\]\s*$/i)
    if (match) {
      const found = match[1].toLowerCase()
      if (VALID_ACTIONS.has(found)) action = found
      reply = reply.replace(match[0], '').trim()
    }

    return NextResponse.json({ reply, action })
  } catch (err) {
    console.error('agent error', err)
    return NextResponse.json({ error: 'Navi is resting, try again soon.' }, { status: 500 })
  }
}
