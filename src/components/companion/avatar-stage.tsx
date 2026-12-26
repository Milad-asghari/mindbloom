'use client'

import { Sprout } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AvatarState = 'idle' | 'thinking' | 'speaking' | 'listening'

export default function AvatarStage({
  variant,
  state,
}: {
  variant: 'sage' | 'buddy'
  state: AvatarState
}) {
  const isBuddy = variant === 'buddy'
  const faceGradient = isBuddy
    ? 'bg-gradient-to-br from-[#f5b95e] to-[#f8ddab]'
    : 'bg-gradient-to-br from-[#5ea39b] to-[#a5d8cc]'

  return (
    <div className="relative flex flex-col items-center">
      {/* soft background blobs */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center overflow-visible">
        <div
          className={cn(
            'absolute size-40 rounded-full blur-3xl opacity-40 animate-drift',
            isBuddy ? 'bg-amber-300' : 'bg-teal-300'
          )}
        />
        <div
          className={cn(
            'absolute size-28 rounded-full blur-3xl opacity-30 animate-drift-slow -translate-x-16 translate-y-10',
            isBuddy ? 'bg-rose-300' : 'bg-emerald-300'
          )}
        />
      </div>

      <div className="relative size-44 md:size-56">
        {/* listening ring */}
        {state === 'listening' && (
          <div className="absolute -inset-3 rounded-full border-4 border-primary/40 avatar-listening" />
        )}
        {state === 'speaking' && (
          <div className="absolute -inset-3 rounded-full border-2 border-primary/30 animate-pulse" />
        )}

        {/* face */}
        <div
          className={cn(
            'absolute inset-0 rounded-full shadow-xl overflow-visible animate-float-slow',
            faceGradient,
            isBuddy && 'border-4 border-[#eec27f]'
          )}
        >
          {/* Buddy ears */}
          {isBuddy && (
            <>
              <div className="absolute -top-3 -left-2 size-14 rounded-full bg-[#f5b95e] border-4 border-[#eec27f]">
                <div className="absolute inset-3 rounded-full bg-[#f0a3a0]/70" />
              </div>
              <div className="absolute -top-3 -right-2 size-14 rounded-full bg-[#f5b95e] border-4 border-[#eec27f]">
                <div className="absolute inset-3 rounded-full bg-[#f0a3a0]/70" />
              </div>
            </>
          )}
          {/* Sage sprout */}
          {!isBuddy && (
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 size-10 rounded-full bg-card shadow border flex items-center justify-center">
              <Sprout className="size-5 text-primary" />
            </div>
          )}

          {/* eyes */}
          <div className="absolute inset-x-0 top-[40%] flex justify-center gap-8 md:gap-10">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="avatar-eye relative size-5 md:size-6 rounded-full bg-white shadow-inner flex items-center justify-center"
              >
                <div
                  className={cn(
                    'size-2.5 md:size-3 rounded-full bg-[#33313b] transition-transform duration-300',
                    state === 'thinking' && '-translate-y-1 -translate-x-0.5'
                  )}
                />
              </div>
            ))}
          </div>

          {/* cheeks */}
          <div className="absolute inset-x-0 top-[56%] flex justify-center gap-11 md:gap-14">
            <div className="size-3.5 md:size-4 rounded-full bg-rose-300/60" />
            <div className="size-3.5 md:size-4 rounded-full bg-rose-300/60" />
          </div>

          {/* mouth */}
          <div className="absolute inset-x-0 top-[64%] flex justify-center">
            {state === 'speaking' ? (
              <div className="avatar-mouth-talking w-8 md:w-9 h-5 md:h-6 rounded-[45%] bg-[#4a3b36]/90" />
            ) : state === 'thinking' ? (
              <div className="w-5 h-1.5 rounded-full bg-[#4a3b36]/80" />
            ) : (
              <div className="w-9 md:w-11 h-3.5 md:h-4 rounded-b-full bg-[#4a3b36]/85" />
            )}
          </div>
        </div>
      </div>

      {/* thinking dots */}
      <div className="h-6 mt-2 flex items-center gap-1.5" aria-hidden>
        {state === 'thinking' &&
          [0, 1, 2].map((i) => (
            <span key={i} className="typing-dot size-2 rounded-full bg-primary/70" />
          ))}
      </div>
    </div>
  )
}
