import { byId, exercises, prescription as move } from './exercises.ts'
import type { AppData, Category, Cover, Interest, Profile, Workout } from './types.ts'

// Time estimates include warming up, setup between movements and a cool-down.
export const plans: Workout[] = [
  {
    id: 'full',
    name: 'Beginner Full Body',
    level: 'Beginner',
    cover: 'full',
    minutes: 20,
    description:
      'A gentle introduction to strength training. Practice smooth, balanced movement with just your bodyweight.',
    exercises: [
      move('squat', 2, 8),
      move('knee-push-up', 2, 6),
      move('glute-bridge'),
      move('bird-dog'),
      move('plank', 2, 15),
      move('child-pose', 1),
    ],
  },
  {
    id: 'upper',
    name: 'Upper Body Strength',
    level: 'Intermediate',
    cover: 'upper',
    minutes: 30,
    description:
      'Balance pushing and pulling with a dumbbell routine for your chest, back, shoulders and arms. Use weights you can control.',
    exercises: [
      move('bench-press', 3, 10, 60),
      move('row', 3, 8, 60),
      move('shoulder-press', 3, 8, 60),
      move('lateral-raise'),
      move('curl', 3),
      move('kickback', 2),
    ],
  },
  {
    id: 'lower',
    name: 'Lower Body Strength',
    level: 'Intermediate',
    cover: 'lower',
    minutes: 25,
    description:
      'Work on lower-body strength and balance with squats, hinges and single-leg movements. Start light and take extra rest when needed.',
    exercises: [
      move('goblet-squat', 3, 8, 60),
      move('hip-hinge', 3, 8, 60),
      move('split-squat', 2, 6, 60),
      move('glute-bridge', 3),
      move('calf-raise'),
    ],
  },
  {
    id: 'core',
    name: 'Core Training',
    level: 'Beginner',
    cover: 'core',
    minutes: 15,
    description:
      'Build a steady base with controlled floor exercises. Keep breathing and take a break when you need one.',
    exercises: [
      move('bird-dog', 2, 5, 30),
      move('crunch', 2, 8, 30),
      move('plank', 3, 20, 35),
      move('glute-bridge', 2, 10, 30),
      move('child-pose', 1, 30),
    ],
  },
  {
    id: 'general',
    name: 'General Fitness',
    level: 'Beginner',
    cover: 'general',
    minutes: 20,
    description:
      'Alternate easy cardio and strength at a conversational pace. Try stepping instead of jumping for a lower-impact session.',
    exercises: [
      move('jumping-jack', 2, 20),
      move('squat'),
      move('incline-push-up'),
      move('step-up'),
      move('bird-dog'),
      move('plank', 2, 15),
    ],
  },
  {
    id: 'mobility',
    name: 'Mobility & Recovery',
    level: 'Beginner',
    cover: 'mobility',
    minutes: 12,
    description:
      'Slow down with gentle mobility and light activation. Keep stretches mild, never force a position and rest as long as you like.',
    exercises: [
      move('hip-stretch', 2, 20, 20),
      move('bird-dog', 2, 4, 30),
      move('glute-bridge', 2, 8, 30),
      move('child-pose', 2, 30, 20),
    ],
  },
]

export function allWorkouts(data: AppData) {
  return [...plans, ...data.workouts]
}

export function durationMinutes(workout: Workout) {
  if (workout.minutes) return workout.minutes
  let total = 0
  for (const { exerciseId, sets, target, rest } of workout.exercises) {
    const { timed, perSide } = byId[exerciseId]
    const seconds = target * (timed ? 1 : 3) * (perSide ? 2 : 1)
    total += sets * (seconds + rest)
  }
  return Math.max(1, Math.ceil((total - (workout.exercises.at(-1)?.rest ?? 0)) / 60))
}

export function coverFor(category: Category): Cover {
  if (category === 'Legs') return 'lower'
  if (category === 'Cardio') return 'general'
  if (category === 'Core') return 'core'
  if (category === 'Mobility') return 'mobility'
  if (category === 'Full Body') return 'full'
  return 'upper'
}

const byInterest: Record<Interest, { plan: Cover; exercises: string[] }> = {
  Strength: { plan: 'upper', exercises: ['push-up', 'squat', 'bench-press', 'row', 'curl', 'goblet-squat'] },
  'General fitness': { plan: 'full', exercises: ['squat', 'incline-push-up', 'bird-dog', 'glute-bridge'] },
  'Core stability': {
    plan: 'core',
    exercises: ['plank', 'bird-dog', 'crunch', 'side-plank', 'glute-bridge'],
  },
  Cardio: {
    plan: 'general',
    exercises: ['jumping-jack', 'step-up', 'mountain-climber', 'squat', 'calf-raise'],
  },
  Mobility: { plan: 'mobility', exercises: ['hip-stretch', 'child-pose', 'bird-dog', 'glute-bridge'] },
}

export function suggestedPlan(profile: Profile) {
  if (!profile.onboarded) return 'upper'
  const interest = profile.interests[0]
  if (!interest || (interest === 'Strength' && profile.level === 'Beginner')) return 'full'
  return byInterest[interest].plan
}

export function recommended({ profile, history }: AppData) {
  if (!profile.onboarded) return exercises.slice(0, 4)
  const recent = history[0]
  const candidates = profile.interests.map((interest) => byInterest[interest].exercises)
  const order = Array.from({ length: 6 }, (_, i) => candidates.map((group) => group[i])).flat()
  const ids = new Set([...order, ...exercises.map((exercise) => exercise.id)])
  const suitable = Array.from(ids, (id) => byId[id]).filter((exercise) => {
    if (!exercise) return false
    if (profile.level === 'Beginner') return exercise.level === 'Beginner'
    return profile.level === 'Advanced' || exercise.level !== 'Advanced'
  })
  const inLastWorkout = (id: string) =>
    recent?.workout.exercises.some((item, i) => item.exerciseId === id && recent.counts[i] > 0) ?? false
  return suitable.sort((a, b) => Number(inLastWorkout(a.id)) - Number(inLastWorkout(b.id))).slice(0, 4)
}
