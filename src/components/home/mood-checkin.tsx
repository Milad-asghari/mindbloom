'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MOOD_FACES } from '@/lib/content'
import { useAppStore } from '@/lib/store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { MoodData } from '@/lib/types'

export default function MoodCheckin({
  kid,
  todayScore,
  onSaved,
}: {
  kid: boolean
  todayScore: number | null
  onSaved: (entries: MoodData[]) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!selected) return
    setSaving(true)
    try {
      const profileId = useAppStore.getState().profileId
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, score: selected, note }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error()
      onSaved(data.entries)
      useAppStore.getState().earnBadge('mood-buddy')
      toast(
        kid
          ? `${MOOD_FACES[selected - 1].emoji} Thanks for telling me how you feel!`
          : `${MOOD_FACES[selected - 1].emoji} Mood saved — thanks for checking in.`,
        {
          description:
            selected <= 2
              ? kid
                ? 'Hard moments pass. Buddy is here if you want to talk!'
                : 'Rough days deserve extra care. Sage is here if you want to talk.'
              : undefined,
        }
      )
      setSelected(null)
      setNote('')
    } catch {
      toast.error('Could not save your mood. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div>
          <h3 className="font-extrabold text-lg">
            {kid ? 'How do you feel right now?' : 'How are you feeling today?'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {kid
              ? 'Tap the face that matches your inside weather!'
              : todayScore
                ? 'You already checked in today — you can always update it.'
                : 'Naming a feeling is the first step to gently changing it.'}
          </p>
        </div>

        <div className="flex justify-between gap-1.5" role="group" aria-label="Mood scale from 1 to 5">
          {MOOD_FACES.map((f) => {
            const active = selected === f.score
            return (
              <button
                key={f.score}
                onClick={() => setSelected(f.score)}
                className={cn(
                  'flex-1 rounded-2xl border-2 py-3 flex flex-col items-center gap-1 transition-all',
                  active
                    ? 'border-primary bg-secondary/70 scale-105 shadow-sm'
                    : 'border-transparent bg-muted/50 hover:bg-secondary/60'
                )}
                aria-pressed={active}
                aria-label={`${f.label} (${f.score} of 5)`}
              >
                <span className={cn('text-3xl', kid && 'text-4xl')}>{f.emoji}</span>
                <span className="text-[10px] font-bold text-muted-foreground">{f.label}</span>
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <div className="flex gap-2 animate-pop-in">
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={kid ? 'Want to tell Buddy why? (optional)' : 'What’s behind this feeling? (optional)'}
              maxLength={200}
            />
            <Button onClick={save} disabled={saving} className="rounded-full font-bold shrink-0">
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
