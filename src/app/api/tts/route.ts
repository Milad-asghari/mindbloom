import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const text = String(body?.text ?? '').trim().slice(0, 1000)
    if (!text) {
      return NextResponse.json({ error: 'text required' }, { status: 400 })
    }
    const voice = typeof body?.voice === 'string' && body.voice ? body.voice : 'tongtong'
    let speed = Number(body?.speed)
    if (!Number.isFinite(speed) || speed < 0.5 || speed > 2) speed = 1.0

    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    const zai = await ZAI.create()

    const response = await zai.audio.tts.create({
      input: text,
      voice,
      speed,
      response_format: 'wav',
      stream: false,
    })

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(new Uint8Array(arrayBuffer))

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('tts error', err)
    return NextResponse.json({ error: 'Could not generate audio' }, { status: 500 })
  }
}
