import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronLeft, ChevronRight, Clock3, Dumbbell, Play } from 'lucide-react'
import type { Workout } from '../data/types.ts'
import { durationMinutes } from '../data/workouts.ts'
import { createSession, resume } from '../lib/session.ts'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'
import { Dialog, Eyebrow, LevelIcon } from './ui.tsx'

export function StartButton({ workout, label = 'Start Workout' }: { workout: Workout; label?: string }) {
  const {
    data: { active },
    update,
  } = useApp()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const same = active?.workout.id === workout.id
  function start() {
    const now = Date.now()
    const session = active && same ? resume(active, now) : createSession(workout, now)
    update((prev) => ({ ...prev, active: session }))
    navigate('/session')
  }
  return (
    <>
      <button
        className="btn primary start-button"
        aria-label={same ? 'Resume Workout' : label}
        onClick={() => (active && !same ? setConfirm(true) : start())}
      >
        <Play size={18} strokeWidth={1.5} fill="currentColor" />
        {same ? (
          <span>
            Resume<span className="resume-suffix"> Workout</span>
          </span>
        ) : (
          label
        )}
      </button>
      {active && confirm && (
        <Dialog title="Workout in progress" onClose={() => setConfirm(false)}>
          <p>
            Return to {active.workout.name} to save your sets. Starting a new workout will discard that
            session.
          </p>
          <div className="dialog-actions">
            <Link to="/session" className="btn primary">
              Return to session
            </Link>
            <button className="btn danger" onClick={start}>
              Discard & start new
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}

export function WorkoutMeta({ workout }: { workout: Workout }) {
  return (
    <div className="workout-meta">
      <span>
        <Clock3 />
        {durationMinutes(workout)} min
      </span>
      <span>
        <Dumbbell />
        {workout.exercises.length} {workout.exercises.length === 1 ? 'exercise' : 'exercises'}
      </span>
      <span>
        <LevelIcon level={workout.level} />
        {workout.level}
      </span>
    </div>
  )
}

const titles: Record<string, [string, string]> = {
  upper: ['Upper Body', 'Strength'],
  full: ['Beginner', 'Full Body'],
  lower: ['Lower Body', 'Strength'],
  general: ['General', 'Fitness'],
  core: ['Core', 'Training'],
  mobility: ['Mobility &', 'Recovery'],
}

export function WorkoutHero({
  workout,
  cycle,
  children,
}: {
  workout: Workout
  cycle?: (offset: number) => void
  children?: ReactNode
}) {
  const title = Object.hasOwn(titles, workout.id) ? titles[workout.id] : null
  const Title = cycle ? 'h2' : 'h1'
  return (
    <section
      className={`workout-hero panel${cycle ? ' featured' : ''}`}
      aria-label={cycle ? 'Today’s workout' : 'Workout overview'}
    >
      <img
        className="hero-photo"
        src={art.plan(workout.cover)}
        fetchPriority="high"
        alt=""
        key={workout.cover}
      />
      <div className="hero-shade" />
      <div className="hero-content">
        <Eyebrow>{cycle ? 'Today’s workout' : title ? 'Workout plan' : 'My workout'}</Eyebrow>
        <Title className={`hero-title${!title ? ' custom-title' : ''}`} aria-live="polite">
          {title ? (
            <>
              {title[0]} <br />
              {title[1]}
            </>
          ) : (
            workout.name
          )}
        </Title>
        <WorkoutMeta workout={workout} />
        <div className="hero-actions">
          <StartButton workout={workout} />
          {cycle && (
            <Link to={`/workouts/${workout.id}`} className="hero-link">
              View plan
              <ChevronRight size={17} />
            </Link>
          )}
          {children}
        </div>
      </div>
      {cycle && (
        <div className="cycle-controls">
          <button aria-label="Previous workout plan" onClick={() => cycle(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Next workout plan" onClick={() => cycle(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}
