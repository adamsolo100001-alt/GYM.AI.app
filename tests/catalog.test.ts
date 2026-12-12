import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { byId, exercises, prescription, targetLabel } from '../src/data/exercises.ts'
import { categories, covers } from '../src/data/types.ts'
import { durationMinutes, plans, recommended, suggestedPlan } from '../src/data/workouts.ts'
import { findExercises } from '../src/lib/library.ts'
import { initialData, parseData } from '../src/state/storage.ts'

function webp(file: string) {
  const buffer = readFileSync(`public/images/${file}.webp`)
  assert.equal(buffer.toString('ascii', 8, 12), 'WEBP', file)
}

test('each exercise has its own art, instructions, cues and valid category', () => {
  assert.equal(new Set(exercises.map((e) => e.id)).size, exercises.length)
  assert.deepEqual(new Set(exercises.map((e) => e.category)), new Set(categories))
  for (const exercise of exercises) {
    webp(`exercises/${exercise.id}`)
    assert.ok(exercise.steps.length >= 3 && exercise.mistakes.length > 0 && exercise.easier)
    assert.ok(exercise.muscles.length > 0 && exercise.target > 0 && exercise.equipment)
    if (exercise.alternativeId) assert.ok(byId[exercise.alternativeId])
    assert.equal(prescription(exercise.id).target, exercise.target)
  }
  for (const id of covers) {
    webp(`plans/${id}`)
    webp(`avatars/${id}`)
  }
})

test('guided workouts only use library exercises and round-trip through storage', () => {
  assert.equal(plans.length, 6)
  for (const plan of plans) {
    const ids = plan.exercises.map((item) => item.exerciseId)
    assert.equal(new Set(ids).size, ids.length)
    assert.equal(durationMinutes(plan), plan.minutes)
    if (plan.level === 'Beginner') assert.ok(ids.every((id) => byId[id].level === 'Beginner'))
    for (const move of plan.exercises) assert.match(targetLabel(move), /reps|sec/)
  }
  const data = { ...initialData, workouts: plans }
  assert.deepEqual(parseData(JSON.stringify(data)), data)
  assert.throws(() => parseData('bad json'))
  assert.throws(() => parseData(JSON.stringify({ ...data, favorites: ['not-an-exercise'] })))
  assert.throws(() => parseData(JSON.stringify({ ...data, workouts: [{ ...plans[0], exercises: [] }] })))
})

test('search tolerates punctuation, matches equipment and muscles, combines with filters and sorts', () => {
  assert.equal(findExercises('Push up', '')[0].id, 'push-up')
  assert.ok(
    findExercises('Glutes', 'Legs').every((e) => e.muscles.includes('Glutes') && e.category === 'Legs'),
  )
  assert.deepEqual(
    findExercises('dumbbell', 'Arms', 'Beginner').map((e) => e.id),
    ['curl'],
  )
  assert.deepEqual(findExercises('', '', '', '', '', []), [])
  assert.deepEqual(
    findExercises('', '', '', '', 'Name A–Z', ['plank', 'curl', 'push-up']).map((e) => e.id),
    ['curl', 'plank', 'push-up'],
  )
  assert.equal(findExercises('', '', '', 'Bodyweight', 'Difficulty')[0].level, 'Beginner')
  assert.equal(findExercises('', '', '', '', 'Name Z–A')[0].id, 'wall-sit')
})

test('preferences drive recommendations without fake history', () => {
  const profile = { ...initialData.profile, onboarded: true, interests: ['Mobility' as const] }
  assert.equal(suggestedPlan(profile), 'mobility')
  const result = recommended({ ...initialData, profile })
  assert.equal(result[0].category, 'Mobility')
  assert.ok(result.every((item) => item.level === 'Beginner'))
  assert.equal(suggestedPlan({ ...profile, interests: ['Strength'] }), 'full')
  assert.equal(suggestedPlan({ ...profile, level: 'Intermediate', interests: ['Strength'] }), 'upper')
  assert.equal(initialData.history.length, 0)
})
