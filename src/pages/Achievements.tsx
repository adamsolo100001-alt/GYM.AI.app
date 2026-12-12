import { Link } from 'react-router'
import { ArrowRight, CircleCheck, LockKeyhole } from 'lucide-react'
import { BadgeMedal } from '../components/BadgeMedal.tsx'
import { Eyebrow, Heading, ProgressLine } from '../components/ui.tsx'
import { badges } from '../lib/activity.ts'
import { useApp } from '../state/AppState.tsx'

export function Achievements() {
  const {
    data: { history },
  } = useApp()
  const milestones = badges(history)
  const unlocked = milestones.filter((badge) => badge.earned)
  const featured = unlocked.at(-1) ?? milestones[0]
  const percent = Math.round((unlocked.length / milestones.length) * 100)
  return (
    <>
      <Heading title="Achievements" subtitle="Celebrate the work you put in, one session at a time.">
        <Link className="text-link" to="/progress">
          Your progress <ArrowRight size={16} />
        </Link>
      </Heading>
      <section className="awards-hero panel">
        <BadgeMedal badge={featured} />
        <div>
          <Eyebrow>{unlocked.length ? 'Milestone reached' : 'Your first milestone'}</Eyebrow>
          <h2>{featured.name}</h2>
          {unlocked.length ? (
            <p>{featured.text}</p>
          ) : (
            <Link className="text-link" to="/workouts">
              Choose a workout <ArrowRight size={17} />
            </Link>
          )}
        </div>
        <div className="award-score">
          <div>
            <strong>
              {unlocked.length} / {milestones.length} badges
            </strong>
            <span>{percent}%</span>
          </div>
          <ProgressLine label="Badges earned" percent={percent} />
        </div>
      </section>
      <h2 className="badges-heading">Your badges</h2>
      <div className="badge-grid">
        {milestones.map((badge) => (
          <article className={`panel badge-card${badge.earned ? ' earned' : ''}`} key={badge.id}>
            <BadgeMedal badge={badge} />
            <h3>{badge.name}</h3>
            <p>{badge.text}</p>
            <div className="badge-status">
              {badge.earned ? (
                <>
                  <CircleCheck size={16} />
                  Unlocked
                </>
              ) : (
                <>
                  <LockKeyhole size={15} />
                  Locked · {badge.progress}/{badge.target}
                </>
              )}
            </div>
            <ProgressLine label={badge.name} percent={Math.round((100 * badge.progress) / badge.target)} />
          </article>
        ))}
      </div>
    </>
  )
}
