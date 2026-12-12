import type { AppData, LogEntry } from '../data/types.ts'
import { byId } from '../data/exercises.ts'
import { addDays, dayKey, weekOf } from './dates.ts'

export const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)
export const totalSeconds = (logs: LogEntry[]) => sum(logs.map((log) => log.seconds))
export const totalSets = (logs: LogEntry[]) => sum(logs.map((log) => sum(log.counts)))

export function trainingStreak(history: LogEntry[], today = dayKey()) {
  const trained = new Set(history.map((log) => log.day))
  let cursor = trained.has(today) ? today : addDays(today, -1)
  let days = 0
  while (trained.has(cursor)) {
    days++
    cursor = addDays(cursor, -1)
  }
  return days
}

export function weeklyStats({ history, profile }: AppData, day: string) {
  const days = weekOf(day)
  const logs = history.filter((log) => days.includes(log.day))
  const count = logs.length
  const byDay = days.map((date) => logs.filter((log) => log.day === date))
  return {
    days,
    logs,
    byDay,
    count,
    percent: Math.min(100, Math.round((count / profile.goal) * 100)),
    seconds: totalSeconds(logs),
  }
}

export interface ExerciseRecord {
  id: string
  sessions: { log: LogEntry; sets: number; amount: number }[]
}

export function exerciseHistory(history: LogEntry[]): ExerciseRecord[] {
  const records = new Map<string, ExerciseRecord>()
  for (const log of history) {
    log.workout.exercises.forEach(({ exerciseId, target }, i) => {
      const sets = log.counts[i]
      if (!sets) return
      const record = records.get(exerciseId) ?? { id: exerciseId, sessions: [] }
      record.sessions.push({ log, sets, amount: sets * target * (byId[exerciseId].perSide ? 2 : 1) })
      records.set(exerciseId, record)
    })
  }
  return Array.from(records.values())
}

export function badges(history: LogEntry[]) {
  const movements = exerciseHistory(history)
  const weekly = new Map<string, Set<string>>()
  let bestWeek = 0
  for (const { day } of history) {
    const start = weekOf(day)[0]
    const days = weekly.get(start) ?? new Set()
    days.add(day)
    weekly.set(start, days)
    bestWeek = Math.max(bestWeek, days.size)
  }
  const improved = movements.some((record) =>
    record.sessions.some((current, index, sessions) => current.sets > sessions[index + 1]?.sets),
  )
  const mobility = movements.filter((record) => byId[record.id].category === 'Mobility').length
  return [
    {
      id: 'first',
      name: 'First Workout',
      text: 'Finish your first workout.',
      progress: history.length,
      target: 1,
    },
    {
      id: 'weekly',
      name: 'Weekly Consistency',
      text: 'Train on three different days in one Monday–Sunday week.',
      progress: bestWeek,
      target: 3,
    },
    {
      id: 'explorer',
      name: 'Exercise Explorer',
      text: 'Log sets of five different exercises.',
      progress: movements.length,
      target: 5,
    },
    { id: 'five', name: 'High Five', text: 'Complete five workouts.', progress: history.length, target: 5 },
    {
      id: 'personal',
      name: 'Personal Progress',
      text: 'Complete more sets of a move than in its previous session.',
      progress: Number(improved),
      target: 1,
    },
    {
      id: 'mobility',
      name: 'Move Freely',
      text: 'Try two different mobility exercises.',
      progress: mobility,
      target: 2,
    },
    {
      id: 'sets',
      name: 'Strength Builder',
      text: 'Log 50 sets across your workouts.',
      progress: totalSets(history),
      target: 50,
    },
    {
      id: 'champion',
      name: 'Training Champion',
      text: 'Reach the 25-workout milestone.',
      progress: history.length,
      target: 25,
    },
  ].map((badge) => ({
    ...badge,
    progress: Math.min(badge.progress, badge.target),
    earned: badge.progress >= badge.target,
  }))
}
export type Badge = ReturnType<typeof badges>[number]
