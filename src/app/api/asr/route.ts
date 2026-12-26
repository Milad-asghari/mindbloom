import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const audio = String(body?.audio ?? '')
    if (!audio) {
      return NextResponse.json({ error: 'audio (base64) required' }, { status: 400 })
    }
    if (audio.length > 20_000_000) {
      return NextResponse.json({ error: 'audio too large' }, { status: 413 })
    }

    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    const zai = await ZAI.create()

    const response = await zai.audio.asr.create({ file_base64: audio })
    const text = (response as { text?: string })?.text?.trim() ?? ''

    return NextResponse.json({ text })
  } catch (err) {
    console.error('asr error', err)
    return NextResponse.json({ error: 'Could not transcribe audio' }, { status: 500 })
  }
}
