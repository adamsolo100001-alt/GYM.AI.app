import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prescription } from '../src/data/exercises.ts'
import { plans } from '../src/data/workouts.ts'
import { clock, duration } from '../src/lib/dates.ts'
import {
  completeSet,
  createSession,
  elapsed,
  pause,
  resume,
  saveEntry,
  selectExercise,
  sessionProgress,
  startHold,
  timers,
} from '../src/lib/session.ts'
import { initialData, parseData } from '../src/state/storage.ts'

const start = new Date(2026, 1, 1, 12).getTime()
const workout = {
  ...plans[0],
  exercises: [prescription('squat', 2, 10, 60), prescription('plank', 1, 20, 15)],
}

test('pausing freezes elapsed and rest time; reload and background intervals do not drift', () => {
  const session = createSession(workout, start)
  const rest = completeSet(session, start + 40000)
  assert.equal(timers(rest, start + 41550).rest, 59)
  assert.equal(completeSet(rest, start + 42000), rest)
  const frozen = pause(rest, start + 50000)
  const persisted = parseData(JSON.stringify({ ...initialData, active: frozen })).active!
  assert.equal(elapsed(persisted, start + 120000), 50000)
  assert.equal(timers(persisted, start + 120000).rest, 50)
  assert.equal(completeSet(persisted, start + 120000), persisted)
  const running = resume(persisted, start + 120000)
  assert.equal(resume(running, start + 125000), running)
  assert.equal(timers(running, start + 170000).rest, 0)
  assert.equal(timers(running, start + 170000).seconds, 100)
  assert.equal(completeSet(running, start + 170000).index, 1)
  assert.equal(clock(3723), '01:02:03')
  assert.equal(duration(9000), '2h 30m')
})

test('timed holds switch sides but never auto-log training', () => {
  const item = prescription('side-plank', 1, 15, 0)
  const session = startHold(createSession({ ...workout, exercises: [item] }, start), start)
  const first = timers(session, start + 10000)
  assert.deepEqual([first.side, first.sideTime], [1, 5])
  const frozen = pause(session, start + 15000)
  assert.equal(timers(frozen, start + 22000).hold, 15)
  const restarted = resume(frozen, start + 25000)
  const second = timers(restarted, start + 30000)
  assert.deepEqual([second.side, second.sideTime], [2, 10])
  assert.equal(timers(restarted, start + 41000).hold, 0)
  assert.throws(() => saveEntry(restarted, start + 41000))
})

test('previous and next do not count sets; completing the last move returns to skipped work', () => {
  const session = createSession(workout, start)
  assert.equal(selectExercise(session, -1), session)
  const skipped = selectExercise(session, 1)
  assert.equal(sessionProgress(skipped).done, 0)
  const logged = completeSet(skipped, start + 20000)
  assert.equal(logged.index, 0)
  assert.deepEqual(logged.counts, [0, 1])
  const partial = saveEntry(logged, start + 22000)
  assert.equal(partial.seconds, 22)
  assert.deepEqual(partial.counts, [0, 1])
  const second = completeSet(logged, start + 45000)
  const done = completeSet(second, start + 106000)
  assert.deepEqual(sessionProgress(done), { done: 3, total: 3, complete: true, percent: 100 })
  assert.equal(done.runningSince, null)
  assert.equal(done.restUntil, null)
  assert.deepEqual(completeSet(done, start + 200000), done)
  assert.equal(saveEntry(done, start + 200000).seconds, 106)
})
