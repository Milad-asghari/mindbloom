'use client'

import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { useAppStore } from '@/lib/store'

const COLORS = [
  'from-rose-300 to-rose-400',
  'from-amber-300 to-amber-400',
  'from-emerald-300 to-emerald-400',
  'from-teal-300 to-teal-400',
]
const TARGET = 3
const PHASE_SECS: Record<'in' | 'hold' | 'out', number> = { in: 4, hold: 2, out: 4 }

interface TimerState {
  phase: 'in' | 'hold' | 'out'
  remaining: number
  cycles: number
}

function freshTimer(): TimerState {
  return { phase: 'out', remaining: 4, cycles: 0 }
}

export default function BalloonBreathingDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const [running, setRunning] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const [colorIdx, setColorIdx] = useState(0)
  const [timer, setTimer] = useState<TimerState>(freshTimer())
  const timerRef = useRef<TimerState>(timer)
  const earnBadge = useAppStore((s) => s.earnBadge)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const t = timerRef.current
      if (t.remaining > 1) {
        const next = { ...t, remaining: t.remaining - 1 }
        timerRef.current = next
        setTimer(next)
        return
      }
      // advance phase
      if (t.phase === 'in') {
        const next: TimerState = { phase: 'hold', remaining: PHASE_SECS.hold, cycles: t.cycles }
        timerRef.current = next
        setTimer(next)
      } else if (t.phase === 'hold') {
        const next: TimerState = { phase: 'out', remaining: PHASE_SECS.out, cycles: t.cycles }
        timerRef.current = next
        setTimer(next)
      } else {
        const cycles = t.cycles + 1
        setColorIdx((i) => (i + 1) % COLORS.length)
        if (cycles >= TARGET) {
          setRunning(false)
          setCelebrating(true)
          earnBadge('first-breath')
          toast.success('You did it! 🎉', {
            description: 'Three big balloon breaths. Feel how calm your body is!',
          })
        } else {
          const next: TimerState = { phase: 'in', remaining: PHASE_SECS.in, cycles }
          timerRef.current = next
          setTimer(next)
        }
      }
    }, 1000)
    return () => clearInterval(id)
  }, [running, earnBadge])

  function reset() {
    setRunning(false)
    setCelebrating(false)
    setColorIdx(0)
    const fresh = freshTimer()
    timerRef.current = fresh
    setTimer(fresh)
  }

  const scale = timer.phase === 'out' ? 0.55 : 1
  const label =
    timer.phase === 'in' ? 'Breathe in…' : timer.phase === 'hold' ? 'Hold it…' : 'Blow out…'
  const color = COLORS[colorIdx]

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        reset()
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md rounded-3xl" showCloseButton={false}>
        <DialogTitle className="text-center text-xl font-extrabold">
          🎈 Balloon Breathing
        </DialogTitle>
        <DialogDescription className="sr-only">
          A balloon breathing game for kids
        </DialogDescription>

        <div className="flex flex-col items-center gap-4 pb-2 select-none">
          <div className="relative h-60 w-full flex items-end justify-center overflow-hidden">
            {celebrating &&
              ['🎉', '⭐', '✨', '🎊', '💛', '🌟'].map((e, i) => (
                <span
                  key={i}
                  className="celebrate-piece absolute text-2xl bottom-24"
                  style={{ left: `${8 + i * 15}%`, animationDelay: `${i * 0.15}s` }}
                >
                  {e}
                </span>
              ))}
            <div
              className="balloon-body relative"
              style={{
                transform: `scale(${scale})`,
                transitionDuration: timer.phase === 'hold' ? '2s' : '4s',
              }}
            >
              <div
                className={`size-40 md:size-44 rounded-[50%] bg-gradient-to-br ${color} shadow-lg flex items-center justify-center`}
              >
                <span className="text-white text-4xl font-extrabold drop-shadow-md tabular-nums">
                  {celebrating ? '🎉' : timer.remaining}
                </span>
              </div>
              <div className="mx-auto w-0.5 h-14 bg-[#8d7b6a]" />
              <div className="mx-auto -mt-1 w-3 h-3 rotate-45 bg-[#c9b8a5] rounded-sm" />
            </div>
          </div>

          <div className="text-center -mt-2">
            <p className="text-xl font-extrabold">{celebrating ? 'Hooray!' : label}</p>
            <p className="text-xs text-muted-foreground">
              {celebrating
                ? 'Three balloon breaths done — you are a breathing superstar!'
                : timer.cycles > 0
                  ? `Balloon ${timer.cycles + 1} of ${TARGET}`
                  : 'Follow the balloon with your breath'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="lg"
              className="rounded-full font-bold w-32"
              onClick={() => {
                if (celebrating) {
                  reset()
                }
                setRunning((r) => !r)
              }}
            >
              {running ? (
                <>
                  <Pause className="size-4 mr-1.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4 mr-1.5" /> {timer.cycles > 0 || celebrating ? 'Again!' : 'Start'}
                </>
              )}
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full" onClick={reset} aria-label="Reset">
              <RotateCcw className="size-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
