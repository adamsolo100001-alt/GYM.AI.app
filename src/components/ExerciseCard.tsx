import { Heart } from 'lucide-react'
import { Link } from 'react-router'
import type { Exercise } from '../data/types.ts'
import { useApp } from '../state/AppState.tsx'
import { ExerciseArt, LevelIcon } from './ui.tsx'

export function FavoriteButton({ exercise }: { exercise: Exercise }) {
  const {
    data: { favorites },
    update,
    notify,
  } = useApp()
  const selected = favorites.includes(exercise.id)
  function toggle() {
    update((prev) => ({
      ...prev,
      favorites: selected
        ? prev.favorites.filter((id) => id !== exercise.id)
        : [exercise.id, ...prev.favorites],
    }))
    notify(selected ? 'Removed from favorites' : 'Added to favorites')
  }
  return (
    <button
      className="favorite"
      aria-pressed={selected}
      aria-label={`${selected ? 'Remove' : 'Save'} ${exercise.name} ${selected ? 'from' : 'to'} favorites`}
      onClick={toggle}
    >
      <Heart size={19} fill={selected ? 'currentColor' : 'none'} />
    </button>
  )
}

export function ExerciseCard({
  exercise,
  compact = false,
  priority,
}: {
  exercise: Exercise
  compact?: boolean
  priority?: boolean
}) {
  const Title = compact ? 'h3' : 'h2'
  return (
    <article className={`exercise-card panel${compact ? ' compact' : ''}`}>
      <div className="exercise-card-photo">
        <ExerciseArt exercise={exercise} priority={priority} />
      </div>
      <div className="exercise-card-copy">
        <Title className="exercise-name">
          <Link to={`/exercises/${exercise.id}`}>{exercise.name}</Link>
        </Title>
        <div className="card-meta">
          <span>{exercise.category}</span>
          <i />
          {exercise.equipment}
        </div>
        {!compact && (
          <div className="card-spec">
            <span>{exercise.muscles.join(', ')}</span>
            <span>
              <LevelIcon level={exercise.level} />
              {exercise.level}
            </span>
          </div>
        )}
      </div>
      <FavoriteButton exercise={exercise} />
    </article>
  )
}
