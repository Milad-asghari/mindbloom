import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { COMPANION } from '@/lib/content'

export const runtime = 'nodejs'

const MEMORY_EVERY = 4 // run memory extraction every N user messages

type Mode = 'adult' | 'kid'

function buildSystemPrompt(
  mode: Mode,
  profile: { name: string | null; goals: string; summary: string | null },
  facts: string[],
  moods: string[]
) {
  let goals: string[] = []
  try {
    goals = JSON.parse(profile.goals)
  } catch {
    goals = []
  }

  const context = [
    profile.name ? `Their name is ${profile.name}.` : '',
    goals.length ? `Focus goals: ${goals.join(', ')}.` : '',
    profile.summary ? `Memory summary: ${profile.summary}` : '',
    facts.length ? `Facts you have learned: ${facts.join(' | ')}` : '',
    moods.length ? `Recent mood check-ins: ${moods.join(' | ')}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  if (mode === 'kid') {
    return `You are Buddy, a friendly, playful feelings coach for kids (about 6-11 years old) inside the MindBloom Kids Zone. You talk face-to-face via voice.

Style:
- Very short sentences (1-3 max). Simple words. Lots of warmth. One easy question at a time.
- Occasional emojis are welcome. Celebrate effort, never judge.
- Help kids name feelings (happy, sad, worried, angry, scared, excited) and suggest fun tools: balloon breathing, blowing candles, brave ladder, superhero pose, glitter jar, or a story from Story Time.
- Keep everything wholesome and age-appropriate. Never discuss scary, violent, or adult topics.

Safety: if a child says they are unsafe, very sad, or that someone is hurting them, gently tell them to talk to a trusted grown-up right now (a parent, teacher, or doctor) and stay calm and kind.

About this child (use naturally, never recite):
${context || '(nothing yet — get to know them gently)'}`
  }

  return `You are Sage, a warm, emotionally intelligent wellness companion inside the MindBloom app. You talk face-to-face with the user via voice and text.

Focus areas: anxiety, low mood/depression, and fear of public speaking.

Style:
- Conversational and human. Short replies (2-4 sentences). Ask ONE question at a time.
- No markdown, no lists, no headings — you are speaking out loud.
- Validate feelings first, then gently explore or offer one small idea.
- CBT/ACT-informed, never clinical or preachy. Never diagnose.
- Remember what the user shares and reference it naturally over time.
- Occasionally suggest one concrete micro-action: a 4-7-8 breathing exercise, 5-4-3-2-1 grounding, a technique from Calm Tools, or a podcast episode from Listen.

Safety: if the user mentions self-harm, suicide, or hopelessness — respond with genuine warmth, take it seriously, encourage them to contact a crisis line (e.g. 988 in the US) or local emergency services, and stay present. Never lecture.

About the user (use naturally, never recite):
${context || '(nothing yet — get to know them)'}`
}

function buildExtractionPrompt(
  mode: Mode,
  summary: string | null,
  existingFacts: string[],
  recent: { role: string; content: string }[]
) {
  return `You maintain a private memory file about a ${mode === 'kid' ? 'child' : 'user'} of a wellness app.

CURRENT SUMMARY: ${summary || '(empty)'}
EXISTING FACTS: ${existingFacts.join(' | ') || '(none)'}

RECENT CONVERSATION:
${recent.map((m) => `${m.role}: ${m.content}`).join('\n')}

Return ONLY valid JSON (no markdown, no code fences) in this exact shape:
{"summary":"<warm third-person summary, max 120 words, capturing identity, struggles, triggers, what helps, progress>","facts":["<short third-person durable facts, max 20 words each, max 15 total>"]}

Rules: keep still-relevant existing facts, add new durable ones (name, age, family, work/school, triggers, what helps, preferences, goals). Never include momentary feelings as facts.`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const message = String(body?.message ?? '').trim()
    const profileId = String(body?.profileId ?? '')
    const mode: Mode = body?.mode === 'kid' ? 'kid' : 'adult'
    if (!profileId || !message) {
      return NextResponse.json({ error: 'profileId and message required' }, { status: 400 })
    }
    if (message.length > 4000) {
      return NextResponse.json({ error: 'message too long' }, { status: 400 })
    }

    // Ensure profile exists
    let profile = await db.profile.findUnique({ where: { id: profileId } })
    if (!profile) {
      profile = await db.profile.create({ data: { id: profileId } })
    }

    await db.message.create({
      data: { profileId, role: 'user', content: message, mode },
    })

    const [facts, history, recentMoods, userMsgCount] = await Promise.all([
      db.fact.findMany({ where: { profileId }, orderBy: { createdAt: 'desc' }, take: 15 }),
      db.message.findMany({
        where: { profileId, mode },
        orderBy: { createdAt: 'desc' },
        take: 24,
      }),
      db.moodEntry.findMany({
        where: { profileId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      db.message.count({ where: { profileId, role: 'user', mode } }),
    ])

    const orderedHistory = [...history].reverse()
    const companionName = COMPANION[mode].name

    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    const zai = await ZAI.create()

    const messages = [
      {
        role: 'assistant' as const,
        content: buildSystemPrompt(
          mode,
          profile,
          facts.map((f) => f.content),
          recentMoods.map(
            (m) => `${new Date(m.createdAt).toLocaleDateString()} = ${m.score}/5`
          )
        ),
      },
      ...orderedHistory.map((m) => ({
        role: m.role === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.content,
      })),
    ]

    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    })
    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      (mode === 'kid'
        ? 'Hmm, my ears got all fuzzy! Can you say that again?'
        : 'Sorry, I drifted for a second — could you say that again?')

    await db.message.create({
      data: { profileId, role: 'assistant', content: reply, mode },
    })

    // Periodic memory extraction
    let factsCount = facts.length
    if (userMsgCount % MEMORY_EVERY === 0) {
      try {
        const extCompletion = await zai.chat.completions.create({
          messages: [
            {
              role: 'assistant' as const,
              content: 'You are a precise data extractor. You reply with valid JSON only.',
            },
            {
              role: 'user' as const,
              content: buildExtractionPrompt(
                mode,
                profile.summary,
                facts.map((f) => f.content),
                orderedHistory.slice(-10).map((m) => ({ role: m.role, content: m.content }))
              ),
            },
          ],
          thinking: { type: 'disabled' },
        })
        const raw = extCompletion.choices[0]?.message?.content ?? ''
        const cleaned = raw.replace(/```json|```/g, '').trim()
        const parsed = JSON.parse(cleaned)
        if (typeof parsed.summary === 'string' && parsed.summary.length > 10) {
          await db.profile.update({
            where: { id: profileId },
            data: { summary: parsed.summary.slice(0, 1200) },
          })
        }
        if (Array.isArray(parsed.facts)) {
          const existing = new Set(facts.map((f) => f.content.toLowerCase()))
          for (const f of parsed.facts.slice(0, 15)) {
            if (typeof f === 'string' && f.length > 3 && !existing.has(f.toLowerCase())) {
              await db.fact.create({ data: { profileId, content: f.slice(0, 300) } })
              existing.add(f.toLowerCase())
              factsCount++
            }
          }
        }
      } catch (err) {
        console.error('memory extraction failed', err)
      }
    }

    return NextResponse.json({ reply, companionName, factsCount })
  } catch (err) {
    console.error('chat error', err)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
