import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  Dumbbell,
  ListPlus,
  Pencil,
  Plus,
  ShieldCheck,
  Timer,
  Trash2,
} from 'lucide-react'
import {
  Back,
  Confirm,
  Empty,
  ExerciseArt,
  Heading,
  LevelIcon,
  NotFound,
  SectionTitle,
} from '../components/ui.tsx'
import { WorkoutHero } from '../components/WorkoutHero.tsx'
import { allWorkouts, durationMinutes, plans } from '../data/workouts.ts'
import { byId, targetLabel } from '../data/exercises.ts'
import type { Workout } from '../data/types.ts'
import { sum } from '../lib/activity.ts'
import { useToday } from '../lib/hooks.ts'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'

function PlanCard({ workout }: { workout: Workout }) {
  const count = workout.exercises.length
  return (
    <Link className="plan-card panel" to={`/workouts/${workout.id}`}>
      <img src={art.plan(workout.cover)} alt="" />
      <span className="plan-level">
        <LevelIcon level={workout.level} />
        {workout.level}
      </span>
      <span className="plan-open">
        <ArrowUpRight size={20} />
      </span>
      <div className="plan-card-text">
        <h2>{workout.name}</h2>
        <div className="workout-meta">
          <span>
            <Clock3 />
            {durationMinutes(workout)} min
          </span>
          <span>
            <Dumbbell />
            {count} {count === 1 ? 'exercise' : 'exercises'}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function Workouts() {
  const {
    data: { workouts },
  } = useApp()
  const [params, setParams] = useSearchParams()
  const mine = params.get('tab') === 'mine'
  const visible = mine ? workouts : plans
  return (
    <>
      <Heading title="Workout Plans" subtitle="Choose a guided session or build your own.">
        <Link className="btn primary" to="/workouts/new">
          <Plus size={18} />
          Create Workout
        </Link>
      </Heading>
      <div className="tabs" role="group" aria-label="Workout type">
        <button
          className={!mine ? 'selected' : ''}
          aria-pressed={!mine}
          onClick={() => setParams({}, { replace: true })}
        >
          Guided plans
        </button>
        <button
          className={mine ? 'selected' : ''}
          aria-pressed={mine}
          onClick={() => setParams({ tab: 'mine' }, { replace: true })}
        >
          My workouts ({workouts.length})
        </button>
      </div>
      <div className="plans-grid">
        {visible.map((workout) => (
          <PlanCard key={workout.id} workout={workout} />
        ))}
      </div>
      {!visible.length && (
        <Empty
          icon={ListPlus}
          title="Build your first workout"
          description="Choose your exercises, sets and rest intervals. You can also customize any guided plan to save a copy here."
        >
          <Link className="btn primary" to="/workouts/new">
            <Plus size={18} />
            Create Workout
          </Link>
        </Empty>
      )}
    </>
  )
}

export function WorkoutDetails() {
  const { workoutId } = useParams()
  const { data, update, notify } = useApp()
  const navigate = useNavigate()
  const workout = allWorkouts(data).find((plan) => plan.id === workoutId)
  const custom = data.workouts.some((plan) => plan.id === workoutId)
  const [deleting, setDeleting] = useState(false)
  const today = useToday()
  if (!workout) return <NotFound title="Workout not found" />
  const pinned = data.featured?.id === workoutId && data.featured?.day === today
  const equipment = workout.exercises.flatMap((item) => byId[item.exerciseId].equipment.split(' & '))
  const equipmentNames = [
    ...new Set(
      equipment
        .filter((label) => label !== 'Bodyweight')
        .map((label) => {
          if (label === 'Dumbbell' && equipment.includes('Dumbbells')) return 'Dumbbells'
          return label === 'bench' ? 'Bench' : label
        }),
    ),
  ]
  function toggleToday() {
    update((prev) => ({ ...prev, featured: pinned ? null : { id: workout!.id, day: today } }))
    notify(pinned ? 'Home recommendations restored' : 'Today’s workout updated on Home')
  }
  function remove() {
    update((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((plan) => plan.id !== workoutId),
      featured: pinned ? null : prev.featured,
    }))
    notify('Workout deleted')
    navigate('/workouts?tab=mine', { replace: true })
  }
  return (
    <div className="workout-details">
      <Back to={custom ? '/workouts?tab=mine' : '/workouts'} label="Back" />
      <WorkoutHero workout={workout}>
        {custom ? (
          <Link className="hero-link" to={`/workouts/${workoutId}/edit`} state={{ fromWorkout: workout.id }}>
            <Pencil size={16} /> Edit workout
          </Link>
        ) : (
          <Link className="hero-link" to={`/workouts/new?copy=${workoutId}`}>
            <Copy size={16} /> Customize
          </Link>
        )}
      </WorkoutHero>
      <div className="plan-overview">
        <section className="panel panel-pad">
          <SectionTitle title={`Exercises (${workout.exercises.length})`}>
            <span className="set-count">{sum(workout.exercises.map((item) => item.sets))} total sets</span>
          </SectionTitle>
          <div className="plan-moves">
            {workout.exercises.map((item, i) => {
              const exercise = byId[item.exerciseId]
              return (
                <Link key={item.exerciseId} className="plan-move row-link" to={`/exercises/${exercise.id}`}>
                  <span className="row-index">{String(i + 1).padStart(2, '0')}</span>
                  <ExerciseArt exercise={exercise} />
                  <div className="row-copy">
                    <h3>{exercise.name}</h3>
                    <span>
                      {item.sets} {item.sets === 1 ? 'set' : 'sets'} × {targetLabel(item)}
                      <span className="rest-inline"> · {item.rest}s rest</span>
                    </span>
                  </div>
                  <span className="rest-label">
                    <Timer size={16} />
                    {item.rest}s rest
                  </span>
                  <ChevronRight size={18} />
                </Link>
              )
            })}
          </div>
        </section>
        <aside className="plan-side">
          <div className="panel panel-pad">
            <h2>Workout overview</h2>
            {workout.description && <p>{workout.description}</p>}
            <h3>
              <Dumbbell size={18} />
              Equipment
            </h3>
            <p>{equipmentNames.length ? equipmentNames.join(' · ') : 'Bodyweight only'}</p>
            <h3>
              <ShieldCheck size={18} />
              Before you start
            </h3>
            <p>Warm up at an easy pace. Take extra rest as needed and stop if you feel pain or dizziness.</p>
            <button
              className={`btn secondary${pinned ? ' selected' : ''}`}
              onClick={toggleToday}
              aria-pressed={pinned}
            >
              {pinned ? <Check size={18} /> : <CalendarCheck size={18} />}
              {pinned ? 'Selected for today' : 'Set as today’s workout'}
            </button>
          </div>
          {custom && (
            <button className="remove-link" onClick={() => setDeleting(true)}>
              <Trash2 size={17} /> Delete workout
            </button>
          )}
        </aside>
      </div>
      {deleting && (
        <Confirm
          title="Delete workout?"
          text="This removes your custom plan. Your active session and past workouts will stay intact."
          action="Delete workout"
          onClose={() => setDeleting(false)}
          onConfirm={remove}
        />
      )}
    </div>
  )
}
