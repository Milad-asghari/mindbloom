'use client'

import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { useAppStore } from '@/lib/store'

const PHASES = [
  { label: 'Breathe in', hint: 'slowly through your nose', secs: 4, scale: 1 },
  { label: 'Hold', hint: 'gently, no strain', secs: 7, scale: 1 },
  { label: 'Breathe out', hint: 'softly through your mouth', secs: 8, scale: 0.5 },
]
const TARGET_CYCLES = 4

interface TimerState {
  phase: number
  remaining: number
  cycles: number
}

export default function BreathingDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const [running, setRunning] = useState(false)
  const [timer, setTimer] = useState<TimerState>({ phase: 0, remaining: PHASES[0].secs, cycles: 0 })
  const timerRef = useRef<TimerState>(timer)
  const earnBadge = useAppStore((s) => s.earnBadge)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const t = timerRef.current
      let next: TimerState
      if (t.remaining > 1) {
        next = { ...t, remaining: t.remaining - 1 }
      } else {
        const nextPhase = (t.phase + 1) % PHASES.length
        next = {
          phase: nextPhase,
          remaining: PHASES[nextPhase].secs,
          cycles: nextPhase === 0 ? t.cycles + 1 : t.cycles,
        }
      }
      timerRef.current = next
      setTimer(next)
      if (next.phase === 0 && next.cycles >= TARGET_CYCLES) {
        setRunning(false)
        earnBadge('breathing')
        toast.success('Beautiful work 🌿', {
          description: 'Four full rounds complete. Notice how your body feels now.',
        })
      }
    }, 1000)
    return () => clearInterval(id)
  }, [running, earnBadge])

  const phase = PHASES[timer.phase]
  const started = timer.phase > 0 || timer.remaining < PHASES[0].secs

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setRunning(false)
        const fresh = { phase: 0, remaining: PHASES[0].secs, cycles: 0 }
        timerRef.current = fresh
        setTimer(fresh)
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md rounded-3xl" showCloseButton={false}>
        <DialogTitle className="sr-only">4-7-8 Breathing exercise</DialogTitle>
        <DialogDescription className="sr-only">
          Guided paced breathing with a visual circle
        </DialogDescription>

        <div className="flex flex-col items-center gap-6 py-4 select-none">
          <div className="flex items-center gap-2">
            {[...Array(TARGET_CYCLES)].map((_, i) => (
              <span
                key={i}
                className={`size-2.5 rounded-full ${i < timer.cycles ? 'bg-primary' : 'bg-muted'}`}
              />
            ))}
            <span className="text-xs font-bold text-muted-foreground ml-1">
              round {Math.min(timer.cycles + 1, TARGET_CYCLES)} of {TARGET_CYCLES}
            </span>
          </div>

          <div className="relative size-64 md:size-72 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-primary/15" />
            <div className="absolute inset-6 rounded-full border border-primary/15" />
            <div
              className="breath-circle absolute inset-10 rounded-full bg-gradient-to-br from-primary/70 to-primary/40 shadow-inner"
              style={{
                transform: `scale(${started || running ? phase.scale : 0.5})`,
                transitionDuration: `${phase.secs}s`,
              }}
            />
            <div className="relative z-10 text-center">
              <p className="text-5xl font-extrabold tabular-nums text-foreground drop-shadow-sm">
                {timer.remaining}
              </p>
              <p className="font-bold">{phase.label}</p>
              <p className="text-xs text-muted-foreground">{phase.hint}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="lg"
              className="rounded-full font-bold w-32"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? (
                <>
                  <Pause className="size-4 mr-1.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4 mr-1.5" /> {timer.cycles > 0 ? 'Resume' : 'Begin'}
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => {
                setRunning(false)
                const fresh = { phase: 0, remaining: PHASES[0].secs, cycles: 0 }
                timerRef.current = fresh
                setTimer(fresh)
              }}
              aria-label="Reset"
            >
              <RotateCcw className="size-4" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center max-w-[260px]">
            Find a comfortable seat. Let the circle lead you — in for 4, hold for 7, out
            for 8.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
