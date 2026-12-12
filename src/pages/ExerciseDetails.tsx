import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Check, ChevronRight, Dumbbell, Plus, Target } from 'lucide-react'
import { FavoriteButton } from '../components/ExerciseCard.tsx'
import { Technique } from '../components/Technique.tsx'
import { StartButton } from '../components/WorkoutHero.tsx'
import { Back, Dialog, ExerciseArt, Eyebrow, LevelIcon, NotFound } from '../components/ui.tsx'
import { byId, prescription, targetLabel } from '../data/exercises.ts'
import type { Exercise, Workout } from '../data/types.ts'
import { coverFor } from '../data/workouts.ts'
import { useApp } from '../state/AppState.tsx'

function AddToWorkout({ exercise, close }: { exercise: Exercise; close: () => void }) {
  const {
    data: { workouts },
    update,
    notify,
  } = useApp()
  const navigate = useNavigate()
  const item = prescription(exercise.id)
  function add(workout: Workout) {
    if (!workout.exercises.some((move) => move.exerciseId === exercise.id)) {
      update((prev) => ({
        ...prev,
        workouts: prev.workouts.map((plan) =>
          plan.id === workout.id ? { ...plan, exercises: [...plan.exercises, item] } : plan,
        ),
      }))
      notify(`Added ${exercise.name} to ${workout.name}`)
    }
    navigate(`/workouts/${workout.id}`)
  }
  return (
    <Dialog title="Add to Workout" onClose={close}>
      <div className="move-summary row-link">
        <ExerciseArt exercise={exercise} />
        <div className="row-copy">
          <h3>{exercise.name}</h3>
          <span>
            {item.sets} sets × {targetLabel(item)} · {item.rest}s rest
          </span>
        </div>
      </div>
      <p>
        {workouts.length
          ? 'Choose a workout to add this exercise. You can edit your sets and rest afterward.'
          : 'Create a workout starting with this exercise. You can add more movements and set your own pace.'}
      </p>
      <div className="add-workouts">
        {workouts.map((workout) => {
          const exists = workout.exercises.some((move) => move.exerciseId === exercise.id)
          return (
            <button key={workout.id} className="row-link" onClick={() => add(workout)}>
              <div className="row-copy">
                <h3>{workout.name}</h3>
                <span>
                  {exists ? 'Already added · View workout' : `${workout.exercises.length} exercises`}
                </span>
              </div>
              {exists ? <Check size={18} /> : <Plus size={18} />}
            </button>
          )
        })}
      </div>
      <Link className="btn primary" to={`/workouts/new?exercise=${exercise.id}`}>
        <Plus size={19} /> Create Workout
      </Link>
    </Dialog>
  )
}

export function ExerciseDetails() {
  const { exerciseId = '' } = useParams()
  const exercise = byId[exerciseId]
  const [adding, setAdding] = useState(false)
  if (!Object.hasOwn(byId, exerciseId)) return <NotFound title="Exercise not found" />
  const single: Workout = {
    id: `single-${exercise.id}`,
    name: exercise.name,
    exercises: [prescription(exercise.id)],
    cover: coverFor(exercise.category),
    level: exercise.level,
  }
  return (
    <>
      <Back to="/exercises" label="Back" />
      <div className="exercise-details">
        <section>
          <div className="exercise-overview panel">
            <div className="detail-title">
              <Eyebrow>{exercise.category}</Eyebrow>
              <h1>{exercise.name}</h1>
              <FavoriteButton exercise={exercise} />
            </div>
            <ExerciseArt exercise={exercise} priority />
            <dl className="exercise-info">
              <div>
                <dt>
                  <Target size={17} /> Target muscles
                </dt>
                <dd>{exercise.muscles.join(', ')}</dd>
              </div>
              <div>
                <dt>
                  <Dumbbell size={17} /> Equipment
                </dt>
                <dd>{exercise.equipment}</dd>
              </div>
              <div>
                <dt>
                  <LevelIcon level={exercise.level} /> Difficulty
                </dt>
                <dd>{exercise.level}</dd>
              </div>
            </dl>
          </div>
          <div className="exercise-actions">
            <button className="btn primary" onClick={() => setAdding(true)}>
              <Plus size={20} />
              Add to Workout
            </button>
            <StartButton workout={single} label="Train now" />
          </div>
          <Link to="/workouts" className="more-plans">
            Browse workout plans <ChevronRight size={16} />
          </Link>
        </section>
        <Technique exercise={exercise} />
      </div>
      {adding && <AddToWorkout exercise={exercise} close={() => setAdding(false)} />}
    </>
  )
}
