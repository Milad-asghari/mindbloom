'use client'

import { Sprout, Sun, Moon, Home, MessagesSquare, Wind, Podcast, Gamepad2, Baby, Leaf } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Tab } from '@/lib/types'

export const NAV_ITEMS: { id: Tab; label: string; kidLabel?: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', kidLabel: 'Home', icon: Home },
  { id: 'companion', label: 'Sage', kidLabel: 'Buddy', icon: MessagesSquare },
  { id: 'techniques', label: 'Calm Tools', icon: Wind },
  { id: 'fun', label: 'Fun Zone', kidLabel: 'Fun Zone', icon: Gamepad2 },
  { id: 'podcasts', label: 'Listen', kidLabel: 'Stories', icon: Podcast },
]

export default function SiteHeader() {
  const persona = useAppStore((s) => s.persona)
  const tab = useAppStore((s) => s.tab)
  const setTab = useAppStore((s) => s.setTab)
  const setPersona = useAppStore((s) => s.setPersona)
  const name = useAppStore((s) => s.name)
  const { theme, setTheme } = useTheme()
  const [themeMounted, setThemeMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time mount flag for theme
    setThemeMounted(true)
  }, [])

  const tabs = NAV_ITEMS.filter((t) => (persona === 'kid' ? t.kidLabel : t.id !== 'fun'))

  function switchPersona(next: 'adult' | 'kid') {
    if (next === persona) return
    setPersona(next)
    toast(
      next === 'kid'
        ? '🧸 Welcome to the Kids Zone!'
        : '🌿 Welcome back to grown-up mode',
      { description: next === 'kid' ? 'Buddy is waiting to play!' : 'Sage is here whenever you need.' }
    )
    const profileId = useAppStore.getState().profileId
    if (profileId) {
      fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, persona: next }),
      }).catch(() => {})
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
        <button
          onClick={() => setTab('home')}
          className="flex items-center gap-2 shrink-0"
          aria-label="MindBloom home"
        >
          <span className="size-9 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-sm">
            <Sprout className="size-5 text-primary-foreground" />
          </span>
          <span className="font-extrabold text-lg tracking-tight hidden sm:block">
            Mind<span className="text-primary">Bloom</span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 ml-4" aria-label="Main navigation">
          {tabs.map((t) => {
            const Icon = t.icon
            const label = persona === 'kid' ? (t.kidLabel ?? t.label) : t.label
            return (
              <Button
                key={t.id}
                variant={tab === t.id ? 'secondary' : 'ghost'}
                size="sm"
                className={cn(
                  'rounded-full font-semibold',
                  tab === t.id && 'text-primary shadow-sm'
                )}
                onClick={() => setTab(t.id)}
              >
                <Icon className="size-4 mr-1.5" />
                {label}
              </Button>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {name && (
            <span className="hidden lg:inline text-sm text-muted-foreground font-semibold mr-1">
              Hi, {name} ☀️
            </span>
          )}

          {/* Persona switch */}
          <div
            className="flex items-center rounded-full border bg-muted/60 p-1"
            role="group"
            aria-label="Switch between kids and adults mode"
          >
            <button
              onClick={() => switchPersona('adult')}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                persona === 'adult'
                  ? 'bg-primary text-primary-foreground shadow'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Leaf className="size-3.5" />
              Adults
            </button>
            <button
              onClick={() => switchPersona('kid')}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                persona === 'kid'
                  ? 'bg-primary text-primary-foreground shadow'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Baby className="size-3.5" />
              Kids
            </button>
          </div>

          {/* Theme toggle */}
          {themeMounted && (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
