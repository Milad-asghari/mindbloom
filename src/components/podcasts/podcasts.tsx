'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { Headphones, Play, Clock } from 'lucide-react'
import { useAppStore, usePlayerStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { PodcastData } from '@/lib/types'

const ADULT_CATS = [
  { id: 'all', label: 'For you' },
  { id: 'calm', label: '🕊️ Calm' },
  { id: 'anxiety', label: '🌊 Anxiety' },
  { id: 'confidence', label: '💪 Confidence' },
  { id: 'sleep', label: '🌙 Sleep' },
]

export default function Podcasts() {
  const persona = useAppStore((s) => s.persona)
  const [podcasts, setPodcasts] = useState<PodcastData[]>([])
  const [fetchedPersona, setFetchedPersona] = useState(persona)
  const [category, setCategory] = useState('all')
  const load = usePlayerStore((s) => s.load)
  const currentId = usePlayerStore((s) => s.current?.id)
  const isPlaying = usePlayerStore((s) => s.playing)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/podcasts?audience=${persona}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return
        if (d?.podcasts) setPodcasts(d.podcasts)
        setFetchedPersona(persona)
      })
      .catch(() => {
        if (!cancelled) setFetchedPersona(persona)
      })
    return () => {
      cancelled = true
    }
  }, [persona])

  const loading = fetchedPersona !== persona

  const kid = persona === 'kid'
  const cats = kid ? [{ id: 'all', label: 'All stories' }] : ADULT_CATS

  const filtered = useMemo(
    () => (category === 'all' ? podcasts : podcasts.filter((p) => p.category === category)),
    [podcasts, category]
  )

  function play(p: PodcastData) {
    load(p)
    useAppStore.getState().earnBadge('story-time')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">
          {kid ? 'Story Time 🎧' : 'Listen & unwind 🎧'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {kid
            ? 'Cozy stories and calm-down adventures with Buddy.'
            : 'Short guided audio moments — for calm mornings, anxious afternoons, brave stages, and deep sleep.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-bold transition-all',
              category === c.id
                ? 'bg-primary text-primary-foreground border-primary shadow'
                : 'bg-card hover:bg-secondary'
            )}
            aria-pressed={category === c.id}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="h-64 animate-pulse bg-muted/50 border-0" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const active = currentId === p.id
            return (
              <Card
                key={p.id}
                className={cn(
                  'overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5',
                  active && 'border-primary shadow-md'
                )}
              >
                <div className="relative aspect-square group">
                  <Image
                    src={p.coverUrl}
                    alt={`${p.title} cover art`}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <Button
                    size="icon"
                    className="absolute bottom-3 right-3 rounded-full size-11 shadow-lg transition-transform group-hover:scale-105"
                    onClick={() => play(p)}
                    aria-label={`Play ${p.title}`}
                  >
                    <Play className="size-5" />
                  </Button>
                  {active && (
                    <Badge className="absolute top-3 left-3 rounded-full font-bold">
                      <Headphones className="size-3 mr-1" /> {isPlaying ? 'Playing' : 'Paused'}
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4 space-y-1.5">
                  <p className="font-extrabold leading-snug">{p.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                  <p className="text-[11px] font-bold text-muted-foreground flex items-center gap-1 pt-1">
                    <Clock className="size-3" /> ~{p.duration}s
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
