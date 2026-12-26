'use client'

import { NAV_ITEMS } from '@/components/site-header'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export default function MobileNav() {
  const persona = useAppStore((s) => s.persona)
  const tab = useAppStore((s) => s.tab)
  const setTab = useAppStore((s) => s.setTab)

  const tabs = NAV_ITEMS.filter((t) => (persona === 'kid' ? t.kidLabel : t.id !== 'fun'))

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((t) => {
          const Icon = t.icon
          const label = persona === 'kid' ? (t.kidLabel ?? t.label) : t.label
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[56px] transition-colors',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="size-5" />
              <span className="text-[11px] font-bold">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
