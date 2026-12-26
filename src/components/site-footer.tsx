'use client'

import { Sprout } from 'lucide-react'
import { useAppStore } from '@/lib/store'

export default function SiteFooter() {
  const persona = useAppStore((s) => s.persona)

  return (
    <footer className="mt-auto border-t bg-secondary/40">
      <div className="max-w-6xl mx-auto px-4 py-8 grid gap-8 md:grid-cols-3 text-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sprout className="size-4 text-primary-foreground" />
            </span>
            <span className="font-extrabold">MindBloom</span>
          </div>
          <p className="text-muted-foreground max-w-xs">
            {persona === 'kid'
              ? 'A friendly place where big feelings get smaller, one playful step at a time.'
              : 'Feel better, one small step at a time. A gentle companion for anxiety, low mood, and finding your confident voice.'}
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-bold">Need help right now?</h3>
          <p className="text-muted-foreground">
            MindBloom is a self-care companion, not a medical service. If you are in
            crisis, please contact your local emergency number or a crisis line (in the
            US: call or text <span className="font-bold text-foreground">988</span>).
            You matter.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-bold">Inside the app</h3>
          <p className="text-muted-foreground">
            Face-to-face AI companion · Calm tools · Soothing podcasts · A playful Kids
            Zone — with more ideas on the way.
          </p>
        </div>
      </div>
      <div className="border-t py-3 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} MindBloom. Be gentle with yourself. 🌱
      </div>
    </footer>
  )
}
