import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Download,
  Heart,
  LockKeyhole,
  Pencil,
  Settings2,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react'
import { IdentityFields, InterestFields } from '../components/ProfileFields.tsx'
import { Avatar, Confirm, Dialog, Heading, Toggle } from '../components/ui.tsx'
import { GoalDialog } from '../components/WeeklyGoal.tsx'
import type { Preferences } from '../data/types.ts'
import { chime, enableAudio } from '../lib/chime.ts'
import { dayKey, weekdayLabels } from '../lib/dates.ts'
import { useApp } from '../state/AppState.tsx'

function EditProfile({ close }: { close: () => void }) {
  const { data, update, notify } = useApp()
  const [profile, setProfile] = useState(data.profile)
  function save() {
    update((prev) => ({
      ...prev,
      profile: { ...profile, name: profile.name.trim(), onboarded: true },
      featured:
        prev.profile.level === profile.level && prev.profile.interests[0] === profile.interests[0]
          ? prev.featured
          : null,
    }))
    close()
    notify('Profile saved')
  }
  return (
    <Dialog title="Edit profile" onClose={close} className="profile-dialog">
      <IdentityFields value={profile} onChange={setProfile} />
      <InterestFields value={profile} onChange={setProfile} />
      <div className="dialog-actions">
        <button className="btn secondary" onClick={close}>
          Cancel
        </button>
        <button className="btn primary" onClick={save}>
          Save changes
        </button>
      </div>
    </Dialog>
  )
}

type SwitchPreference = 'chime' | 'reduceMotion' | 'showName' | 'reminders' | 'badgeAlerts'

function Preference({
  title,
  description,
  setting,
}: {
  title: string
  description: string
  setting: SwitchPreference
}) {
  const {
    data: { preferences },
    update,
    notify,
  } = useApp()
  const value = preferences[setting]
  function toggle() {
    if (setting === 'chime' && !value) {
      if (!enableAudio()) return notify('Audio is not available in this browser')
      window.setTimeout(chime, 100)
    }
    update((prev) => ({ ...prev, preferences: { ...prev.preferences, [setting]: !value } }))
  }
  return (
    <div className="preference-row">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <Toggle label={title} checked={value} onChange={toggle} />
    </div>
  )
}

function ReminderSettings() {
  const {
    data: { preferences },
    update,
    notify,
  } = useApp()
  const { reminderDays: days, reminderTime } = preferences
  function change(next: Partial<Preferences>) {
    update((prev) => ({ ...prev, preferences: { ...prev.preferences, ...next } }))
  }
  function toggleDay(i: number) {
    if (days.includes(i) && days.length === 1)
      return notify('Select at least one day or switch off reminders')
    change({ reminderDays: days.includes(i) ? days.filter((day) => day !== i) : [...days, i] })
  }
  return (
    <div className="reminder-fields">
      <div className="goal-picker" role="group" aria-label="Reminder days">
        {weekdayLabels.map((label, i) => (
          <button key={label} type="button" aria-pressed={days.includes(i)} onClick={() => toggleDay(i)}>
            {label}
          </button>
        ))}
      </div>
      <label>
        Local time
        <input
          className="text-input"
          aria-label="Reminder time"
          type="time"
          value={reminderTime}
          onChange={(event) => {
            if (event.target.value) change({ reminderTime: event.target.value })
          }}
        />
      </label>
    </div>
  )
}

const help = [
  [
    'How do I get started?',
    'Pick a plan in Workouts. Read its exercise list and equipment, warm up and select Start Workout. New to training? Choose Beginner Full Body or simplify any exercise.',
  ],
  [
    'How do I log a set?',
    'When you finish the listed reps or hold, tap Complete Set. For “per side” exercises, do both sides before logging one set. The optional hold timer prompts you to switch. Moving to the next exercise does not log a set.',
  ],
  [
    'How do I pause or stop?',
    'Pause freezes the workout, hold and rest timers. Use the down arrow to pause and leave. Return from the banner to resume. Use Finish Workout to save the sets you completed or to discard your session.',
  ],
  [
    'How do recommendations work?',
    'GYM AI uses your first interest and experience level to select a guided plan. After profile setup, exercises you trained last move down the recommendation list. You can also choose a plan for today using the arrows on Home.',
  ],
  [
    'What counts toward my goal?',
    'Saved workouts count toward the weekly goal from Monday to Sunday, in local time. A streak counts consecutive training days up to today or yesterday. Rest is important, even when it breaks a streak.',
  ],
  [
    'Where is my data?',
    'Workouts, settings and history are stored in this browser only. Clearing site data or leaving a private window may erase them. Export a readable JSON copy under Privacy & data. It is not a cloud backup.',
  ],
  [
    'Why didn’t I get a reminder?',
    'Reminders appear in the bell menu when the app is open on a chosen day, at or after the chosen time. They are skipped if you already saved a workout that day. They are not phone push notifications.',
  ],
  [
    'What if an exercise hurts?',
    'Stop if you feel pain, dizziness or unusual discomfort. These guides are general education, not medical advice. Seek guidance from a qualified health professional for concerns or a trainer for hands-on form coaching.',
  ],
]

function Help() {
  return (
    <div className="help-list">
      {help.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <ChevronDown size={17} />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}

export function Profile() {
  const { data, reset, notify } = useApp()
  const { profile, preferences, favorites } = data
  const [modal, setModal] = useState<'edit' | 'goal' | 'reset' | null>(null)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const section = params.get('section')
  const notifications = useRef<HTMLElement>(null)
  useEffect(() => {
    if (section === 'notifications') notifications.current?.scrollIntoView({ block: 'center' })
  }, [section])
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `gym-ai-${dayKey()}.json`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      notify('Could not export data in this browser')
    }
  }
  function clear() {
    reset()
    navigate('/', { replace: true })
  }
  return (
    <>
      <Heading title="Profile & Settings" subtitle="Your training preferences on this device.">
        {!profile.onboarded && (
          <Link className="btn primary" to="/welcome">
            <Sparkles size={18} />
            Set up profile
          </Link>
        )}
      </Heading>
      <div className="profile-layout">
        <div className="profile-column">
          <section className="profile-summary panel panel-pad">
            <div className="profile-id">
              <Avatar avatar={profile.avatar} />
              <div>
                <h2>{profile.name || 'Athlete'}</h2>
                <p>{profile.onboarded ? `${profile.level} · Local profile` : 'Local profile'}</p>
              </div>
            </div>
            <div className="profile-focus">
              <h3>Fitness interests</h3>
              {profile.interests.length ? (
                <div>
                  {profile.interests.map((interest) => (
                    <span key={interest}>{interest}</span>
                  ))}
                </div>
              ) : (
                <p>No interests selected</p>
              )}
            </div>
            <button className="btn secondary" onClick={() => setModal('edit')}>
              <Pencil size={16} />
              Edit profile
            </button>
          </section>
          <section className="panel profile-links">
            <button className="row-link" onClick={() => setModal('goal')}>
              <Target size={19} />
              Weekly goal{' '}
              <span>
                {profile.goal} {profile.goal === 1 ? 'workout' : 'workouts'}
              </span>
              <ChevronRight size={18} />
            </button>
            <Link className="row-link" to="/exercises?favorites=1">
              <Heart size={19} />
              Favorites <span>{favorites.length}</span>
              <ChevronRight size={18} />
            </Link>
            <Link className="row-link" to="/achievements">
              <Trophy size={19} />
              Achievements <ChevronRight size={18} />
            </Link>
            <button className="row-link" onClick={() => setParams({ section: 'help' }, { replace: true })}>
              <CircleHelp size={19} />
              Help & support <ChevronRight size={18} />
            </button>
          </section>
        </div>
        <div className="profile-column">
          <section className="panel panel-pad settings-section">
            <h2>
              <Settings2 />
              Preferences
            </h2>
            <Preference
              title="Timer sounds"
              setting="chime"
              description="Play a short chime when rest or a timed hold ends."
            />
            <Preference
              title="Reduce motion"
              setting="reduceMotion"
              description="Limit transitions and animations in the app."
            />
          </section>
          <section className="panel panel-pad settings-section" ref={notifications}>
            <h2>
              <Bell />
              Notifications
            </h2>
            <Preference
              title="Workout reminders"
              setting="reminders"
              description="Remind me on chosen days while the app is open. No push notifications."
            />
            {preferences.reminders && <ReminderSettings />}
            <Preference
              title="Achievement alerts"
              setting="badgeAlerts"
              description="Show earned badges in the notification center."
            />
          </section>
          <section className="panel panel-pad settings-section">
            <h2>
              <LockKeyhole />
              Privacy & data
            </h2>
            <p className="privacy-note">
              Training data stays in this browser. No account or cloud sync. Clearing site data will remove
              your history.
            </p>
            <Preference
              title="Personalized greeting"
              setting="showName"
              description="Show your first name on Home."
            />
            <div className="data-controls">
              <button className="btn secondary" onClick={download}>
                <Download size={17} />
                Export data
              </button>
              <button className="remove-link" onClick={() => setModal('reset')}>
                <Trash2 size={16} />
                Delete local data
              </button>
            </div>
          </section>
        </div>
      </div>
      {modal === 'edit' && <EditProfile close={() => setModal(null)} />}
      {modal === 'goal' && <GoalDialog onClose={() => setModal(null)} />}
      {section === 'help' && (
        <Dialog
          title="Help & support"
          className="help-dialog"
          onClose={() => setParams({}, { replace: true })}
        >
          <Help />
        </Dialog>
      )}
      {modal === 'reset' && (
        <Confirm
          title="Delete all local data?"
          text="Your profile, favorites, saved and active workouts, settings and training history will be removed from this browser. This cannot be undone."
          action="Delete all data"
          onClose={() => setModal(null)}
          onConfirm={clear}
        />
      )}
    </>
  )
}
