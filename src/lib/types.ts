export type Persona = 'adult' | 'kid'
export type Tab = 'home' | 'companion' | 'techniques' | 'podcasts' | 'fun'

export interface ProfileData {
  id: string
  name: string | null
  persona: Persona
  goals: string[]
  summary: string | null
}

export interface FactData {
  id: string
  content: string
}

export interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export interface TipData {
  id: string
  slug: string
  title: string
  category: string
  audience: string
  emoji: string
  summary: string
  steps: string[]
  minutes: number
  featured: boolean
}

export interface PodcastData {
  id: string
  slug: string
  title: string
  description: string
  category: string
  audience: string
  audioUrl: string
  coverUrl: string
  duration: number
}

export interface MoodData {
  id: string
  score: number
  note: string | null
  createdAt: string
}

export interface BadgeDef {
  id: string
  emoji: string
  title: string
  hint: string
}

export interface AgentResponse {
  reply: string
  action: string
}
