'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ArrowRight, PartyPopper } from 'lucide-react'
import { toast } from 'sonner'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const STEPS = [
  { emoji: '👀', sense: 'See', count: 5, prompt: 'Look around slowly. Name 5 things you can see.' },
  { emoji: '✋', sense: 'Feel', count: 4, prompt: 'Notice 4 things your body can feel — the chair, your clothes, the floor, the air.' },
  { emoji: '👂', sense: 'Hear', count: 3, prompt: 'Listen carefully, near and far. Name 3 sounds.' },
  { emoji: '👃', sense: 'Smell', count: 2, prompt: 'Find 2 things you can smell — or 2 smells you love.' },
  { emoji: '👅', sense: 'Taste', count: 1, prompt: 'Name 1 thing you can taste right now — or 1 taste you enjoy.' },
]

export default function GroundingDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const [stepIdx, setStepIdx] = useState(0)
  const [tapped, setTapped] = useState<number[]>(STEPS.map(() => 0))
  const [finished, setFinished] = useState(false)
  const earnBadge = useAppStore((s) => s.earnBadge)

  function reset() {
    setStepIdx(0)
    setTapped(STEPS.map(() => 0))
    setFinished(false)
  }

  const step = STEPS[stepIdx]
  const count = tapped[stepIdx]
  const complete = count >= step.count

  function tap(i: number) {
    setTapped((prev) => {
      const next = [...prev]
      next[stepIdx] = i === next[stepIdx] ? i - 1 : i
      return next
    })
  }

  function next() {
    if (stepIdx === STEPS.length - 1) {
      setFinished(true)
      earnBadge('grounding')
      toast.success('Welcome back to now 🌍', {
        description: 'You just walked yourself home to the present moment.',
      })
    } else {
      setStepIdx((i) => i + 1)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        reset()
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md rounded-3xl">
        <DialogTitle className="sr-only">5-4-3-2-1 Grounding exercise</DialogTitle>
        <DialogDescription className="sr-only">
          Interactive grounding through the five senses
        </DialogDescription>

        {finished ? (
          <div className="py-10 text-center space-y-3">
            <span className="text-6xl">🌿</span>
            <h3 className="text-xl font-extrabold">You are here. Well done.</h3>
            <p className="text-sm text-muted-foreground">
              Take one more slow breath and carry this calm with you.
            </p>
            <Button className="rounded-full font-bold" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Sense {stepIdx + 1} of {STEPS.length}
              </p>
              <Progress value={((stepIdx + 1) / STEPS.length) * 100} className="w-28" />
            </div>

            <div className="text-center space-y-2">
              <span className="text-6xl block">{step.emoji}</span>
              <h3 className="text-xl font-extrabold">
                {step.count} things you can {step.sense.toLowerCase()}
              </h3>
              <p className="text-sm text-muted-foreground">{step.prompt}</p>
            </div>

            <div className="flex justify-center gap-2.5 py-2">
              {[...Array(step.count)].map((_, i) => {
                const filled = i < count
                return (
                  <button
                    key={i}
                    onClick={() => tap(i + 1)}
                    className={cn(
                      'size-12 rounded-2xl border-2 flex items-center justify-center text-xl transition-all',
                      filled
                        ? 'bg-primary border-primary text-primary-foreground scale-105 shadow'
                        : 'bg-muted/50 border-transparent hover:bg-secondary'
                    )}
                    aria-label={`Mark ${i + 1} found`}
                  >
                    {filled ? '✓' : i + 1}
                  </button>
                )
              })}
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Tap each circle as you notice something — {step.count - count} to go
            </p>

            <Button className="w-full rounded-full font-bold" disabled={!complete} onClick={next}>
              {stepIdx === STEPS.length - 1 ? (
                <>
                  <PartyPopper className="size-4 mr-1.5" /> Finish
                </>
              ) : (
                <>
                  Next <ArrowRight className="size-4 ml-1.5" />
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
