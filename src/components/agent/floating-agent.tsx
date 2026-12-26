'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles, X, Compass } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Tab } from '@/lib/types'

interface AgentMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  action?: string
}

const QUICK_CHIPS = [
  'I feel anxious right now',
  'Help me sleep tonight',
  'What can this app do?',
  'Surprise me ✨',
]

const ACTION_LABELS: Record<string, string> = {
  home: 'Go Home',
  companion: 'Open Companion',
  techniques: 'Open Calm Tools',
  podcasts: 'Open Listen',
  fun: 'Open Fun Zone',
  breathing: 'Start 4-7-8 breathing',
  grounding: 'Start grounding',
}

export default function FloatingAgent() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<AgentMsg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const persona = useAppStore((s) => s.persona)
  const tab = useAppStore((s) => s.tab)
  const name = useAppStore((s) => s.name)
  const setTab = useAppStore((s) => s.setTab)
  const setPendingExercise = useAppStore((s) => s.setPendingExercise)

  const scrollRef = useRef<HTMLDivElement>(null)
  const openedOnce = useRef(false)

  useEffect(() => {
    if (open && !openedOnce.current) {
      openedOnce.current = true
      setMessages([
        {
          id: 'hello',
          role: 'assistant',
          content:
            persona === 'kid'
              ? `Hi${name ? ` ${name}` : ''}! I'm Navi 🧭 I help you find fun stuff in MindBloom. Want a game, a story, or a surprise?`
              : `Hi${name ? ` ${name}` : ''}! I'm Navi, your guide around MindBloom. Tell me how you're feeling and I'll point you to the right tool — breathing, a technique, or a calming episode.`,
        },
      ])
    }
  }, [open, persona, name])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  function performAction(action: string) {
    const map: Record<string, Tab> = {
      home: 'home',
      companion: 'companion',
      techniques: 'techniques',
      podcasts: 'podcasts',
      fun: 'fun',
    }
    const kid = useAppStore.getState().persona === 'kid'
    if (action in map) {
      let target = map[action]
      if (kid && target === 'techniques') target = 'fun'
      setTab(target)
    } else if (action === 'breathing' || action === 'grounding') {
      if (kid) {
        setTab('fun')
        toast(
          action === 'breathing'
            ? '🎈 Tap the Balloon Breathing game!'
            : '🧸 Try the Feeling Checker or a story!'
        )
      } else {
        setPendingExercise(action === 'breathing' ? 'breathing' : 'grounding')
        setTab('techniques')
      }
    }
    if (action !== 'none') setOpen(false)
  }

  async function send(text?: string) {
    const content = (text ?? input).trim()
    if (!content || busy) return
    setInput('')
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: 'user', content }])
    setBusy(true)
    try {
      const profileId = useAppStore.getState().profileId
      let moodToday: number | null = null
      try {
        const res = await fetch(`/api/mood?profileId=${encodeURIComponent(profileId)}`)
        if (res.ok) {
          const d = await res.json()
          const today = new Date().toDateString()
          const e = (d.entries ?? []).find(
            (x: { createdAt: string }) => new Date(x.createdAt).toDateString() === today
          )
          moodToday = e?.score ?? null
        }
      } catch { /* mood is optional context */ }

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          persona,
          tab,
          name,
          moodToday,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error()
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: 'assistant', content: data.reply, action: data.action },
      ])
      if (data.action && data.action !== 'none') {
        useAppStore.getState().earnBadge('guide-friend')
      }
    } catch {
      toast.error('Navi is resting for a moment — try again soon.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'fixed right-4 z-50 size-14 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95',
          'bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-6',
          !open && 'animate-sparkle-ping'
        )}
        aria-label={open ? 'Close Navi guide' : 'Open Navi guide'}
      >
        {open ? <X className="size-6" /> : <Compass className="size-6" />}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed z-50 right-4 bottom-[calc(8.5rem+env(safe-area-inset-bottom))] md:bottom-[5.5rem] w-[min(92vw,380px)] max-h-[min(70vh,540px)] flex flex-col rounded-3xl border bg-card shadow-2xl overflow-hidden animate-pop-in">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-3 flex items-center gap-2">
            <span className="size-8 rounded-full bg-white/20 flex items-center justify-center">
              <Sparkles className="size-4" />
            </span>
            <div>
              <p className="font-extrabold text-sm leading-none">Navi</p>
              <p className="text-[11px] opacity-85">your wellness guide</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto scroll-slim p-3 space-y-2.5">
            {messages.map((m) => (
              <div key={m.id} className="space-y-1.5">
                <div
                  className={cn(
                    'max-w-[88%] px-3.5 py-2 text-[13px] leading-relaxed animate-pop-in whitespace-pre-wrap',
                    m.role === 'user'
                      ? 'ml-auto bg-primary text-primary-foreground rounded-2xl rounded-br-md'
                      : 'mr-auto bg-secondary text-secondary-foreground rounded-2xl rounded-bl-md'
                  )}
                >
                  {m.content}
                </div>
                {m.role === 'assistant' && m.action && m.action !== 'none' && (
                  <button
                    onClick={() => performAction(m.action!)}
                    className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent text-accent-foreground px-3 py-1.5 text-xs font-bold hover:brightness-95 transition-all"
                  >
                    {ACTION_LABELS[m.action] ?? 'Take me there'} →
                  </button>
                )}
              </div>
            ))}
            {busy && (
              <div className="mr-auto bg-secondary rounded-2xl rounded-bl-md px-4 py-2.5 flex items-center gap-1.5 w-16 justify-center">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="typing-dot size-1.5 rounded-full bg-muted-foreground/60" />
                ))}
              </div>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK_CHIPS.map((c) => (
                <button
                  key={c}
                  onClick={() => send(c)}
                  disabled={busy}
                  className="text-[11px] rounded-full border bg-muted/50 px-2.5 py-1 font-semibold hover:bg-secondary transition-colors disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="border-t p-2.5 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder="Ask Navi anything…"
              disabled={busy}
              maxLength={500}
              className="rounded-full h-9 text-sm"
              aria-label="Message Navi"
            />
            <Button
              size="icon"
              className="rounded-full size-9 shrink-0"
              onClick={() => send()}
              disabled={busy || !input.trim()}
              aria-label="Send"
            >
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
