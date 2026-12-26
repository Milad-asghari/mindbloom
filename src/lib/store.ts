import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toast } from 'sonner'
import { BADGES } from '@/lib/content'
import type { Persona, PodcastData, Tab } from '@/lib/types'

/* ---------------- App state (persisted) ---------------- */

interface AppState {
  profileId: string
  name: string | null
  persona: Persona
  goals: string[]
  onboarded: boolean
  tab: Tab
  completedTips: string[]
  badges: Record<string, boolean>
  pendingExercise: 'breathing' | 'grounding' | null

  setProfile: (p: {
    profileId?: string
    name?: string | null
    persona?: Persona
    goals?: string[]
    onboarded?: boolean
  }) => void
  setTab: (tab: Tab) => void
  setPersona: (persona: Persona) => void
  setPendingExercise: (ex: 'breathing' | 'grounding' | null) => void
  markTipDone: (slug: string) => void
  earnBadge: (id: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profileId: '',
      name: null,
      persona: 'adult',
      goals: [],
      onboarded: false,
      tab: 'home',
      completedTips: [],
      badges: {},
      pendingExercise: null,

      setProfile: (p) =>
        set((s) => ({
          profileId: p.profileId ?? s.profileId,
          name: p.name !== undefined ? p.name : s.name,
          persona: p.persona ?? s.persona,
          goals: p.goals ?? s.goals,
          onboarded: p.onboarded ?? s.onboarded,
        })),

      setTab: (tab) => set({ tab }),

      setPersona: (persona) => {
        const { tab } = get()
        // Fix invalid tab for the new persona
        let nextTab: Tab = tab
        if (persona === 'kid' && tab === 'techniques') nextTab = 'fun'
        if (persona === 'adult' && tab === 'fun') nextTab = 'techniques'
        set({ persona, tab: nextTab })
      },

      setPendingExercise: (ex) => set({ pendingExercise: ex }),

      markTipDone: (slug) =>
        set((s) =>
          s.completedTips.includes(slug)
            ? s
            : { completedTips: [...s.completedTips, slug] }
        ),

      earnBadge: (id) => {
        const { badges } = get()
        if (badges[id]) return
        const def = BADGES.find((b) => b.id === id)
        set({ badges: { ...badges, [id]: true } })
        if (def) {
          toast(`${def.emoji} Badge earned: ${def.title}!`, {
            description: def.hint,
          })
        }
      },
    }),
    {
      name: 'mindbloom-app',
      partialize: (s) => ({
        profileId: s.profileId,
        name: s.name,
        persona: s.persona,
        goals: s.goals,
        onboarded: s.onboarded,
        tab: s.tab,
        completedTips: s.completedTips,
        badges: s.badges,
      }),
    }
  )
)

/** Ensure a profile id exists (client-side, generates a UUID on first use). */
export function ensureProfileId(): string {
  const state = useAppStore.getState()
  if (state.profileId) return state.profileId
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `p-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  state.setProfile({ profileId: id })
  return id
}

/* ---------------- Audio player state (not persisted) ---------------- */

interface PlayerState {
  current: PodcastData | null
  playing: boolean
  time: number
  duration: number
  volume: number
  load: (p: PodcastData) => void
  setPlaying: (v: boolean) => void
  toggle: () => void
  setTime: (t: number) => void
  setDuration: (d: number) => void
  setVolume: (v: number) => void
  stop: () => void
}

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  current: null,
  playing: false,
  time: 0,
  duration: 0,
  volume: 0.9,
  load: (p) => {
    const same = get().current?.id === p.id
    if (same) {
      set({ playing: !get().playing })
    } else {
      set({ current: p, playing: true, time: 0, duration: p.duration })
    }
  },
  setPlaying: (v) => set({ playing: v }),
  toggle: () => set((s) => ({ playing: s.current ? !s.playing : false })),
  setTime: (t) => set({ time: t }),
  setDuration: (d) => set({ duration: d }),
  setVolume: (v) => set({ volume: v }),
  stop: () => set({ current: null, playing: false, time: 0, duration: 0 }),
}))
