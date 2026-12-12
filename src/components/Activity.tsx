import { Link } from 'react-router'
import { ArrowUpRight, Check, ChevronRight, Flame, Timer } from 'lucide-react'
import type { LogEntry } from '../data/types.ts'
import { sum, trainingStreak, weeklyStats } from '../lib/activity.ts'
import { duration, formatDay, weekdayLabels } from '../lib/dates.ts'
import { useToday } from '../lib/hooks.ts'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'

export function ActivityList({ entries }: { entries: LogEntry[] }) {
  return (
    <div className="activity-list">
      {entries.map((log) => (
        <Link className="activity-row row-link" to={`/progress/${log.id}`} key={log.id}>
          <img src={art.plan(log.workout.cover)} alt="" width="76" height="54" />
          <div className="row-copy">
            <h3>{log.workout.name}</h3>
            <span>
              {formatDay(log.day)} · {duration(log.seconds)} · {sum(log.counts)}{' '}
              {sum(log.counts) === 1 ? 'set' : 'sets'}
            </span>
          </div>
          <ChevronRight size={19} />
        </Link>
      ))}
    </div>
  )
}

export function WeeklyActivity() {
  const { data } = useApp()
  const today = useToday()
  const { count, days, byDay, seconds } = weeklyStats(data, today)
  const streak = trainingStreak(data.history, today)
  const goal = data.profile.goal
  const fraction = Math.min(1, count / goal)
  return (
    <section className="weekly panel" aria-labelledby="weekly-title">
      <div className="weekly-head">
        <h2 id="weekly-title">Weekly Activity</h2>
        <Link className="weekly-link" to="/progress" aria-label="See your progress">
          <ArrowUpRight size={19} />
        </Link>
      </div>
      <div className="week-overview">
        <div className="goal-ring" role="img" aria-label={`${count} of ${goal} workouts this week`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="ring-track" cx="60" cy="60" r="53" />
            <circle
              className="ring-fill"
              cx="60"
              cy="60"
              r="53"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 * (1 - fraction)}
              transform="rotate(-90 60 60)"
            />
            <circle className="ring-head" cx="60" cy="7" r="5.25" />
          </svg>
          <div>
            <strong>
              {count}
              <span> / {goal}</span>
            </strong>
            <small>Workouts</small>
          </div>
        </div>
        <div className="week-stats">
          <div>
            <Timer />
            <div>
              <strong>{duration(seconds)}</strong>
              <span>Active time</span>
            </div>
          </div>
          <div>
            <Flame />
            <div>
              <strong>
                {streak} {streak === 1 ? 'day' : 'days'}
              </strong>
              <span>Current streak</span>
            </div>
          </div>
        </div>
      </div>
      <div className="week-days">
        {days.map((day, index) => {
          const complete = byDay[index].length > 0
          const content = (
            <>
              <small>{weekdayLabels[index]}</small>
              <span>{complete ? <Check size={16} strokeWidth={3} /> : Number(day.slice(-2))}</span>
            </>
          )
          return day > today ? (
            <div key={day} className="future-day">
              {content}
            </div>
          ) : (
            <Link
              to={`/progress?tab=history&day=${day}`}
              key={day}
              className={complete ? 'trained' : ''}
              aria-current={day === today ? 'date' : undefined}
            >
              {content}
              <em className="sr-only">
                Activity on {formatDay(day)}
                {complete && ', workout completed'}
              </em>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
