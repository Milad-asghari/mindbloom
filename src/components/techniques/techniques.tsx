'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Clock, Sparkles, Wind, Globe } from 'lucide-react'
import { CATEGORY_META } from '@/lib/content'
import { useAppStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import BreathingDialog from '@/components/techniques/breathing-dialog'
import GroundingDialog from '@/components/techniques/grounding-dialog'
import TipDialog from '@/components/techniques/tip-dialog'
import { cn } from '@/lib/utils'
import type { TipData } from '@/lib/types'

export default function Techniques() {
  const [tips, setTips] = useState<TipData[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [selectedTip, setSelectedTip] = useState<TipData | null>(null)
  const [breathingOpen, setBreathingOpen] = useState(false)
  const [groundingOpen, setGroundingOpen] = useState(false)
  const completedTips = useAppStore((s) => s.completedTips)
  const pendingExercise = useAppStore((s) => s.pendingExercise)
  const setPendingExercise = useAppStore((s) => s.setPendingExercise)

  useEffect(() => {
    fetch('/api/tips?audience=adult')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.tips && setTips(d.tips))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (pendingExercise === 'breathing') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- open dialog for a pending exercise requested elsewhere
      setBreathingOpen(true)
      setPendingExercise(null)
    } else if (pendingExercise === 'grounding') {
      setGroundingOpen(true)
      setPendingExercise(null)
    }
  }, [pendingExercise, setPendingExercise])

  const categories = useMemo(() => {
    const set = new Set(tips.map((t) => t.category))
    return ['all', ...Array.from(set)]
  }, [tips])

  const filtered = useMemo(
    () => (category === 'all' ? tips : tips.filter((t) => t.category === category)),
    [tips, category]
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Calm Tools 🧰</h1>
        <p className="text-sm text-muted-foreground">
          Bite-size, evidence-informed techniques for anxious waves, heavy days, and
          stage nerves. Start with a featured exercise or pick a card.
        </p>
      </div>

      {/* Featured interactive exercises */}
      <div className="grid gap-4 sm:grid-cols-2">
        <button onClick={() => setBreathingOpen(true)} className="text-left">
          <Card className="h-full overflow-hidden border-primary/25 transition-all hover:shadow-lg hover:-translate-y-0.5">
            <CardContent className="relative p-5 space-y-2">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 size-24 rounded-full border-[6px] border-primary/20 flex items-center justify-center">
                <div className="size-14 rounded-full bg-primary/15 flex items-center justify-center">
                  <Wind className="size-6 text-primary" />
                </div>
              </div>
              <Badge className="rounded-full font-bold">Featured exercise</Badge>
              <h3 className="text-lg font-extrabold">4-7-8 Breathing</h3>
              <p className="text-sm text-muted-foreground max-w-[70%]">
                A paced breathing journey with a guiding circle. Four rounds is all it
                takes to tell your body: we are safe.
              </p>
              <p className="text-xs font-bold text-primary">2 minutes · guided</p>
            </CardContent>
          </Card>
        </button>
        <button onClick={() => setGroundingOpen(true)} className="text-left">
          <Card className="h-full overflow-hidden border-accent/50 transition-all hover:shadow-lg hover:-translate-y-0.5">
            <CardContent className="relative p-5 space-y-2">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-6xl opacity-80">🌍</div>
              <Badge variant="secondary" className="rounded-full font-bold">Featured exercise</Badge>
              <h3 className="text-lg font-extrabold">5-4-3-2-1 Grounding</h3>
              <p className="text-sm text-muted-foreground max-w-[70%]">
                Overwhelmed? Walk through your five senses and come back to the present
                moment, step by step.
              </p>
              <p className="text-xs font-bold text-primary">5 minutes · interactive</p>
            </CardContent>
          </Card>
        </button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const meta = CATEGORY_META[c]
          const active = category === c
          return (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-bold transition-all',
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow'
                  : 'bg-card hover:bg-secondary'
              )}
              aria-pressed={active}
            >
              {meta ? `${meta.emoji} ${meta.label}` : 'All'}
            </button>
          )
        })}
      </div>

      {/* Tip cards */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="h-36 animate-pulse bg-muted/50 border-0" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tip) => {
            const done = completedTips.includes(tip.slug)
            return (
              <button key={tip.id} onClick={() => setSelectedTip(tip)} className="text-left">
                <Card
                  className={cn(
                    'h-full transition-all hover:shadow-md hover:-translate-y-0.5',
                    done && 'opacity-80 border-primary/30'
                  )}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <span className="text-3xl">{tip.emoji}</span>
                      <div className="flex items-center gap-1.5">
                        {done && (
                          <Badge className="rounded-full gap-1 font-bold">
                            <Check className="size-3" /> Done
                          </Badge>
                        )}
                        <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                          <Clock className="size-3" /> {tip.minutes} min
                        </span>
                      </div>
                    </div>
                    <p className="font-extrabold leading-snug">{tip.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-3">{tip.summary}</p>
                    <p className="text-[11px] font-bold text-primary pt-1">
                      {CATEGORY_META[tip.category]?.emoji} {CATEGORY_META[tip.category]?.label}
                    </p>
                  </CardContent>
                </Card>
              </button>
            )
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Sparkles className="size-3.5 text-primary" />
        These tools are practice, not therapy. If you are struggling a lot, reaching out
        to a professional is a strong and brave move.
      </p>

      <TipDialog key={selectedTip?.id ?? 'none'} tip={selectedTip} onClose={() => setSelectedTip(null)} />
      <BreathingDialog open={breathingOpen} onOpenChange={setBreathingOpen} />
      <GroundingDialog open={groundingOpen} onOpenChange={setGroundingOpen} />
    </div>
  )
}
