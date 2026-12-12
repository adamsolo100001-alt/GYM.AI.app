import { byId } from '../data/exercises.ts'
import { covers, interests, levels } from '../data/types.ts'
import type { AppData, LogEntry, Preferences, Profile, Session, Workout } from '../data/types.ts'
import { dateOf, dayKey } from '../lib/dates.ts'

export const storageKey = 'gym-ai:local:v1'
export const initialData: AppData = {
  profile: { name: '', level: 'Beginner', interests: [], goal: 3, avatar: 'upper', onboarded: false },
  preferences: {
    chime: false,
    reduceMotion: false,
    showName: true,
    reminders: false,
    reminderDays: [0, 2, 4],
    reminderTime: '18:00',
    badgeAlerts: true,
  },
  favorites: [],
  workouts: [],
  history: [],
  active: null,
  readNotices: [],
  featured: null,
}

function integer(n: number, min = 0, max = Number.MAX_SAFE_INTEGER) {
  return Number.isInteger(n) && n >= min && n <= max
}

function validDay(day: string) {
  return /^\d{4}-\d\d-\d\d$/.test(day) && dayKey(dateOf(day)) === day
}

function validWorkout(workout: Workout) {
  return (
    typeof workout.id === 'string' &&
    typeof workout.name === 'string' &&
    (workout.description === undefined || typeof workout.description === 'string') &&
    (workout.minutes === undefined || integer(workout.minutes, 1)) &&
    covers.includes(workout.cover) &&
    levels.includes(workout.level) &&
    Array.isArray(workout.exercises) &&
    workout.exercises.length > 0 &&
    workout.exercises.every(
      (item) =>
        Object.hasOwn(byId, item.exerciseId) &&
        integer(item.sets, 1, 10) &&
        integer(item.target, 1, 300) &&
        integer(item.rest, 0, 300),
    )
  )
}

function validSession({ workout, counts }: Session | LogEntry) {
  return (
    validWorkout(workout) &&
    Array.isArray(counts) &&
    counts.length === workout.exercises.length &&
    counts.every((n, i) => integer(n, 0, workout.exercises[i].sets))
  )
}

function validActive(active: Session) {
  return (
    validSession(active) &&
    integer(active.index, 0, active.counts.length - 1) &&
    integer(active.elapsedMs) &&
    [active.runningSince, active.restUntil, active.holdUntil].every((time) => time === null || integer(time))
  )
}

function validEntry(log: LogEntry) {
  return (
    validSession(log) &&
    log.counts.some((n) => n > 0) &&
    integer(log.seconds) &&
    integer(log.completedAt) &&
    typeof log.id === 'string' &&
    validDay(log.day)
  )
}

function validProfile(profile: Profile) {
  return (
    typeof profile.name === 'string' &&
    typeof profile.onboarded === 'boolean' &&
    covers.includes(profile.avatar) &&
    integer(profile.goal, 1, 7) &&
    levels.includes(profile.level) &&
    Array.isArray(profile.interests) &&
    profile.interests.every((interest) => interests.includes(interest))
  )
}

function validPreferences(preferences: Preferences) {
  return (
    Object.entries(initialData.preferences).every(
      ([key, value]) => typeof preferences[key as keyof Preferences] === typeof value,
    ) &&
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(preferences.reminderTime) &&
    Array.isArray(preferences.reminderDays) &&
    preferences.reminderDays.length > 0 &&
    preferences.reminderDays.every((day) => integer(day, 0, 6))
  )
}

export function parseData(raw: string): AppData {
  const data: AppData = JSON.parse(raw)
  const { profile, preferences, active, history, workouts, favorites, readNotices, featured } = data
  const valid =
    validProfile(profile) &&
    validPreferences(preferences) &&
    Array.isArray(favorites) &&
    favorites.every((id) => Object.hasOwn(byId, id)) &&
    Array.isArray(readNotices) &&
    readNotices.every((id) => typeof id === 'string') &&
    Array.isArray(workouts) &&
    workouts.every(validWorkout) &&
    Array.isArray(history) &&
    history.every(validEntry) &&
    (featured === null || (typeof featured.id === 'string' && validDay(featured.day))) &&
    (active === null || validActive(active))
  if (!valid) throw new Error('Unexpected training data')
  return data
}

export function load() {
  try {
    const saved = localStorage.getItem(storageKey)
    return { data: saved ? parseData(saved) : initialData, warning: '' }
  } catch {
    // Leave unreadable data in place until the user explicitly resets it.
    return {
      data: initialData,
      warning: 'Could not read saved data. Changes are temporary until you reset local data in Profile.',
    }
  }
}
