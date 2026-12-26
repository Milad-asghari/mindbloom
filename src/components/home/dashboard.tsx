'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import {
  MessagesSquare,
  Wind,
  Podcast as PodcastIcon,
  Gamepad2,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Clock,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import {
  AFFIRMATIONS_ADULT,
  AFFIRMATIONS_KID,
  COMPANION,
  GOAL_CATEGORY,
  BADGES,
} from '@/lib/content'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import MoodCheckin from '@/components/home/mood-checkin'
import MoodStrip from '@/components/home/mood-strip'
import { toast } from 'sonner'
import type { MoodData, PodcastData, TipData } from '@/lib/types'

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Up late? Be gentle with yourself'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const persona = useAppStore((s) => s.persona)
  const name = useAppStore((s) => s.name)
  const goals = useAppStore((s) => s.goals)
  const setTab = useAppStore((s) => s.setTab)
  const badges = useAppStore((s) => s.badges)
  const setPendingExercise = useAppStore((s) => s.setPendingExercise)

  const [moods, setMoods] = useState<MoodData[]>([])
  const [tips, setTips] = useState<TipData[]>([])
  const [podcasts, setPodcasts] = useState<PodcastData[]>([])
  const [shuffle, setShuffle] = useState(0)
  const kid = persona === 'kid'
  const comp = COMPANION[persona]

  useEffect(() => {
    const profileId = useAppStore.getState().profileId
    if (profileId) {
      fetch(`/api/mood?profileId=${encodeURIComponent(profileId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d?.entries && setMoods(d.entries))
        .catch(() => {})
    }
    fetch(`/api/tips?audience=${persona}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.tips && setTips(d.tips))
      .catch(() => {})
    fetch(`/api/podcasts?audience=${persona}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.podcasts && setPodcasts(d.podcasts))
      .catch(() => {})
  }, [persona])

  const affirmations = kid ? AFFIRMATIONS_KID : AFFIRMATIONS_ADULT
  const dayIndex = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000)
    return (day + shuffle) % affirmations.length
  }, [shuffle, affirmations.length])

  const todayScore = useMemo(() => {
    const today = new Date().toDateString()
    const todayEntry = moods.find(
      (m) => new Date(m.createdAt).toDateString() === today
    )
    return todayEntry?.score ?? null
  }, [moods])

  const recommended = useMemo(() => {
    if (!tips.length) return []
    const cats = goals.flatMap((g) => GOAL_CATEGORY[g] ?? [])
    if (!cats.length) return tips.slice(0, 3)
    const matched = tips.filter((t) => cats.includes(t.category))
    return (matched.length ? matched : tips).slice(0, 3)
  }, [tips, goals])

  const featuredPodcast = podcasts[0]

  return (
    <div className="space-y-5">
      {/* ---------- Hero ---------- */}
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary/15 via-secondary/50 to-accent/40">
        <div className="absolute -right-10 -top-16 size-64 rounded-full bg-primary/15 blur-3xl animate-drift" />
        <div className="absolute right-32 top-24 size-40 rounded-full bg-accent/40 blur-3xl animate-drift-slow" />
        <CardContent className="relative flex flex-col md:flex-row items-center gap-6 p-6 md:p-8">
          <div className="flex-1 space-y-3 text-center md:text-left">
            <Badge variant="secondary" className="rounded-full font-bold">
              <Sparkles className="size-3 mr-1" /> Your safe space
            </Badge>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {greeting()}{name ? `, ${name}` : ''} {kid ? '🧸' : '☀️'}
            </h1>
            <p className="text-muted-foreground max-w-md">
              {kid
                ? 'Ready for a fun day with Buddy? Pick a game, share a feeling, or listen to a story!'
                : 'Whatever today holds — anxiety, a heavy mood, or butterflies before a big talk — you don’t have to face it alone. One small step is enough.'}
            </p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
              <Button className="rounded-full font-bold" onClick={() => setTab('companion')}>
                <MessagesSquare className="size-4 mr-1.5" />
                Talk to {comp.name}
              </Button>
              {kid ? (
                <Button variant="secondary" className="rounded-full font-bold" onClick={() => setTab('fun')}>
                  <Gamepad2 className="size-4 mr-1.5" /> Play a game
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  className="rounded-full font-bold"
                  onClick={() => {
                    setPendingExercise('breathing')
                    setTab('techniques')
                  }}
                >
                  <Wind className="size-4 mr-1.5" /> Breathe with me
                </Button>
              )}
            </div>
          </div>
          <div className="relative w-full max-w-[260px] md:w-[300px] shrink-0">
            <div className="relative aspect-[2/1] md:aspect-[3/2] rounded-3xl overflow-hidden shadow-lg">
              <Image
                src={kid ? '/art/mascot-buddy.png' : '/art/hero-calm.png'}
                alt={kid ? 'Buddy the friendly bear mascot waving' : 'Peaceful illustration of a person meditating on a green hill'}
                fill
                sizes="(max-width: 768px) 90vw, 300px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ---------- Mood row ---------- */}
      <div className="grid gap-4 md:grid-cols-2 items-start">
        <MoodCheckin
          kid={kid}
          todayScore={todayScore}
          onSaved={(entries) => setMoods(entries)}
        />
        <div className="space-y-4">
          <MoodStrip entries={moods} kid={kid} />
          {/* Affirmation */}
          <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-accent/40 to-card">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  {kid ? 'Today’s happy thought' : 'Today’s affirmation'}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setShuffle((s) => s + 1)}
                  aria-label="Another affirmation"
                >
                  <RefreshCw className="size-3.5" />
                </Button>
              </div>
              <p className="text-lg font-bold leading-snug">
                “{affirmations[dayIndex]}”
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ---------- For you ---------- */}
      {kid ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <KidActionCard
            emoji="🎈"
            title="Balloon Breathing"
            desc="Blow the big balloon and feel calm"
            onClick={() => setTab('fun')}
          />
          <KidActionCard
            emoji="🏆"
            title="Brave Board"
            desc={`${Object.values(badges).filter(Boolean).length} of ${BADGES.length} badges earned`}
            onClick={() => setTab('fun')}
          />
          <KidActionCard
            emoji="🎧"
            title="Story Time"
            desc="Cozy stories with Buddy"
            onClick={() => setTab('podcasts')}
          />
        </div>
      ) : (
        <>
          {recommended.length > 0 && (
            <div>
              <h2 className="text-lg font-extrabold mb-3 flex items-center gap-2">
                <Sparkles className="size-4.5 text-primary" /> For you today
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {recommended.map((tip) => (
                  <button
                    key={tip.id}
                    onClick={() => {
                      setPendingExercise(null)
                      setTab('techniques')
                      toast(`🧰 ${tip.title} is waiting in Calm Tools`, {
                        description: 'Find it under its category and press Start.',
                      })
                    }}
                    className="text-left"
                  >
                    <Card className="h-full transition-all hover:shadow-md hover:-translate-y-0.5">
                      <CardContent className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{tip.emoji}</span>
                          <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                            <Clock className="size-3" /> {tip.minutes} min
                          </span>
                        </div>
                        <p className="font-bold">{tip.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{tip.summary}</p>
                      </CardContent>
                    </Card>
                  </button>
                ))}
              </div>
            </div>
          )}
          {featuredPodcast && (
            <button className="text-left w-full" onClick={() => setTab('podcasts')}>
              <Card className="transition-all hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="relative size-16 rounded-2xl overflow-hidden shrink-0">
                    <Image
                      src={featuredPodcast.coverUrl}
                      alt={featuredPodcast.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Featured episode
                    </p>
                    <p className="font-extrabold truncate">{featuredPodcast.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {featuredPodcast.description}
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            </button>
          )}
        </>
      )}
    </div>
  )
}

function KidActionCard({
  emoji,
  title,
  desc,
  onClick,
}: {
  emoji: string
  title: string
  desc: string
  onClick: () => void
}) {
  return (
    <button onClick={onClick} className="text-left w-full">
      <Card className="h-full transition-all hover:shadow-md hover:-translate-y-0.5 border-2">
        <CardContent className="p-4 space-y-1">
          <span className="text-3xl block">{emoji}</span>
          <p className="font-extrabold">{title}</p>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </CardContent>
      </Card>
    </button>
  )
}
