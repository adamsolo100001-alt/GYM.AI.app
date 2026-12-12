export const categories = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Full Body',
  'Cardio',
  'Mobility',
] as const
export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export const interests = ['Strength', 'General fitness', 'Core stability', 'Cardio', 'Mobility'] as const
export const covers = ['upper', 'full', 'lower', 'core', 'general', 'mobility'] as const
export type Category = (typeof categories)[number]
export type Level = (typeof levels)[number]
export type Interest = (typeof interests)[number]
export type Cover = (typeof covers)[number]

export interface Exercise {
  id: string
  name: string
  category: Category
  muscles: string[]
  equipment: string
  level: Level
  target: number
  timed?: boolean
  perSide?: boolean
  steps: string[]
  mistakes: string[]
  easier: string
  alternativeId?: string
}

export interface Prescription {
  exerciseId: string
  sets: number
  target: number // seconds for timed exercises; repetitions otherwise
  rest: number // seconds
}

export interface Workout {
  id: string
  name: string
  level: Level
  cover: Cover
  exercises: Prescription[]
  description?: string
  minutes?: number
}

export interface Profile {
  name: string
  level: Level
  interests: Interest[]
  goal: number
  avatar: Cover
  onboarded: boolean
}

export interface Preferences {
  chime: boolean
  reduceMotion: boolean
  showName: boolean
  reminders: boolean
  reminderDays: number[] // Monday = 0
  reminderTime: string
  badgeAlerts: boolean
}

// Snapshot a workout in each session. Renaming, editing or deleting the source
// plan must not change a running workout or any previous training records.
export interface Session {
  workout: Workout
  counts: number[]
  index: number
  runningSince: number | null
  elapsedMs: number
  restUntil: number | null
  holdUntil: number | null
}

export interface LogEntry {
  id: string
  workout: Workout
  counts: number[]
  seconds: number
  completedAt: number
  day: string // local calendar day at completion, retained across timezone changes
}

export interface AppData {
  profile: Profile
  preferences: Preferences
  favorites: string[]
  workouts: Workout[]
  history: LogEntry[]
  active: Session | null
  featured: { id: string; day: string } | null
  readNotices: string[]
}
