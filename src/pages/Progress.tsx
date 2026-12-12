import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  History,
  ListChecks,
  Pencil,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { ActivityList } from '../components/Activity.tsx'
import { BadgeMedal } from '../components/BadgeMedal.tsx'
import {
  Back,
  Confirm,
  Dialog,
  Empty,
  ExerciseArt,
  Heading,
  NotFound,
  ProgressLine,
  SectionTitle,
  Select,
} from '../components/ui.tsx'
import { GoalDialog } from '../components/WeeklyGoal.tsx'
import { StartButton } from '../components/WorkoutHero.tsx'
import { byId, targetLabel } from '../data/exercises.ts'
import {
  badges,
  exerciseHistory,
  sum,
  totalSeconds,
  totalSets,
  trainingStreak,
  weeklyStats,
} from '../lib/activity.ts'
import type { ExerciseRecord } from '../lib/activity.ts'
import { addDays, clock, dateOf, duration, formatDay, weekdayLabels } from '../lib/dates.ts'
import { useToday } from '../lib/hooks.ts'
import { useApp } from '../state/AppState.tsx'

const metrics = ['Workouts', 'Sets', 'Active time']

function WeeklyChart({ today }: { today: string }) {
  const { data } = useApp()
  const [offset, setOffset] = useState(0)
  const [metric, setMetric] = useState(metrics[0])
  const { count, percent, days, byDay } = weeklyStats(data, addDays(today, offset * 7))
  const values = byDay.map((logs) =>
    metric === 'Sets' ? totalSets(logs) : metric === 'Active time' ? totalSeconds(logs) : logs.length,
  )
  const max = Math.max(1, ...values)
  function date(day: string) {
    return dateOf(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  return (
    <section className="panel panel-pad weekly-chart">
      <SectionTitle title="Weekly activity">
        <Select value={metric} options={metrics} label="Chart metric" onChange={setMetric} />
      </SectionTitle>
      <div className="chart-nav">
        <button className="icon-button" aria-label="Previous week" onClick={() => setOffset(offset - 1)}>
          <ChevronLeft size={19} />
        </button>
        <strong>
          {date(days[0])} – {date(days[6])}, {days[6].slice(0, 4)}
        </strong>
        <button
          className="icon-button"
          aria-label="Next week"
          disabled={offset === 0}
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRight size={19} />
        </button>
      </div>
      <div className="chart-bars" aria-label={`${metric} by day`}>
        {values.map((value, i) => {
          const day = days[i]
          const label = metric === 'Active time' ? duration(value) : String(value)
          const content = (
            <>
              <div className="column">
                <div className="bar" style={{ height: `${(value / max) * 100}%` }}>
                  <span>{label}</span>
                </div>
              </div>
              <span>{weekdayLabels[i]}</span>
            </>
          )
          return day > today ? (
            <div key={day} className="chart-future">
              {content}
            </div>
          ) : (
            <Link
              key={day}
              aria-current={day === today ? 'date' : undefined}
              to={`/progress?tab=history&day=${day}`}
            >
              {content}
              <em className="sr-only">
                {metric} on {formatDay(day)}
              </em>
            </Link>
          )
        })}
      </div>
      <div className="chart-footer">
        <span>
          {count} / {data.profile.goal} workouts
        </span>
        <span>{percent}% of goal</span>
      </div>
      <ProgressLine percent={percent} label="Weekly goal" />
    </section>
  )
}

function ExerciseHistory() {
  const {
    data: { history },
  } = useApp()
  const records = exerciseHistory(history)
  const [current, setCurrent] = useState<ExerciseRecord | null>(null)
  const best = current ? Math.max(...current.sessions.map((session) => session.amount)) : 0
  if (!records.length)
    return (
      <Empty
        icon={Dumbbell}
        title="No exercise history yet"
        description="Log sets during a workout to see your training history for each movement."
      >
        <Link className="btn primary" to="/exercises">
          Explore exercises
        </Link>
      </Empty>
    )
  return (
    <>
      <div className="record-grid">
        {records.map((record) => {
          const { sessions, id } = record
          const exercise = byId[id]
          const total = sum(sessions.map((session) => session.sets))
          return (
            <button className="panel row-link record" key={id} onClick={() => setCurrent(record)}>
              <ExerciseArt exercise={exercise} />
              <div className="row-copy">
                <h3>{exercise.name}</h3>
                <span>
                  {sessions.length} {sessions.length === 1 ? 'workout' : 'workouts'} · {total}{' '}
                  {total === 1 ? 'set' : 'sets'} · {formatDay(sessions[0].log.day)}
                </span>
              </div>
              <ChevronRight size={19} />
            </button>
          )
        })}
      </div>
      {current && (
        <Dialog title={byId[current.id].name} onClose={() => setCurrent(null)}>
          <p>
            {byId[current.id].timed ? 'Target hold time' : 'Target repetitions'} across logged sets, newest
            first.
          </p>
          <div className="movement-trend">
            {current.sessions.map(({ log, sets, amount }) => (
              <Link key={log.id} to={`/progress/${log.id}`}>
                <div>
                  <strong>{formatDay(log.day)}</strong>
                  <span>
                    {sets} {sets === 1 ? 'set' : 'sets'} · {amount} {byId[current.id].timed ? 'sec' : 'reps'}
                  </span>
                </div>
                <ProgressLine
                  label="Relative to highest session"
                  percent={Math.round((amount / best) * 100)}
                />
              </Link>
            ))}
          </div>
          <Link to={`/exercises/${current.id}`} className="text-link">
            View exercise <ChevronRight size={16} />
          </Link>
        </Dialog>
      )}
    </>
  )
}

function Overview({ today }: { today: string }) {
  const {
    data: { history },
  } = useApp()
  const stats = [
    { label: 'Workouts', value: history.length, icon: Dumbbell },
    { label: 'Active time', value: duration(totalSeconds(history)), icon: Clock3 },
    { label: 'Sets logged', value: totalSets(history), icon: ListChecks },
    { label: 'Day streak', value: trainingStreak(history, today), icon: Flame },
  ]
  const milestones = badges(history)
  const earned = milestones.filter((badge) => badge.earned)
  const previews = [...earned, ...milestones.filter((badge) => !badge.earned)].slice(0, 3)
  return (
    <>
      <div className="activity-stats">
        {stats.map(({ label, icon: Icon, value }) => (
          <div key={label} className="panel stat-card">
            <span className="icon-tile">
              <Icon />
            </span>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="progress-overview">
        <WeeklyChart today={today} />
        <section className="panel panel-pad badge-preview">
          <SectionTitle title="Achievements" link="/achievements" />
          <div className="preview-medals">
            {previews.map((badge) => (
              <div key={badge.id}>
                <BadgeMedal badge={badge} />
                <h3>{badge.name}</h3>
              </div>
            ))}
          </div>
          <div className="chart-footer">
            <span>
              {earned.length} / {milestones.length} badges
            </span>
            <span>Unlocked</span>
          </div>
          <ProgressLine
            label="Achievements unlocked"
            percent={Math.round((earned.length / milestones.length) * 100)}
          />
        </section>
      </div>
      <section className="home-section">
        <SectionTitle title="Recent Activity" link={history.length ? '/progress?tab=history' : undefined} />
        {history.length ? (
          <div className="panel recent-panel">
            <ActivityList entries={history.slice(0, 3)} />
          </div>
        ) : (
          <NoHistory />
        )}
      </section>
    </>
  )
}

function NoHistory() {
  return (
    <Empty
      icon={History}
      title="No workouts logged"
      description="Finish a workout to see your sets, training time and consistency here."
    >
      <Link className="btn primary" to="/workouts">
        Choose a workout
      </Link>
    </Empty>
  )
}

const tabs = { overview: 'Overview', history: 'Workouts', exercises: 'Exercises' }

export function Progress() {
  const {
    data: { profile, history },
  } = useApp()
  const [params, setParams] = useSearchParams()
  const [goal, setGoal] = useState(false)
  const today = useToday()
  const tab = Object.hasOwn(tabs, params.get('tab') || '') ? params.get('tab') : 'overview'
  const day = params.get('day')
  const filter = day && /^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(dateOf(day).getTime()) ? day : ''
  const logs = filter ? history.filter((log) => log.day === filter) : history
  return (
    <div className="progress-page">
      <Heading title="Your Progress" subtitle="Your training history, consistency and milestones.">
        <button className="btn secondary goal-button" onClick={() => setGoal(true)}>
          <Target size={18} />
          Weekly goal: {profile.goal}
          <Pencil size={15} />
        </button>
      </Heading>
      <div className="tabs" role="group" aria-label="Progress sections">
        {Object.entries(tabs).map(([key, label]) => (
          <button
            className={key === tab ? 'selected' : ''}
            aria-pressed={key === tab}
            key={key}
            onClick={() => setParams({ tab: key }, { replace: true })}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'overview' && <Overview today={today} />}
      {tab === 'history' && (
        <section>
          <SectionTitle title="Workout history">
            {filter && (
              <button
                className="chip"
                onClick={() => setParams({ tab: 'history' }, { replace: true })}
                aria-label="Clear date filter"
              >
                {formatDay(filter)} <X size={15} />
              </button>
            )}
          </SectionTitle>
          {logs.length > 0 ? (
            <div className="recent-panel panel">
              <ActivityList entries={logs} />
            </div>
          ) : filter ? (
            <Empty
              icon={CalendarDays}
              title="Rest day"
              description={`No workouts were logged on ${formatDay(filter)}.`}
            >
              <button
                className="btn secondary"
                onClick={() => setParams({ tab: 'history' }, { replace: true })}
              >
                See all workouts
              </button>
            </Empty>
          ) : (
            <NoHistory />
          )}
        </section>
      )}
      {tab === 'exercises' && (
        <section>
          <SectionTitle title="Exercise history" />
          <ExerciseHistory />
        </section>
      )}
      {goal && <GoalDialog onClose={() => setGoal(false)} />}
    </div>
  )
}

export function LogDetails() {
  const { entryId } = useParams()
  const { data, update, notify } = useApp()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const log = data.history.find((entry) => entry.id === entryId)
  if (!log) return <NotFound title="Workout record not found" />
  const time = new Date(log.completedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  function remove() {
    update((prev) => ({ ...prev, history: prev.history.filter((entry) => entry.id !== entryId) }))
    notify('Record deleted')
    navigate('/progress?tab=history', { replace: true })
  }
  return (
    <div className="log-page">
      <Back to="/progress?tab=history" label="Back" />
      <Heading title={log.workout.name} subtitle={`Completed ${formatDay(log.day)} at ${time}`}>
        <StartButton workout={log.workout} label="Repeat workout" />
      </Heading>
      <div className="panel panel-pad">
        <div className="result-stats">
          <span>
            <strong>{clock(log.seconds)}</strong>Active time
          </span>
          <span>
            <strong>{sum(log.counts)}</strong>Logged sets
          </span>
          <span>
            <strong>{log.counts.filter(Boolean).length}</strong>Exercises
          </span>
        </div>
        <h2>Completed exercises</h2>
        {log.workout.exercises.map((item, i) => {
          const exercise = byId[item.exerciseId]
          if (!log.counts[i]) return null
          return (
            <Link key={item.exerciseId} className="row-link plan-move" to={`/exercises/${exercise.id}`}>
              <ExerciseArt exercise={exercise} />
              <div className="row-copy">
                <h3>{exercise.name}</h3>
                <span>
                  {log.counts[i]} of {item.sets} sets · {targetLabel(item)} per set
                </span>
              </div>
              <Check size={19} />
            </Link>
          )
        })}
      </div>
      <button className="remove-link" onClick={() => setConfirm(true)}>
        <Trash2 size={17} />
        Delete record
      </button>
      {confirm && (
        <Confirm
          title="Delete this workout record?"
          text="This cannot be undone. Your statistics and achievements will be recalculated from your remaining history."
          action="Delete record"
          onConfirm={remove}
          onClose={() => setConfirm(false)}
        />
      )}
    </div>
  )
}
