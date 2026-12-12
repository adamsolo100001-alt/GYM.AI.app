import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from 'lucide-react'
import { IdentityFields, InterestFields } from '../components/ProfileFields.tsx'
import { Brand, Eyebrow, ProgressLine } from '../components/ui.tsx'
import { GoalPicker } from '../components/WeeklyGoal.tsx'
import { art } from '../lib/art.ts'
import { useApp } from '../state/AppState.tsx'

export function Welcome() {
  const { data, update, notify } = useApp()
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState(data.profile)
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'Welcome · GYM AI'
    window.scrollTo(0, 0)
  }, [step])
  function next() {
    if (step < 2) return setStep(step + 1)
    update((prev) => ({
      ...prev,
      profile: { ...profile, name: profile.name.trim(), onboarded: true },
      featured: null,
    }))
    notify('Your profile is ready')
    navigate('/', { replace: true })
  }
  return (
    <main className="welcome container page-enter">
      <header>
        <Brand />
        <Link to="/" replace className="text-link">
          Skip setup
        </Link>
      </header>
      <div className="welcome-layout panel">
        <div className="welcome-cover">
          <img src={art.plan(step === 0 ? 'upper' : step === 1 ? 'full' : 'general')} alt="" />
          <div>
            <Eyebrow>GYM AI</Eyebrow>
            <p>
              Train smarter.
              <br />
              Get stronger.
            </p>
          </div>
        </div>
        <section className="welcome-form" key={step}>
          {step === 0 ? (
            <>
              <h1>
                Welcome to GYM <span>AI</span>
              </h1>
              <p>
                Discover exercises, build your own workouts and track your training week by week. Let’s find a
                routine that fits you.
              </p>
              <div className="privacy-copy">
                <LockKeyhole size={20} />
                <div>
                  <h2>Private by default</h2>
                  <p>
                    No account required. Your profile and workout history stay in this browser. Export or
                    delete them anytime in Profile.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="setup-progress">
                <span>Step {step} of 2</span>
                <ProgressLine label="Setup progress" percent={step * 50} />
              </div>
              <h1>{step === 1 ? 'About you' : 'Your training goals'}</h1>
              {step === 1 ? (
                <IdentityFields value={profile} onChange={setProfile} />
              ) : (
                <>
                  <InterestFields value={profile} onChange={setProfile} />
                  <div className="setup-goal">
                    <h2>Workouts per week</h2>
                    <GoalPicker value={profile.goal} onChange={(goal) => setProfile({ ...profile, goal })} />
                    <p>
                      Aim for a sustainable routine with room for rest. You can adjust this goal at any time.
                    </p>
                  </div>
                </>
              )}
            </>
          )}
          <div className="button-row">
            {step > 0 && (
              <button className="btn secondary" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={17} /> Back
              </button>
            )}
            <button className="btn primary" onClick={next}>
              {['Get Started', 'Continue', 'Finish setup'][step]}
              {step === 2 ? <Check size={19} /> : <ArrowRight size={19} />}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
