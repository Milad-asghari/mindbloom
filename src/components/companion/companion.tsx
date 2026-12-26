'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Brain, Mic, Send, Volume2, VolumeX, Sparkles } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { COMPANION } from '@/lib/content'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import AvatarStage, { type AvatarState } from '@/components/companion/avatar-stage'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { ChatMsg, FactData } from '@/lib/types'

const STARTERS: Record<'adult' | 'kid', string[]> = {
  adult: [
    'I feel anxious about a presentation this week',
    'I’ve been feeling down lately',
    'I can’t stop overthinking at night',
    'Help me prepare for a big talk',
  ],
  kid: [
    'I feel worried 😟',
    'I had a hard day at school',
    'I feel angry right now 😠',
    'Can we play a calm game?',
  ],
}

export default function Companion() {
  const persona = useAppStore((s) => s.persona)
  const profileId = useAppStore((s) => s.profileId)
  const userName = useAppStore((s) => s.name)
  const comp = COMPANION[persona]

  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [avatarState, setAvatarState] = useState<AvatarState>('idle')
  const [voiceOn, setVoiceOn] = useState(true)
  const [facts, setFacts] = useState<FactData[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ttsCache = useRef<Map<string, string>>(new Map())
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  /* Greeting on mode switch */
  useEffect(() => {
    setMessages([
      {
        id: 'greet',
        role: 'assistant',
        content:
          persona === 'kid'
            ? `Hi${userName ? ` ${userName}` : ''}! I'm Buddy 🧸 How are you feeling today?`
            : `Hi${userName ? ` ${userName}` : ''}, I'm Sage. I'm really glad you're here. How has your day been?`,
      },
    ])
    setAvatarState('idle')
  }, [persona, userName])

  /* Load memory */
  useEffect(() => {
    if (!profileId) return
    fetch(`/api/profile?profileId=${encodeURIComponent(profileId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.facts) setFacts(d.facts)
        if (d?.profile?.summary) setSummary(d.profile.summary)
      })
      .catch(() => {})
  }, [profileId])

  /* Auto scroll */
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  const speak = useCallback(
    async (text: string) => {
      if (!voiceOn) return
      try {
        setAvatarState('speaking')
        const key = `${comp.voice}|${text.slice(0, 400)}`
        let url = ttsCache.current.get(key)
        if (!url) {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: text.slice(0, 600),
              voice: comp.voice,
              speed: persona === 'kid' ? 0.95 : 0.92,
            }),
          })
          if (!res.ok) throw new Error('tts failed')
          const blob = await res.blob()
          url = URL.createObjectURL(blob)
          ttsCache.current.set(key, url)
        }
        await new Promise<void>((resolve) => {
          const audio = audioRef.current ?? new Audio()
          audioRef.current = audio
          audio.src = url!
          audio.onended = () => resolve()
          audio.onerror = () => resolve()
          audio.play().catch(() => resolve())
        })
      } catch {
        /* silent — voice is a bonus */
      } finally {
        setAvatarState((s) => (s === 'speaking' ? 'idle' : s))
      }
    },
    [voiceOn, comp.voice, persona]
  )

  async function send(text?: string) {
    const content = (text ?? input).trim()
    if (!content || busy) return
    setInput('')
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: 'user', content }])
    setBusy(true)
    setAvatarState('thinking')
    audioRef.current?.pause()
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, mode: persona, message: content }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'failed')
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: 'assistant', content: data.reply },
      ])
      useAppStore.getState().earnBadge('brave-talk')
      await speak(data.reply)
    } catch {
      toast.error(`${comp.name} couldn't reply just now. Please try again.`)
      setAvatarState((s) => (s === 'thinking' ? 'idle' : s))
    } finally {
      setBusy(false)
    }
  }

  async function toggleMic() {
    if (recording) {
      recorderRef.current?.stop()
      return
    }
    audioRef.current?.pause()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = (e) => chunksRef.current.push(e.data)
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setRecording(false)
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        if (blob.size < 2000) {
          setAvatarState('idle')
          toast.error("I didn't catch that — try speaking a little longer.")
          return
        }
        try {
          setAvatarState('thinking')
          const buf = await blob.arrayBuffer()
          const bytes = new Uint8Array(buf)
          let binary = ''
          const chunk = 0x8000
          for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
          }
          const res = await fetch('/api/asr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audio: btoa(binary) }),
          })
          const data = await res.json()
          if (res.ok && data?.text) {
            setInput(data.text)
            toast.success('Heard you! Check the text, then press send.')
          } else {
            toast.error("Couldn't make out the words — try typing instead.")
          }
        } catch {
          toast.error('Voice input is unavailable right now.')
        } finally {
          setAvatarState('idle')
        }
      }
      rec.start()
      recorderRef.current = rec
      setRecording(true)
      setAvatarState('listening')
    } catch {
      toast.error('Microphone access is needed for voice input.')
    }
  }

  /* Refresh memory when popover opens */
  async function refreshMemory() {
    if (!profileId) return
    try {
      const res = await fetch(`/api/profile?profileId=${encodeURIComponent(profileId)}`)
      if (!res.ok) return
      const d = await res.json()
      if (d?.facts) setFacts(d.facts)
      if (d?.profile?.summary) setSummary(d.profile.summary)
    } catch {
      /* ignore */
    }
  }

  const statusText = recording
    ? `Listening… speak freely`
    : busy
      ? `${comp.name} is thinking…`
      : avatarState === 'speaking'
        ? `${comp.name} is speaking…`
        : voiceOn
          ? `${comp.name} can talk — press the speaker to mute`
          : `${comp.name} is here for you`

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr] items-start">
      {/* ---------- Avatar stage ---------- */}
      <Card className="relative overflow-hidden lg:sticky lg:top-24">
        <div className="absolute inset-x-0 -top-24 h-48 bg-gradient-to-b from-primary/15 to-transparent" />
        <CardContent className="relative p-6 flex flex-col items-center gap-3">
          <AvatarStage variant={persona === 'kid' ? 'buddy' : 'sage'} state={avatarState} />
          <div className="text-center">
            <p className="text-xl font-extrabold">{comp.name}</p>
            <p className="text-xs text-muted-foreground max-w-[240px]">{statusText}</p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button
              variant={voiceOn ? 'secondary' : 'outline'}
              size="icon"
              className="rounded-full"
              onClick={() => {
                if (voiceOn) audioRef.current?.pause()
                setVoiceOn((v) => !v)
              }}
              aria-label={voiceOn ? 'Mute voice' : 'Unmute voice'}
            >
              {voiceOn ? <Volume2 className="size-4.5" /> : <VolumeX className="size-4.5" />}
            </Button>
            <Button
              variant={recording ? 'destructive' : 'secondary'}
              size="icon"
              className={cn('rounded-full size-11', recording && 'animate-pulse')}
              onClick={toggleMic}
              aria-label={recording ? 'Stop recording' : 'Start voice input'}
            >
              <Mic className="size-5" />
            </Button>
            <Popover onOpenChange={(v) => v && refreshMemory()}>
              <PopoverTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full relative" aria-label="What I remember">
                  <Brain className="size-4.5" />
                  {facts.length > 0 && (
                    <span className="absolute -top-1 -right-1 size-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                      {Math.min(facts.length, 99)}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent side="bottom" align="start" className="w-80 max-h-80 overflow-y-auto scroll-slim">
                <div className="space-y-2">
                  <p className="font-extrabold flex items-center gap-1.5">
                    <Brain className="size-4 text-primary" /> What {comp.name} remembers
                  </p>
                  {summary && (
                    <p className="text-xs text-muted-foreground leading-relaxed border-l-2 border-primary/40 pl-2 italic">
                      {summary}
                    </p>
                  )}
                  {facts.length === 0 && !summary ? (
                    <p className="text-xs text-muted-foreground">
                      Nothing yet — {comp.name} learns a little more each time you talk. Share
                      what matters to you and check back!
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {facts.map((f) => (
                        <li key={f.id} className="text-xs bg-muted/60 rounded-lg px-2.5 py-1.5">
                          {f.content}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* ---------- Chat ---------- */}
      <Card className="flex flex-col p-0 overflow-hidden min-h-[520px]">
        <div className="border-b bg-secondary/40 px-4 py-3 flex items-center gap-2">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
            <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500" />
          </span>
          <p className="font-extrabold">{comp.name}</p>
          <span className="text-xs text-muted-foreground hidden sm:block">· {comp.tagline}</span>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 min-h-[320px] max-h-[52vh] overflow-y-auto scroll-slim p-4 space-y-3"
          role="log"
          aria-live="polite"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'max-w-[85%] px-4 py-2.5 text-sm leading-relaxed animate-pop-in whitespace-pre-wrap',
                m.role === 'user'
                  ? 'ml-auto bg-primary text-primary-foreground rounded-2xl rounded-br-md'
                  : 'mr-auto bg-secondary text-secondary-foreground rounded-2xl rounded-bl-md'
              )}
            >
              {m.content}
            </div>
          ))}
          {busy && (
            <div className="mr-auto bg-secondary rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5 w-20 justify-center">
              {[0, 1, 2].map((i) => (
                <span key={i} className="typing-dot size-2 rounded-full bg-muted-foreground/60" />
              ))}
            </div>
          )}
        </div>

        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {STARTERS[persona].map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={busy}
                className="text-xs rounded-full border bg-card px-3 py-1.5 font-semibold hover:bg-secondary transition-colors disabled:opacity-50"
              >
                <Sparkles className="size-3 inline mr-1 text-primary" />
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="border-t p-3 flex gap-2 items-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder={
              persona === 'kid' ? 'Tell Buddy anything…' : `Tell ${comp.name} what's on your mind…`
            }
            disabled={busy || recording}
            maxLength={2000}
            className="rounded-full"
            aria-label="Message"
          />
          <Button
            onClick={() => send()}
            disabled={busy || !input.trim()}
            size="icon"
            className="rounded-full size-11 shrink-0"
            aria-label="Send message"
          >
            <Send className="size-4.5" />
          </Button>
        </div>
        <p className="px-4 pb-3 text-[11px] text-muted-foreground text-center">
          {persona === 'kid'
            ? 'Buddy is a friendly coach, not a doctor. Always tell a grown-up if something feels really wrong.'
            : 'Sage offers supportive conversation, not medical advice. In crisis, contact local emergency services or call/text 988 (US).'}
        </p>
      </Card>
    </div>
  )
}
