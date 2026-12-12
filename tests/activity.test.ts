import { test } from 'node:test'
import assert from 'node:assert/strict'
import { weekOf, addDays, dayKey } from '../src/lib/dates.ts'
import {
  badges,
  exerciseHistory,
  totalSeconds,
  totalSets,
  trainingStreak,
  weeklyStats,
} from '../src/lib/activity.ts'
import { initialData } from '../src/state/storage.ts'
import { plans } from '../src/data/workouts.ts'
import { prescription } from '../src/data/exercises.ts'

function log(day: string, sets = 1, exercise = 'squat') {
  return {
    id: day,
    day,
    counts: [sets],
    completedAt: 0,
    seconds: 90,
    workout: { ...plans[0], exercises: [prescription(exercise, 3)] },
  }
}

test('local calendar weeks cross year and leap-day boundaries', () => {
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 59)), '2026-12-31')
  assert.equal(addDays('2024-02-28', 1), '2024-02-29')
  assert.equal(weekOf('2027-01-01')[0], '2026-12-28')
  assert.equal(weekOf('2027-01-03')[6], '2027-01-03')
})

test('activity separates workouts from training days and does not count missed days', () => {
  const history = [log('2026-02-04'), log('2026-02-04'), log('2026-02-03'), log('2026-02-01')]
  const stats = weeklyStats({ ...initialData, history }, '2026-02-05')
  assert.equal(stats.count, 3)
  assert.equal(stats.byDay[2].length, 2)
  assert.equal(stats.percent, 100)
  assert.equal(stats.seconds, 270)
  assert.equal(trainingStreak(history, '2026-02-04'), 2)
  assert.equal(trainingStreak(history, '2026-02-05'), 2)
  assert.equal(trainingStreak(history, '2026-02-06'), 0)
  assert.ok(!badges(history).find((item) => item.id === 'weekly')!.earned)
})

test('milestones derive only from logged sets, across different days and movements', () => {
  assert.equal(badges([]).filter((item) => item.earned).length, 0)
  const history = [
    log('2026-02-05', 3),
    log('2026-02-04', 1),
    log('2026-02-03', 2, 'hip-stretch'),
    log('2026-02-03', 1, 'curl'),
    log('2026-02-02', 1, 'row'),
    log('2026-02-02', 1, 'child-pose'),
  ]
  const earned = badges(history)
    .filter((item) => item.earned)
    .map((item) => item.id)
  assert.deepEqual(earned, ['first', 'weekly', 'explorer', 'five', 'personal', 'mobility'])
  assert.equal(totalSets(history), 9)
  assert.equal(totalSeconds(history), 540)
  const records = exerciseHistory(history)
  assert.equal(records.length, 5)
  assert.equal(records[0].sessions.length, 2)
  assert.equal(records[1].sessions[0].amount, 80) // 2 sets × 20s per side
})
