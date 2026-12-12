import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import {
  ArrowRight,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock3,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Timer,
  Trophy,
  Undo2,
} from 'lucide-react'
import { Brand, Confirm, Dialog, ExerciseArt, Eyebrow, ProgressLine } from '../components/ui.tsx'
import type { Session } from '../data/types.ts'
import { byId, targetLabel } from '../data/exercises.ts'
import { badges, sum } from '../lib/activity.ts'
import { clock } from '../lib/dates.ts'
import { chime, enableAudio } from '../lib/chime.ts'
import { useNow } from '../lib/hooks.ts'
import {
  completeSet,
  pause,
  resume,
  saveEntry,
  selectExercise,
  sessionProgress,
  startHold,
  timers,
} from '../lib/session.ts'
import { useApp } from '../state/AppState.tsx'
import { Technique } from '../components/Technique.tsx'

export function ActiveWorkout() {
  const {
    data: { active },
  } = useApp()
  if (!active) return <Navigate to="/" replace />
  return <Training session={active} />
}

function SessionList({ session, select }: { session: Session; select: (index: number) => void }) {
  return (
    <aside className="session-list panel">
      <h2>Workout exercises</h2>
      {session.workout.exercises.map((item, i) => {
        const exercise = byId[item.exerciseId]
        const count = session.counts[i]
        const finished = count === item.sets
        return (
          <button
            className="row-link"
            key={exercise.id}
            aria-current={i === session.index ? 'step' : undefined}
            onClick={() => select(i)}
          >
            <ExerciseArt exercise={exercise} />
            <div className="row-copy">
              <h3>{exercise.name}</h3>
              <span>
                {count}/{item.sets} sets · {targetLabel(item)}
              </span>
            </div>
            {finished ? (
              <CircleCheck className="finished" size={20} />
            ) : i === session.index ? (
              <Play size={15} fill="currentColor" />
            ) : (
              <span className="position">{String(i + 1).padStart(2, '0')}</span>
            )}
          </button>
        )
      })}
    </aside>
  )
}

function Training({ session }: { session: Session }) {
  const { data, update } = useApp()
  const navigate = useNavigate()
  const now = useNow(200, session)
  const [dialog, setDialog] = useState<'finish' | 'discard' | 'guide' | null>(null)
  const [undoIndex, setUndoIndex] = useState<number | null>(null)
  const wasRunning = useRef(false)
  const { index, workout, counts } = session
  const item = workout.exercises[index]
  const exercise = byId[item.exerciseId]
  const paused = session.runningSince === null
  const { seconds, rest, hold, side, sideTime } = timers(session, now)
  const { done, total, complete, percent } = sessionProgress(session)
  const finishedMove = counts[index] === item.sets
  const timed = exercise.timed && session.holdUntil !== null
  const previous = useRef({ rest, hold, side })

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = 'Workout in progress · GYM AI'
  }, [])
  useEffect(() => {
    const last = previous.current
    const restFinished = session.restUntil !== null && last.rest > 0 && !rest
    const holdFinished = timed && last.hold > 0 && (!hold || (exercise.perSide && last.side !== side))
    if (data.preferences.chime && (restFinished || holdFinished)) chime()
    previous.current = { rest, hold, side }
  }, [rest, hold, side, timed, exercise.perSide, data.preferences.chime, session.restUntil])

  function change(next: Session) {
    update((prev) => ({ ...prev, active: next }))
  }
  function chooseMove(i: number) {
    if (i !== index) change(selectExercise(session, i))
    window.scrollTo(0, 0)
  }
  function togglePause() {
    if (data.preferences.chime) enableAudio()
    change(paused ? resume(session, Date.now()) : pause(session, Date.now()))
  }
  function minimize() {
    change(pause(session, Date.now()))
    navigate('/', { replace: true })
  }
  function logSet() {
    if (data.preferences.chime) enableAudio()
    const next = completeSet(session, Date.now())
    if (next === session) return
    change(next)
    setUndoIndex(index)
    if (sessionProgress(next).complete) {
      wasRunning.current = false
      setDialog('finish')
    }
  }
  function undo() {
    if (undoIndex === null) return
    const next = selectExercise(session, undoIndex)
    const updated = [...counts]
    updated[undoIndex] = Math.max(0, updated[undoIndex] - 1)
    const changed = { ...next, counts: updated }
    change(complete ? resume(changed, Date.now()) : changed)
    setUndoIndex(null)
  }
  function open(type: 'guide' | 'finish') {
    wasRunning.current = !paused
    change(pause(session, Date.now()))
    setDialog(type)
  }
  function close() {
    if (wasRunning.current) change(resume(session, Date.now()))
    setDialog(null)
  }
  function save() {
    // The no-logs action explicitly confirms one performed set. Never infer
    // that skipped movements or unconfirmed timer intervals were completed.
    const confirmed = done ? session : { ...session, counts: counts.map((n, i) => (i === index ? 1 : n)) }
    const log = saveEntry(confirmed, Date.now())
    update((prev) => ({ ...prev, active: null, history: [log, ...prev.history] }))
    navigate(`/completed/${log.id}`, { replace: true })
  }
  function discard() {
    update((prev) => ({ ...prev, active: null }))
    navigate('/', { replace: true })
  }
  function timerAction() {
    if (data.preferences.chime) enableAudio()
    change(hold ? { ...session, holdUntil: null } : startHold(session, Date.now()))
  }
  return (
    <div className="training page-enter">
      <header className="app-header">
        <div className="container header-inner">
          <button
            className="icon-button minimize"
            aria-label="Pause and return home"
            title="Pause and return home"
            onClick={minimize}
          >
            <ChevronDown />
          </button>
          <div className="live-time">
            <Timer size={20} />
            <span>{clock(seconds)}</span>
          </div>
          <div className="training-controls">
            {!complete && (
              <button className="btn secondary" onClick={togglePause}>
                {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
            )}
            <button className="btn primary" onClick={() => open('finish')}>
              Finish<span> Workout</span>
            </button>
          </div>
        </div>
      </header>
      <main className="container session-main">
        <div className="session-overview">
          <h1>{workout.name}</h1>
          <span>
            {done}/{total} sets · {percent}%
          </span>
        </div>
        <ProgressLine label="Workout progress" percent={percent} />
        <div className="session-content">
          <section className="stage panel">
            <div className="stage-heading">
              <Eyebrow>
                Exercise {index + 1} of {workout.exercises.length}
              </Eyebrow>
              <button className="guide-link" onClick={() => open('guide')}>
                <CircleHelp size={17} />
                Form guide
              </button>
            </div>
            <div className="stage-move" key={index}>
              <h2>{exercise.name}</h2>
              <div className="stage-target">
                <span>
                  Set {Math.min(counts[index] + 1, item.sets)} of {item.sets}
                </span>
                <i />
                <strong>{targetLabel(item)}</strong>
                <i />
                <span>{item.rest}s rest</span>
              </div>
              <div className="stage-image">
                <ExerciseArt exercise={exercise} priority />
                {(paused || rest > 0) && (
                  <div className="stage-screen">
                    {complete ? (
                      <>
                        <CheckCheck size={48} />
                        <h3>All sets complete</h3>
                      </>
                    ) : paused ? (
                      <>
                        <Pause size={32} fill="currentColor" />
                        <h3>Workout paused</h3>
                        <button className="text-link" onClick={minimize}>
                          Finish later <ArrowRight size={17} />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="rest-title">Rest timer</span>
                        <strong className="rest-clock" role="timer" key={rest}>
                          {clock(rest)}
                        </strong>
                        <div className="rest-actions">
                          <button
                            className="btn secondary small"
                            onClick={() => change({ ...session, restUntil: session.restUntil! + 15000 })}
                          >
                            <Plus size={16} />
                            15 sec
                          </button>
                          <button
                            className="btn primary small"
                            onClick={() => change({ ...session, restUntil: null })}
                          >
                            Skip rest
                            <SkipForward size={15} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="set-status" aria-live="polite">
              {complete ? (
                'Ready to save your workout'
              ) : paused ? (
                'Your timers are paused'
              ) : rest ? (
                'Set logged. Take a breather.'
              ) : finishedMove ? (
                'All sets of this exercise logged'
              ) : timed && !hold ? (
                'Time’s up! Confirm your set when ready.'
              ) : timed ? (
                <span className="hold-clock">
                  {exercise.perSide && `Side ${side} · `}
                  <span role="timer" aria-live="off" key={sideTime}>
                    {clock(sideTime)}
                  </span>
                </span>
              ) : (
                <div className="set-indicators" aria-label={`${counts[index]} sets logged`}>
                  {Array.from({ length: item.sets }, (_, i) => (
                    <span
                      className={i < counts[index] ? 'logged' : i === counts[index] ? 'current' : ''}
                      key={i}
                    >
                      {i < counts[index] ? <Check size={14} strokeWidth={3} /> : i + 1}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="stage-actions">
              <button
                className="btn secondary step-move"
                aria-label="Previous exercise"
                disabled={index === 0}
                onClick={() => chooseMove(index - 1)}
              >
                <ChevronLeft size={20} />
                <span>Previous</span>
              </button>
              {complete ? (
                <button className="btn primary" onClick={() => open('finish')}>
                  Finish Workout
                </button>
              ) : paused ? (
                <button aria-label="Resume workout" className="btn primary" onClick={togglePause}>
                  <Play size={17} fill="currentColor" />
                  Resume
                </button>
              ) : rest ? (
                <button className="btn secondary" onClick={togglePause}>
                  <Pause size={16} />
                  Pause workout
                </button>
              ) : finishedMove ? (
                <button
                  className="btn primary"
                  onClick={() => chooseMove(counts.findIndex((n, i) => n < workout.exercises[i].sets))}
                >
                  Next open set
                  <ChevronRight size={18} />
                </button>
              ) : (
                <div className="set-buttons">
                  {exercise.timed && (
                    <button className="btn secondary" onClick={timerAction}>
                      {hold ? <RotateCcw size={16} /> : <Timer size={17} />}
                      {hold ? 'Reset' : timed ? 'Restart' : 'Start timer'}
                    </button>
                  )}
                  <button className="btn primary" onClick={logSet}>
                    <Check size={19} strokeWidth={2.8} />
                    Complete Set
                  </button>
                </div>
              )}
              <button
                className="btn secondary step-move"
                aria-label="Next exercise"
                disabled={index === workout.exercises.length - 1}
                onClick={() => chooseMove(index + 1)}
              >
                <span>Next</span>
                <ChevronRight size={20} />
              </button>
            </div>
            {undoIndex !== null && (
              <button className="undo-link" onClick={undo}>
                <Undo2 size={15} />
                Undo last set
              </button>
            )}
          </section>
          <SessionList session={session} select={chooseMove} />
        </div>
      </main>
      {dialog === 'guide' && (
        <Dialog title={exercise.name} onClose={close} className="guide-dialog">
          <Technique exercise={exercise} />
        </Dialog>
      )}
      {dialog === 'finish' && (
        <Dialog title={complete ? 'Great work!' : 'Finish workout?'} onClose={close}>
          <div className="finish-details">
            <span>
              <ListChecks size={18} />
              {done} of {total} sets
            </span>
            <span>
              <Clock3 size={18} />
              {clock(seconds)}
            </span>
          </div>
          <p>
            {!done
              ? `No sets logged. If you’ve completed the current set of ${exercise.name} (${targetLabel(item)}), you can log it and finish now.`
              : complete
                ? 'You’ve logged every set. Save this session to your workout history.'
                : 'Only the sets you logged will count toward your progress.'}
          </p>
          <div className="dialog-actions">
            <button className="btn secondary" onClick={close}>
              {complete ? 'Review' : 'Go back'}
            </button>
            <button className="btn primary" onClick={save}>
              {done ? 'Save workout' : 'Log 1 set & finish'}
            </button>
          </div>
          <button className="remove-link discard" onClick={() => setDialog('discard')}>
            Discard workout
          </button>
        </Dialog>
      )}
      {dialog === 'discard' && (
        <Confirm
          title="Discard this workout?"
          text="Your current sets and timers will be lost. This won’t affect your previous workouts."
          action="Discard"
          onConfirm={discard}
          onClose={() => setDialog('finish')}
        />
      )}
    </div>
  )
}

export function WorkoutComplete() {
  const {
    data: { history },
  } = useApp()
  const { entryId } = useParams()
  const index = history.findIndex((entry) => entry.id === entryId)
  const log = history[index]
  useEffect(() => {
    document.title = 'Workout complete · GYM AI'
    window.scrollTo(0, 0)
  }, [])
  if (!log) return <Navigate to="/" replace />
  const before = badges(history.slice(index + 1))
  const earned = badges(history.slice(index)).filter((badge, i) => badge.earned && !before[i].earned)
  return (
    <main className="success-screen page-enter">
      <Brand />
      <section className="panel success-card">
        <div className="victory">
          <Check size={46} strokeWidth={3} />
        </div>
        <h1>Workout complete!</h1>
        <p>{log.workout.name} · Saved to your history</p>
        <div className="result-stats">
          <span>
            <strong>{clock(log.seconds)}</strong>Time
          </span>
          <span>
            <strong>{sum(log.counts)}</strong>Sets
          </span>
          <span>
            <strong>{log.counts.filter(Boolean).length}</strong>Exercises
          </span>
        </div>
        {earned.length > 0 && (
          <Link to="/achievements" className="unlocked">
            <Trophy size={23} />
            <div>
              New achievement{earned.length > 1 ? 's' : ''}
              <strong>{earned.map((item) => item.name).join(' · ')}</strong>
            </div>
            <ChevronRight size={17} />
          </Link>
        )}
        <Link className="btn primary" to="/progress" replace>
          View Progress <ArrowRight size={17} />
        </Link>
        <Link className="btn ghost" to="/" replace>
          Back to Home
        </Link>
      </section>
    </main>
  )
}
