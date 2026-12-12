import { localId } from './id.ts'
import { byId } from '../data/exercises.ts'
import type { LogEntry, Session, Workout } from '../data/types.ts'
import { sum } from './activity.ts'
import { dayKey } from './dates.ts'

export function createSession(workout: Workout, now: number): Session {
  return {
    workout,
    counts: workout.exercises.map(() => 0),
    index: 0,
    elapsedMs: 0,
    runningSince: now,
    restUntil: null,
    holdUntil: null,
  }
}

// Both deadlines are in *training time*, not wall-clock time. A pause freezes
// every clock at once, and a background tab needs no ticking interval to catch up.
export function elapsed(session: Session, now: number) {
  const { elapsedMs, runningSince } = session
  return elapsedMs + (runningSince === null ? 0 : Math.max(0, now - runningSince))
}

export function pause(session: Session, now: number): Session {
  return { ...session, elapsedMs: elapsed(session, now), runningSince: null }
}

export function resume(session: Session, now: number): Session {
  if (session.runningSince !== null || sessionProgress(session).complete) return session
  return { ...session, runningSince: now }
}

export function selectExercise(session: Session, index: number): Session {
  if (!session.workout.exercises[index]) return session
  return { ...session, index, restUntil: null, holdUntil: null }
}

export function startHold(session: Session, now: number): Session {
  const item = session.workout.exercises[session.index]
  const exercise = byId[item.exerciseId]
  if (!exercise.timed || session.runningSince === null || session.counts[session.index] >= item.sets)
    return session
  const seconds = item.target * (exercise.perSide ? 2 : 1)
  return { ...session, restUntil: null, holdUntil: elapsed(session, now) + seconds * 1000 }
}

export function timers(session: Session, now: number) {
  const time = elapsed(session, now)
  const remaining = (until: number | null) => Math.max(0, Math.ceil(((until ?? 0) - time) / 1000))
  const hold = remaining(session.holdUntil)
  const target = session.workout.exercises[session.index].target
  return {
    seconds: Math.floor(time / 1000),
    rest: remaining(session.restUntil),
    hold,
    side: hold > target ? 1 : 2,
    sideTime: hold > target ? hold - target : hold,
  }
}

export function sessionProgress(session: Session) {
  const total = sum(session.workout.exercises.map((item) => item.sets))
  const done = sum(session.counts)
  return { done, total, complete: total === done, percent: Math.round((done / total) * 100) }
}

export function completeSet(session: Session, now: number): Session {
  const { workout, index } = session
  const item = workout.exercises[index]
  if (session.runningSince === null || timers(session, now).rest || session.counts[index] >= item.sets)
    return session
  const counts = [...session.counts]
  counts[index]++
  const updated = { ...session, counts, restUntil: null, holdUntil: null }
  if (sessionProgress(updated).complete) return pause(updated, now)

  // Advance only when the current movement is complete. Return to skipped sets
  // rather than marking them complete when a trainee used the Next control.
  let next = index
  while (counts[next] === workout.exercises[next].sets) next = (next + 1) % counts.length
  return { ...updated, index: next, restUntil: item.rest ? elapsed(session, now) + item.rest * 1000 : null }
}

export function saveEntry(session: Session, now: number): LogEntry {
  if (!sum(session.counts)) throw new Error('Log a set before saving a workout.')
  const { workout, counts } = session
  return {
    id: localId(),
    workout,
    counts,
    completedAt: now,
    day: dayKey(new Date(now)),
    seconds: Math.floor(elapsed(session, now) / 1000),
  }
}
