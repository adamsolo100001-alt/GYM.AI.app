import { useId } from 'react'
import { Award, Compass, Crown, Dumbbell, Flame, PersonStanding, TrendingUp, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Badge } from '../lib/activity.ts'

const symbols: Record<string, LucideIcon> = {
  first: Zap,
  weekly: Flame,
  explorer: Compass,
  five: Award,
  personal: TrendingUp,
  mobility: PersonStanding,
  sets: Dumbbell,
  champion: Crown,
}

export function BadgeMedal({ badge }: { badge: Badge }) {
  const key = useId().replaceAll(':', '')
  const Icon = symbols[badge.id]
  const { earned } = badge
  const outer =
    'M47 4Q52 1 57 4L94 25Q99 28 99 34V77Q99 83 94 86L57 108Q52 111 47 108L10 86Q5 83 5 77V34Q5 28 10 25Z'
  return (
    <svg className={`medal ${earned ? 'earned' : 'locked'}`} viewBox="0 0 104 112" aria-hidden="true">
      <defs>
        <linearGradient id={`${key}-metal`} x1="0" x2=".65" y2="1">
          <stop stopColor={earned ? '#edffd4' : '#b3c2ab'} />
          <stop offset=".32" stopColor={earned ? '#87ff12' : '#68725e'} />
          <stop offset=".54" stopColor={earned ? '#458121' : '#394234'} />
          <stop offset=".89" stopColor={earned ? '#a2ff49' : '#7f9079'} />
          <stop offset="1" stopColor={earned ? '#5f9923' : '#202a1c'} />
        </linearGradient>
        <radialGradient id={`${key}-core`} cx=".48" cy=".1" r=".83">
          <stop stopColor={earned ? '#496829' : '#2a3228'} />
          <stop offset="1" stopColor="#090d08" />
        </radialGradient>
      </defs>
      <path d={outer} fill={`url(#${key}-metal)`} />
      <path d="M52 8L94 32V79L52 104 10 79V32Z" fill="#090d08" />
      <path
        d="M52 13L90 34.5V77L52 99 14 77V34.5Z"
        fill={`url(#${key}-core)`}
        stroke={`url(#${key}-metal)`}
        strokeWidth="1.2"
      />
      <path d="M14 44V64L8 57V36ZM90 44V64L96 57V36Z" fill={`url(#${key}-metal)`} />
      <Icon
        x="31"
        y="31"
        width="42"
        height="42"
        strokeWidth={2}
        color={earned ? '#acff4b' : '#a3b29b'}
        fill={earned ? '#71ec001a' : 'none'}
      />
      <path
        d="M52 78L56 82 52 86 48 82ZM42 78L44 80 42 82 40 80ZM62 78L64 80 62 82 60 80Z"
        fill={`url(#${key}-metal)`}
      />
    </svg>
  )
}
