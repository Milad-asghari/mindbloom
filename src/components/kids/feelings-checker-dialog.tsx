'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const FEELINGS = [
  { emoji: '😟', label: 'Worried', advice: 'Fluttery tummy? Let’s blow the worry away with balloon breathing!', action: 'balloon' as const, cta: '🎈 Blow the balloon' },
  { emoji: '😢', label: 'Sad', advice: 'Sad days need cozy things. A warm story can hug your ears!', action: 'story' as const, cta: '🎧 Play a story' },
  { emoji: '😠', label: 'Angry', advice: 'Big fire inside? Blow the pretend candles — whoosh, whoosh!', action: 'candles' as const, cta: '🕯️ See the calm tool' },
  { emoji: '😋', label: 'Happy', advice: 'Yay! Happy is the best feeling. Keep it by telling someone you love them!', action: 'brave' as const, cta: '🏆 Visit Brave Board' },
  { emoji: '🥱', label: 'Sleepy', advice: 'Time to count sleepy stars. A soft story will carry you to dreamland.', action: 'story' as const, cta: '🌙 Count stars' },
  { emoji: '😜', label: 'Silly', advice: 'Wiggle like jelly three times… then FREEZE like a penguin!', action: 'none' as const, cta: '🐧 Okay!' },
]

export default function FeelingsCheckerDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const setTab = useAppStore((s) => s.setTab)
  const earnBadge = useAppStore((s) => s.earnBadge)

  const feeling = picked !== null ? FEELINGS[picked] : null

  function go() {
    if (!feeling) return
    earnBadge('mood-buddy')
    onOpenChange(false)
    if (feeling.action === 'balloon') {
      setTab('fun')
      toast('🎈 Tap the Balloon Breathing game to start!')
    } else if (feeling.action === 'story') {
      setTab('podcasts')
    } else if (feeling.action === 'brave') {
      toast('🏆 Scroll down in the Fun Zone to see your Brave Board!')
    } else if (feeling.action === 'candles') {
      toast('🕯️ Ask a grown-up to find Blow the Candles in Buddy’s tips!')
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setPicked(null)
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md rounded-3xl">
        <DialogTitle className="text-center text-xl font-extrabold">
          How do you feel, friend?
        </DialogTitle>
        <DialogDescription className="text-center">
          Tap the face that matches your inside weather
        </DialogDescription>

        {!feeling ? (
          <div className="grid grid-cols-3 gap-3 py-2">
            {FEELINGS.map((f, i) => (
              <button
                key={f.label}
                onClick={() => setPicked(i)}
                className={cn(
                  'rounded-2xl border-2 py-4 flex flex-col items-center gap-1 transition-all active:scale-95 hover:bg-secondary/60',
                  picked === i ? 'border-primary bg-secondary/70' : 'border-transparent bg-muted/40'
                )}
              >
                <span className="text-4xl">{f.emoji}</span>
                <span className="text-xs font-extrabold">{f.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4 py-2 text-center animate-pop-in">
            <span className="text-6xl block">{feeling.emoji}</span>
            <p className="font-extrabold text-lg">{feeling.label} — that’s okay!</p>
            <p className="text-sm text-muted-foreground">{feeling.advice}</p>
            <div className="flex gap-2 justify-center">
              <Button className="rounded-full font-bold" onClick={go}>
                {feeling.cta}
              </Button>
              <Button variant="ghost" onClick={() => setPicked(null)}>
                Back
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
