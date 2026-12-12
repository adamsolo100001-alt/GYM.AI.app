import { Link } from 'react-router'
import {
  ArrowRight,
  CalendarDays,
  CalendarRange,
  ChevronRight,
  CirclePlus,
  Dumbbell,
  Heart,
  History,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { ActivityList, WeeklyActivity } from '../components/Activity.tsx'
import { ExerciseCard } from '../components/ExerciseCard.tsx'
import { SectionTitle } from '../components/ui.tsx'
import { WorkoutHero } from '../components/WorkoutHero.tsx'
import { allWorkouts, plans, recommended, suggestedPlan } from '../data/workouts.ts'
import { formatDay } from '../lib/dates.ts'
import { useToday } from '../lib/hooks.ts'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'

const quickLinks = [
  { icon: Dumbbell, text: 'Exercise Library', path: '/exercises' },
  { icon: CalendarRange, text: 'Workout Plans', path: '/workouts' },
  { icon: Heart, text: 'Favorites', path: '/exercises?favorites=1' },
  { icon: CirclePlus, text: 'Create Workout', path: '/workouts/new' },
]

export function Home() {
  const { data, update } = useApp()
  const { preferences, profile, history, featured } = data
  const today = useToday()
  const workouts = allWorkouts(data)
  const selected = featured?.day === today ? featured.id : suggestedPlan(profile)
  const workout = workouts.find((plan) => plan.id === selected) ?? plans[0]
  function cycle(offset: number) {
    const index = (workouts.indexOf(workout) + workouts.length + offset) % workouts.length
    update((prev) => ({ ...prev, featured: { day: today, id: workouts[index].id } }))
  }
  const name = preferences.showName && profile.name ? profile.name.split(/\s/)[0] : 'Athlete'
  return (
    <div className="home">
      <div className="home-greeting">
        <h1>
          Hello, {name} <img className="wave" src={art.wave} alt="" width="36" height="36" />
        </h1>
        <time dateTime={today}>
          <CalendarDays size={18} />
          {formatDay(today, true)}
        </time>
      </div>
      <div className="home-overview">
        <WorkoutHero workout={workout} cycle={cycle} />
        <WeeklyActivity />
      </div>
      <nav className="quick-links" aria-label="Quick access">
        {quickLinks.map(({ icon: Icon, text, path }) => (
          <Link className="panel quick-card" key={text} to={path}>
            <span className="icon-tile">
              <Icon size={25} strokeWidth={2.1} />
            </span>
            <strong>{text}</strong>
            <ChevronRight size={19} />
          </Link>
        ))}
      </nav>
      <section className="home-section">
        <SectionTitle title="Recommended Exercises" link="/exercises" />
        <div className="exercise-grid recommendations">
          {recommended(data).map((exercise) => (
            <ExerciseCard exercise={exercise} key={exercise.id} compact priority />
          ))}
        </div>
      </section>
      <div className="home-section home-lower">
        <section>
          <SectionTitle title="Recent Activity" link={history.length ? '/progress?tab=history' : undefined} />
          <div className="panel recent-panel">
            {history.length ? (
              <ActivityList entries={history.slice(0, 3)} />
            ) : (
              <div className="recent-empty">
                <span className="icon-tile">
                  <History />
                </span>
                <div>
                  <h3>No workouts yet</h3>
                  <p>Your completed workouts will show up here.</p>
                </div>
                <Link className="text-link" to="/workouts">
                  Explore plans <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </section>
        <section>
          <SectionTitle title={profile.onboarded ? 'Achievements' : 'Your Profile'} />
          <Link to={profile.onboarded ? '/achievements' : '/welcome'} className="panel setup-card row-link">
            <span className="icon-tile">{profile.onboarded ? <Trophy /> : <Sparkles />}</span>
            <div className="row-copy">
              <h3>{profile.onboarded ? 'Your milestones' : 'Set up your profile'}</h3>
              <p>{profile.onboarded ? 'See your training badges.' : 'Personalize your workouts.'}</p>
            </div>
            <ChevronRight size={20} />
          </Link>
        </section>
      </div>
    </div>
  )
}
