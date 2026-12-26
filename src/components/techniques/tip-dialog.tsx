'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { useAppStore } from '@/lib/store'
import { CATEGORY_META } from '@/lib/content'
import { cn } from '@/lib/utils'
import type { TipData } from '@/lib/types'

export default function TipDialog({
  tip,
  onClose,
}: {
  tip: TipData | null
  onClose: () => void
}) {
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const completedTips = useAppStore((s) => s.completedTips)
  const markTipDone = useAppStore((s) => s.markTipDone)
  const earnBadge = useAppStore((s) => s.earnBadge)

  if (!tip) return null

  const done = completedTips.includes(tip.slug)
  const allChecked = checked.size === tip.steps.length && tip.steps.length > 0

  function toggle(i: number) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  function complete() {
    markTipDone(tip.slug)
    earnBadge('tool-user')
    toast.success(`${tip.emoji} ${tip.title} — complete!`, {
      description: 'Small steps, real change. It is in your history now.',
    })
    onClose()
  }

  return (
    <Dialog open={!!tip} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md rounded-3xl max-h-[85vh] overflow-y-auto scroll-slim">
        <DialogTitle className="sr-only">{tip.title}</DialogTitle>
        <DialogDescription className="sr-only">{tip.summary}</DialogDescription>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="text-4xl">{tip.emoji}</span>
            <div className="space-y-1 flex-1">
              <h3 className="text-xl font-extrabold leading-tight">{tip.title}</h3>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="rounded-full text-[11px] font-bold">
                  {CATEGORY_META[tip.category]?.emoji} {CATEGORY_META[tip.category]?.label}
                </Badge>
                <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" /> {tip.minutes} min
                </span>
                {done && (
                  <Badge className="rounded-full text-[11px] gap-1 font-bold">
                    <CheckCircle2 className="size-3" /> Completed
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">{tip.summary}</p>

          <Progress
            value={(checked.size / Math.max(tip.steps.length, 1)) * 100}
            className="h-2"
          />

          <ol className="space-y-2.5">
            {tip.steps.map((s, i) => (
              <li
                key={i}
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3 transition-colors',
                  checked.has(i) ? 'bg-secondary/60 border-primary/25' : 'bg-card'
                )}
              >
                <Checkbox
                  id={`step-${tip.id}-${i}`}
                  checked={checked.has(i)}
                  onCheckedChange={() => toggle(i)}
                  className="mt-0.5"
                />
                <label
                  htmlFor={`step-${tip.id}-${i}`}
                  className={cn(
                    'text-sm leading-relaxed cursor-pointer',
                    checked.has(i) && 'line-through opacity-70'
                  )}
                >
                  <span className="font-bold mr-1.5">{i + 1}.</span>
                  {s}
                </label>
              </li>
            ))}
          </ol>

          <Button
            className="w-full rounded-full font-bold"
            disabled={!allChecked && !done}
            onClick={complete}
            variant={done ? 'secondary' : 'default'}
          >
            {done
              ? 'Completed — nice!'
              : allChecked
                ? 'Mark as complete 🎉'
                : `Check all steps to complete (${checked.size}/${tip.steps.length})`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
