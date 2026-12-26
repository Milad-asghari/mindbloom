'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sprout } from 'lucide-react'
import { toast } from 'sonner'
import { GOAL_OPTIONS } from '@/lib/content'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import type { Persona } from '@/lib/types'

const GOAL_EMOJI: Record<string, string> = {
  Anxiety: '🌊',
  'Low mood': '🌧️',
  'Public speaking': '🎤',
  Stress: '🌪️',
  Sleep: '🌙',
  'Just exploring': '🧭',
}

export default function OnboardingDialog() {
  const onboarded = useAppStore((s) => s.onboarded)
  const [open, setOpen] = useState(true)
  const [name, setName] = useState('')
  const [goals, setGoals] = useState<string[]>([])
  const [persona, setPersona] = useState<Persona>('adult')
  const [saving, setSaving] = useState(false)

  const show = open && !onboarded

  function toggleGoal(g: string) {
    setGoals((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g].slice(0, 4)
    )
  }

  async function start() {
    setSaving(true)
    try {
      const store = useAppStore.getState()
      const profileId = store.profileId || undefined
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId,
          name: name.trim() || null,
          persona,
          goals,
        }),
      })
      const data = await res.json()
      store.setProfile({
        profileId: data?.profile?.id ?? profileId,
        name: name.trim() || null,
        goals,
        onboarded: true,
      })
      store.setPersona(persona)
      setOpen(false)
      toast(
        persona === 'kid'
          ? '🧸 Yay, welcome to MindBloom!'
          : '🌱 Welcome to MindBloom!',
        {
          description:
            persona === 'kid'
              ? 'Buddy is so happy to meet you!'
              : 'Your calm companion is ready. Let’s take the first small step together.',
        }
      )
    } catch {
      toast.error('Could not save your profile. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={show} onOpenChange={(v) => { if (!v && !onboarded) { /* keep open until skipped */ setOpen(false); useAppStore.getState().setProfile({ onboarded: true }) } else if (!v) setOpen(false) }}>
      <DialogContent className="max-w-lg rounded-3xl" showCloseButton={false}>
        <DialogTitle className="sr-only">Welcome to MindBloom</DialogTitle>
        <DialogDescription className="sr-only">
          Set up your wellness profile
        </DialogDescription>
        <div className="text-center space-y-1.5 pt-2">
          <span className="inline-flex size-14 rounded-2xl bg-gradient-to-br from-primary to-accent items-center justify-center shadow-md mb-2">
            <Sprout className="size-7 text-primary-foreground" />
          </span>
          <h2 className="text-2xl font-extrabold">Welcome to MindBloom 🌱</h2>
          <p className="text-sm text-muted-foreground">
            A gentle space for anxious days, heavy hearts, and finding your brave voice.
          </p>
        </div>

        <div className="space-y-5 mt-4">
          <div className="space-y-1.5">
            <label htmlFor="ob-name" className="text-sm font-bold">
              What should we call you? <span className="text-muted-foreground font-medium">(optional)</span>
            </label>
            <Input
              id="ob-name"
              placeholder="A nickname is perfect"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-bold">
              What would you like help with? <span className="text-muted-foreground font-medium">(pick up to 4)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map((g) => {
                const active = goals.includes(g)
                return (
                  <button
                    key={g}
                    onClick={() => toggleGoal(g)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all',
                      active
                        ? 'bg-primary text-primary-foreground border-primary shadow'
                        : 'bg-card hover:bg-secondary'
                    )}
                    aria-pressed={active}
                  >
                    {GOAL_EMOJI[g]} {g}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-bold">Who is this journey for?</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPersona('adult')}
                className={cn(
                  'rounded-2xl border-2 p-4 text-left transition-all',
                  persona === 'adult'
                    ? 'border-primary bg-secondary/60 shadow-sm'
                    : 'bg-card hover:border-muted-foreground/30'
                )}
              >
                <div className="text-2xl mb-1">🌿</div>
                <div className="font-extrabold">For me (grown-up)</div>
                <div className="text-xs text-muted-foreground">
                  Sage, calm tools & podcasts
                </div>
              </button>
              <button
                onClick={() => setPersona('kid')}
                className={cn(
                  'rounded-2xl border-2 p-4 text-left transition-all',
                  persona === 'kid'
                    ? 'border-primary bg-secondary/60 shadow-sm'
                    : 'bg-card hover:border-muted-foreground/30'
                )}
              >
                <div className="text-2xl mb-1">🧸</div>
                <div className="font-extrabold">For a kid</div>
                <div className="text-xs text-muted-foreground">
                  Buddy, games & stories
                </div>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={start}
              disabled={saving}
              className="flex-1 rounded-full font-bold h-11"
            >
              {saving ? 'Planting seeds…' : 'Start my journey'}
            </Button>
            <Button
              variant="ghost"
              disabled={saving}
              onClick={() => {
                useAppStore.getState().setProfile({ onboarded: true })
                setOpen(false)
              }}
            >
              Skip
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
