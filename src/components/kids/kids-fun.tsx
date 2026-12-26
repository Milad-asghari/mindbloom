'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Lock, Sparkles } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { BADGES } from '@/lib/content'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import BalloonBreathingDialog from '@/components/kids/balloon-breathing-dialog'
import FeelingsCheckerDialog from '@/components/kids/feelings-checker-dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function KidsFun() {
  const setTab = useAppStore((s) => s.setTab)
  const badges = useAppStore((s) => s.badges)
  const [balloonOpen, setBalloonOpen] = useState(false)
  const [feelingsOpen, setFeelingsOpen] = useState(false)

  const earned = BADGES.filter((b) => badges[b.id]).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-accent/50 via-secondary/60 to-card">
        <div className="absolute -left-8 -bottom-12 size-44 rounded-full bg-accent/60 blur-3xl animate-drift" />
        <CardContent className="relative flex items-center gap-5 p-6">
          <div className="relative size-24 md:size-28 shrink-0 rounded-3xl overflow-hidden shadow-md animate-wiggle">
            <Image src="/art/mascot-buddy.png" alt="Buddy the bear waving" fill sizes="112px" className="object-cover" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold">Fun Zone 🎠</h1>
            <p className="text-sm text-muted-foreground font-semibold max-w-sm">
              Hi friend! What should we play today? Pick a game or check your badges!
            </p>
            <p className="text-xs font-bold text-primary">
              {earned} of {BADGES.length} badges collected ⭐
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Games */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GameCard
          emoji="🎈"
          title="Balloon Breathing"
          desc="Blow the big balloon in… and out"
          onClick={() => setBalloonOpen(true)}
        />
        <GameCard
          emoji="💗"
          title="Feeling Checker"
          desc="Tell Buddy how you feel"
          onClick={() => setFeelingsOpen(true)}
        />
        <GameCard
          emoji="🏆"
          title="Brave Board"
          desc="See your sparkle badges below"
          onClick={() =>
            document.getElementById('brave-board')?.scrollIntoView({ behavior: 'smooth' })
          }
        />
        <GameCard
          emoji="🎧"
          title="Story Time"
          desc="Cozy stories with Buddy"
          onClick={() => setTab('podcasts')}
        />
      </div>

      {/* Brave Board */}
      <div id="brave-board" className="space-y-3 scroll-mt-24">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <Sparkles className="size-4.5 text-primary" /> Brave Board
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BADGES.map((b) => {
            const unlocked = !!badges[b.id]
            return (
              <Card
                key={b.id}
                className={cn(
                  'transition-all',
                  unlocked
                    ? 'border-2 border-primary/50 bg-gradient-to-br from-accent/30 to-card shadow-sm'
                    : 'opacity-70'
                )}
              >
                <CardContent className="p-4 text-center space-y-1.5">
                  <div
                    className={cn(
                      'text-4xl mx-auto size-14 rounded-2xl flex items-center justify-center',
                      unlocked ? 'bg-card shadow-inner' : 'bg-muted grayscale'
                    )}
                  >
                    {unlocked ? b.emoji : <Lock className="size-5 text-muted-foreground" />}
                  </div>
                  <p className="font-extrabold text-sm">{b.title}</p>
                  <p className="text-[11px] text-muted-foreground leading-tight">{b.hint}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground font-semibold">
        You are doing amazing. Keep blooming! 🌟
      </p>

      <BalloonBreathingDialog open={balloonOpen} onOpenChange={setBalloonOpen} />
      <FeelingsCheckerDialog open={feelingsOpen} onOpenChange={setFeelingsOpen} />
    </div>
  )
}

function GameCard({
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
    <button onClick={onClick} className="text-left">
      <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-1 border-2 active:scale-95">
        <CardContent className="p-4 space-y-1.5">
          <span className="text-4xl block">{emoji}</span>
          <p className="font-extrabold">{title}</p>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </CardContent>
      </Card>
    </button>
  )
}
