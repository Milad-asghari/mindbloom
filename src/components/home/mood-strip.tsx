'use client'

import { useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { MOOD_FACES } from '@/lib/content'
import { cn } from '@/lib/utils'
import type { MoodData } from '@/lib/types'

export default function MoodStrip({
  entries,
  kid,
}: {
  entries: MoodData[]
  kid: boolean
}) {
  const days = useMemo(() => {
    // Latest entry per calendar day, last 7 days
    const byDay = new Map<string, MoodData>()
    for (const e of entries) {
      const key = new Date(e.createdAt).toDateString()
      if (!byDay.has(key)) byDay.set(key, e) // entries are desc-ordered
    }
    const out: { date: Date; entry?: MoodData }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      out.push({ date: d, entry: byDay.get(d.toDateString()) })
    }
    return out
  }, [entries])

  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div>
          <h3 className="font-extrabold">{kid ? 'Your feeling week' : 'Your last 7 days'}</h3>
          <p className="text-xs text-muted-foreground">
            {kid ? 'Little dots of your week!' : 'Small moments, tracked gently.'}
          </p>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map(({ date, entry }) => {
            const face = entry ? MOOD_FACES[entry.score - 1] : null
            return (
              <div key={date.toDateString()} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'w-full rounded-xl flex items-end justify-center transition-all',
                    entry ? face!.color : 'bg-muted',
                    kid ? 'h-12' : 'h-10'
                  )}
                  style={{ opacity: entry ? 0.45 + entry.score * 0.11 : 1 }}
                  title={entry ? `${face!.label}${entry.note ? ` — ${entry.note}` : ''}` : 'No check-in'}
                >
                  <span className="text-lg pb-0.5">{face ? face.emoji : '·'}</span>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground">
                  {date.toLocaleDateString(undefined, { weekday: 'narrow' })}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
