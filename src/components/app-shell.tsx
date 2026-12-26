'use client'

import { useEffect, useState } from 'react'
import { useAppStore, ensureProfileId } from '@/lib/store'
import { cn } from '@/lib/utils'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import MobileNav from '@/components/mobile-nav'
import OnboardingDialog from '@/components/onboarding-dialog'
import Dashboard from '@/components/home/dashboard'
import Companion from '@/components/companion/companion'
import Techniques from '@/components/techniques/techniques'
import Podcasts from '@/components/podcasts/podcasts'
import KidsFun from '@/components/kids/kids-fun'
import FloatingAgent from '@/components/agent/floating-agent'
import PlayerBar from '@/components/podcasts/player-bar'

export default function AppShell() {
  const [mounted, setMounted] = useState(false)
  const persona = useAppStore((s) => s.persona)
  const tab = useAppStore((s) => s.tab)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration mount flag
    setMounted(true)
    const id = ensureProfileId()
    const state = useAppStore.getState()
    if (state.onboarded) {
      fetch(`/api/profile?profileId=${encodeURIComponent(id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.profile) {
            useAppStore.getState().setProfile({
              name: data.profile.name,
              persona: data.profile.persona,
              goals: data.profile.goals,
            })
          }
        })
        .catch(() => {})
    }
  }, [])

  if (!mounted) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <div className={cn('min-h-screen flex flex-col', persona === 'kid' && 'kids-mode')}>
      <SiteHeader />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-6 pb-28 md:pb-12">
        {tab === 'home' && <Dashboard />}
        {tab === 'companion' && <Companion />}
        {tab === 'techniques' && (persona === 'adult' ? <Techniques /> : <KidsFun />)}
        {tab === 'fun' && (persona === 'kid' ? <KidsFun /> : <Techniques />)}
        {tab === 'podcasts' && <Podcasts />}
      </main>
      <SiteFooter />
      <MobileNav />
      <FloatingAgent />
      <PlayerBar />
      <OnboardingDialog />
    </div>
  )
}
