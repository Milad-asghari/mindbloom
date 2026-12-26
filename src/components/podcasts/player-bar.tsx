'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { Pause, Play, RotateCcw, RotateCw, Volume2, X } from 'lucide-react'
import { usePlayerStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

function fmt(t: number) {
  if (!Number.isFinite(t)) return '0:00'
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function PlayerBar() {
  const current = usePlayerStore((s) => s.current)
  const playing = usePlayerStore((s) => s.playing)
  const time = usePlayerStore((s) => s.time)
  const duration = usePlayerStore((s) => s.duration)
  const volume = usePlayerStore((s) => s.volume)
  const setPlaying = usePlayerStore((s) => s.setPlaying)
  const setTime = usePlayerStore((s) => s.setTime)
  const setDuration = usePlayerStore((s) => s.setDuration)
  const setVolume = usePlayerStore((s) => s.setVolume)
  const toggle = usePlayerStore((s) => s.toggle)
  const stop = usePlayerStore((s) => s.stop)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const currentUrl = current?.audioUrl ?? null

  /* Create audio element per episode */
  useEffect(() => {
    if (!currentUrl) return
    const a = audioRef.current ?? new Audio()
    if (audioRef.current !== a) audioRef.current = a
    const full = new URL(currentUrl, window.location.href).href
    if (a.src !== full) {
      a.src = currentUrl
      a.currentTime = 0
      setTime(0)
    }
    const onTime = () => setTime(a.currentTime)
    const onMeta = () => {
      if (Number.isFinite(a.duration) && a.duration > 0) setDuration(a.duration)
    }
    const onEnd = () => setPlaying(false)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('durationchange', onMeta)
    a.addEventListener('ended', onEnd)
    return () => {
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('durationchange', onMeta)
      a.removeEventListener('ended', onEnd)
    }
  }, [currentUrl, setTime, setDuration, setPlaying])

  /* Play / pause */
  useEffect(() => {
    const a = audioRef.current
    if (!a || !currentUrl) return
    if (playing) {
      a.play().catch(() => setPlaying(false))
    } else {
      a.pause()
    }
  }, [playing, currentUrl, setPlaying])

  /* Volume */
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  if (!current) return null

  function seek(seconds: number) {
    const a = audioRef.current
    if (a) {
      a.currentTime = seconds
      setTime(seconds)
    }
  }

  function skip(delta: number) {
    const a = audioRef.current
    if (a) seek(Math.min(Math.max(0, a.currentTime + delta), duration || a.duration || 0))
  }

  return (
    <div
      className={cn(
        'fixed inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90 shadow-lg',
        'bottom-[57px] md:bottom-0'
      )}
      role="region"
      aria-label="Podcast player"
    >
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <div className="relative size-11 rounded-xl overflow-hidden shrink-0">
          <Image src={current.coverUrl} alt="" fill sizes="44px" className="object-cover" />
        </div>
        <div className="min-w-0 w-28 sm:w-44">
          <p className="text-sm font-extrabold truncate">{current.title}</p>
          <p className="text-[11px] text-muted-foreground">{fmt(time)} / {fmt(duration)}</p>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-full size-9" onClick={() => skip(-10)} aria-label="Back 10 seconds">
            <RotateCcw className="size-4" />
          </Button>
          <Button
            size="icon"
            className="rounded-full size-10"
            onClick={toggle}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="size-4.5" /> : <Play className="size-4.5" />}
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full size-9" onClick={() => skip(10)} aria-label="Forward 10 seconds">
            <RotateCw className="size-4" />
          </Button>
        </div>

        <div className="hidden sm:flex items-center gap-2 flex-1">
          <Slider
            value={[Math.min(time, duration || 1)]}
            max={duration || current.duration || 1}
            step={1}
            onValueChange={(v) => seek(v[0])}
            aria-label="Seek"
          />
        </div>

        <div className="hidden md:flex items-center gap-2 w-28">
          <Volume2 className="size-4 text-muted-foreground shrink-0" />
          <Slider
            value={[volume * 100]}
            max={100}
            step={1}
            onValueChange={(v) => setVolume(v[0] / 100)}
            aria-label="Volume"
          />
        </div>

        <Button variant="ghost" size="icon" className="rounded-full size-9 shrink-0" onClick={stop} aria-label="Close player">
          <X className="size-4" />
        </Button>
      </div>
    </div>
  )
}
