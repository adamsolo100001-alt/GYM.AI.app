import { localId } from '../lib/id.ts'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Check, ChevronDown, ChevronUp, Clock3, Dumbbell, Heart, ListPlus, Plus, Trash2 } from 'lucide-react'
import { Dialog, Empty, ExerciseArt, Heading, NotFound, SearchInput, Select } from '../components/ui.tsx'
import { byId, exercises, prescription } from '../data/exercises.ts'
import { covers, levels } from '../data/types.ts'
import type { Cover, Level, Prescription, Workout } from '../data/types.ts'
import { coverFor, durationMinutes, plans } from '../data/workouts.ts'
import { findExercises } from '../lib/library.ts'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'

function Picker({
  current,
  add,
  close,
}: {
  current: Prescription[]
  add: (ids: string[]) => void
  close: () => void
}) {
  const {
    data: { favorites },
  } = useApp()
  const [search, setSearch] = useState('')
  const [saved, setSaved] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const items = findExercises(search, '', '', '', '', saved ? favorites : undefined)
  function toggle(id: string) {
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }
  return (
    <Dialog title="Choose exercises" onClose={close} className="picker-dialog">
      <div className="picker-tools">
        <SearchInput value={search} onChange={setSearch} placeholder="Search exercises" />
        <button
          className={`btn secondary${saved ? ' selected' : ''}`}
          onClick={() => setSaved(!saved)}
          aria-label="Favorites only"
          aria-pressed={saved}
        >
          <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="picker-list">
        {!items.length && (
          <p>
            {saved && !favorites.length
              ? 'No favorites yet. Turn off the heart to see all exercises.'
              : 'No exercises found. Try a different search.'}
          </p>
        )}
        {items.map((item) => {
          const existing = current.some((entry) => entry.exerciseId === item.id)
          const checked = selected.includes(item.id) || existing
          return (
            <button
              key={item.id}
              className="row-link"
              disabled={existing}
              aria-pressed={checked}
              onClick={() => toggle(item.id)}
            >
              <ExerciseArt exercise={item} />
              <div className="row-copy">
                <h3>{item.name}</h3>
                <span>{existing ? 'In workout' : `${item.category} · ${item.equipment}`}</span>
              </div>
              <span className="picker-check">
                {checked ? <Check size={17} strokeWidth={3} /> : <Plus size={17} />}
              </span>
            </button>
          )
        })}
      </div>
      <button className="btn primary" disabled={!selected.length} onClick={() => add(selected)}>
        Add selected ({selected.length})
      </button>
    </Dialog>
  )
}

function MoveEditor({
  item,
  onEdit,
  onMove,
  onRemove,
  first,
  last,
}: {
  item: Prescription
  onEdit: (item: Prescription) => void
  onMove: (direction: number) => void
  onRemove: () => void
  first: boolean
  last: boolean
}) {
  const exercise = byId[item.exerciseId]
  return (
    <li className="edit-move panel">
      <div className="edit-move-head">
        <ExerciseArt exercise={exercise} />
        <h3>{exercise.name}</h3>
        <div className="move-options">
          <button
            type="button"
            aria-label={`Move ${exercise.name} up`}
            className="icon-button"
            onClick={() => onMove(-1)}
            disabled={first}
          >
            <ChevronUp size={18} />
          </button>
          <button
            type="button"
            aria-label={`Move ${exercise.name} down`}
            className="icon-button"
            onClick={() => onMove(1)}
            disabled={last}
          >
            <ChevronDown size={18} />
          </button>
          <button
            type="button"
            aria-label={`Remove ${exercise.name}`}
            className="icon-button"
            onClick={onRemove}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      <div className="prescription">
        <label>
          Sets
          <input
            className="text-input"
            type="number"
            min="1"
            max="10"
            required
            value={item.sets || ''}
            onChange={(event) => onEdit({ ...item, sets: Number(event.target.value) })}
          />
        </label>
        <label>
          {exercise.timed ? 'Seconds' : 'Reps'}
          {exercise.perSide ? ' / side' : ''}
          <input
            className="text-input"
            type="number"
            min="1"
            max={exercise.timed ? 300 : 100}
            required
            value={item.target || ''}
            onChange={(event) => onEdit({ ...item, target: Number(event.target.value) })}
          />
        </label>
        <label>
          Rest (sec)
          <input
            className="text-input"
            type="number"
            min="0"
            max="300"
            required
            value={Number.isNaN(item.rest) ? '' : item.rest}
            onChange={(event) => onEdit({ ...item, rest: event.target.valueAsNumber })}
          />
        </label>
      </div>
    </li>
  )
}

export function Builder() {
  const { data, update, notify } = useApp()
  const navigate = useNavigate()
  const { workoutId } = useParams()
  const location = useLocation()
  const [params] = useSearchParams()
  const original = data.workouts.find((plan) => plan.id === workoutId)
  const copy = plans.find((plan) => plan.id === params.get('copy'))
  const initial = original ?? copy
  const extra = exercises.find((exercise) => exercise.id === params.get('exercise'))
  const [name, setName] = useState(original?.name ?? (copy ? `My ${copy.name}` : ''))
  const [level, setLevel] = useState<Level>(initial?.level ?? extra?.level ?? data.profile.level)
  const [items, setItems] = useState<Prescription[]>(
    initial?.exercises ?? (extra ? [prescription(extra.id)] : []),
  )
  const [cover, setCover] = useState<Cover | null>(initial?.cover ?? null)
  const [picker, setPicker] = useState(false)
  const [error, setError] = useState('')
  if (workoutId && !original) return <NotFound title="Workout not found" />
  const suggestedCover = items.length ? coverFor(byId[items[0].exerciseId].category) : 'full'
  const draft: Workout = {
    name: name.trim(),
    id: workoutId ?? '',
    level,
    exercises: items,
    cover: cover ?? suggestedCover,
  }
  const estimate = durationMinutes(draft)
  function add(ids: string[]) {
    setItems([...items, ...ids.map((id) => prescription(id))])
    setPicker(false)
    setError('')
  }
  function reorder(index: number, offset: number) {
    const next = [...items]
    const item = next.splice(index, 1)[0]
    next.splice(index + offset, 0, item)
    setItems(next)
  }
  function cancel() {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/workouts')
  }
  function save(event: FormEvent) {
    event.preventDefault()
    if (!draft.name) return setError('Give your workout a name.')
    if (
      data.workouts.some(
        (plan) => plan.id !== workoutId && plan.name.toLowerCase() === draft.name.toLowerCase(),
      )
    )
      return setError('You already have a workout with this name.')
    if (!items.length) return setError('Add at least one exercise before saving.')
    const workout: Workout = { ...draft, id: workoutId || localId() }
    update((prev) => ({
      ...prev,
      workouts: original
        ? prev.workouts.map((plan) => (plan.id === workout.id ? workout : plan))
        : [workout, ...prev.workouts],
    }))
    notify(original ? 'Workout updated' : 'Workout saved')
    if (original && location.state?.fromWorkout === workoutId) navigate(-1)
    else navigate(`/workouts/${workout.id}`, { replace: true })
  }
  return (
    <>
      <Heading
        title={original ? 'Edit Workout' : 'Create Workout'}
        subtitle="Choose your movements and set a comfortable pace."
      />
      <form className="builder" onSubmit={save}>
        <section className="builder-info panel panel-pad">
          <label className="field">
            Workout name
            <input
              className="text-input"
              required
              type="text"
              maxLength={36}
              placeholder="e.g. Monday strength"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
            />
          </label>
          <div className="field">
            Difficulty
            <Select
              label="Difficulty"
              options={levels}
              value={level}
              onChange={(value) => setLevel(value as Level)}
            />
          </div>
          <div className="field">
            Cover photo
            <div className="cover-choices">
              {covers.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCover(id)}
                  aria-label={`Use ${id} cover`}
                  aria-pressed={draft.cover === id}
                >
                  <img src={art.plan(id)} alt="" />
                </button>
              ))}
            </div>
          </div>
          <div className="builder-totals">
            <span>
              <Dumbbell size={17} />
              {items.length} {items.length === 1 ? 'exercise' : 'exercises'}
            </span>
            <span>
              <Clock3 size={17} />
              {items.length && Number.isFinite(estimate) ? estimate : 0} min est.
            </span>
          </div>
        </section>
        <section className="builder-list">
          {items.length ? (
            <>
              <div className="section-title">
                <h2>Exercises</h2>
                {items.length < exercises.length && (
                  <button type="button" className="text-link" onClick={() => setPicker(true)}>
                    <Plus size={17} /> Add exercises
                  </button>
                )}
              </div>
              <ol>
                {items.map((item, index) => (
                  <MoveEditor
                    key={item.exerciseId}
                    item={item}
                    first={index === 0}
                    last={index === items.length - 1}
                    onEdit={(newItem) => setItems(items.map((val, i) => (index === i ? newItem : val)))}
                    onMove={(offset) => reorder(index, offset)}
                    onRemove={() => setItems(items.filter((val) => val !== item))}
                  />
                ))}
              </ol>
            </>
          ) : (
            <Empty
              icon={ListPlus}
              title="Add your first exercise"
              description="Select exercises from the library or your favorites, then adjust sets, repetitions and rest times."
            >
              <button type="button" className="btn secondary" onClick={() => setPicker(true)}>
                <Plus size={17} />
                Add exercises
              </button>
            </Empty>
          )}
        </section>
        <div className="builder-save">
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          {data.active && workoutId === data.active.workout.id && (
            <p>Changes will apply to your next session.</p>
          )}
          <div className="button-row">
            <button type="button" onClick={cancel} className="btn secondary">
              Cancel
            </button>
            <button className="btn primary" type="submit">
              <Check size={18} />
              {original ? 'Save changes' : 'Save Workout'}
            </button>
          </div>
        </div>
      </form>
      {picker && <Picker current={items} close={() => setPicker(false)} add={add} />}
    </>
  )
}
