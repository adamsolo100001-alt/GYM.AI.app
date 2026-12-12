import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import {
  ArrowRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Dumbbell,
  Heart,
  House,
  Settings,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react'
import { pause } from '../lib/session.ts'
import { badges } from '../lib/activity.ts'
import { dayKey, weekday } from '../lib/dates.ts'
import { useNow } from '../lib/hooks.ts'
import { useApp } from '../state/AppState.tsx'
import { Avatar, Brand, Dialog } from './ui.tsx'

const links = [
  { path: '/', label: 'Home', icon: House },
  { path: '/exercises', label: 'Exercises', icon: Dumbbell },
  { path: '/workouts', label: 'Workouts', icon: CalendarDays },
  { path: '/progress', label: 'Progress', icon: ChartNoAxesColumn },
  { path: '/achievements', label: 'Achievements', icon: Trophy },
]
const tabs = [
  links[0],
  { path: '/exercises', label: 'Library', icon: BookOpen },
  links[2],
  links[3],
  { path: '/profile', label: 'Profile', icon: UserRound },
]

function Notifications() {
  const [open, setOpen] = useState(false)
  const { data, update, notify } = useApp()
  const { profile, preferences, readNotices, history } = data
  const date = new Date(useNow(15000))
  const today = dayKey(date)
  const reminder =
    preferences.reminders &&
    preferences.reminderDays.includes(weekday(today)) &&
    date.toTimeString().slice(0, 5) >= preferences.reminderTime &&
    !history.some((log) => log.day === today)
  const earned = useMemo(() => badges(history).filter((badge) => badge.earned), [history])
  const notices = [
    ...(reminder
      ? [
          {
            id: `reminder-${today}`,
            icon: BellRing,
            title: 'Time to move',
            text: 'Your workout reminder for today. Choose a plan when you’re ready.',
            path: '/workouts',
          },
        ]
      : []),
    ...(!profile.onboarded
      ? [
          {
            id: 'welcome',
            icon: Sparkles,
            title: 'Welcome to GYM AI',
            text: 'Set up your profile to personalize your workouts.',
            path: '/welcome',
          },
        ]
      : []),
    ...(preferences.badgeAlerts
      ? earned.map((badge) => ({
          id: badge.id,
          icon: Trophy,
          title: `${badge.name} unlocked`,
          text: badge.text,
          path: '/achievements',
        }))
      : []),
  ]
  const unread = notices.filter((notice) => !readNotices.includes(notice.id))
  const lastReminder = useRef('')
  useEffect(() => {
    if (
      reminder &&
      !readNotices.includes(`reminder-${today}`) &&
      lastReminder.current !== today &&
      !data.active
    ) {
      notify('Workout reminder · Choose a plan when you’re ready')
      lastReminder.current = today
    }
  }, [reminder, readNotices, today, notify, data.active])
  function show() {
    setOpen(true)
    if (unread.length)
      update((prev) => ({
        ...prev,
        readNotices: [...prev.readNotices, ...unread.map((n) => n.id)].slice(-60),
      }))
  }
  return (
    <>
      <button
        className="icon-button bell"
        aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`}
        onClick={show}
      >
        <Bell size={22} />
        {unread.length > 0 && <i />}
      </button>
      {open && (
        <Dialog title="Notifications" onClose={() => setOpen(false)}>
          {!notices.length && (
            <p className="no-notices">
              You’re all caught up. Your reminders and new achievements will appear here.
            </p>
          )}
          {notices.map(({ id, icon: Icon, title, text, path }) => (
            <Link key={id} className="notice-row" to={path} onClick={() => setOpen(false)}>
              <span className="icon-tile">
                <Icon size={20} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
              <ChevronRight size={18} />
            </Link>
          ))}
          <Link
            className="text-link settings-link"
            to="/profile?section=notifications"
            onClick={() => setOpen(false)}
          >
            <Settings size={16} /> Notification settings
          </Link>
        </Dialog>
      )}
    </>
  )
}

function ProfileMenu() {
  const {
    data: { profile },
  } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [location])
  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <div className="profile-menu" ref={ref}>
      <button
        className="profile-trigger"
        ref={trigger}
        onClick={() => setOpen(!open)}
        aria-label="Profile menu"
        aria-expanded={open}
      >
        <Avatar avatar={profile.avatar} />
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="menu panel">
          {!profile.onboarded && (
            <Link to="/welcome" className="setup-link">
              <Sparkles />
              Set up profile
            </Link>
          )}
          <Link to="/profile">
            <UserRound />
            Profile & settings
          </Link>
          <Link to="/exercises?favorites=1">
            <Heart />
            Favorites
          </Link>
          <Link to="/achievements">
            <Trophy />
            Achievements
          </Link>
          <Link to="/profile?section=help">
            <CircleHelp />
            Help & support
          </Link>
        </div>
      )}
    </div>
  )
}

const positions = new Map<string, number>()
function usePageNavigation() {
  const { pathname, key } = useLocation()
  const action = useNavigationType()
  const currentKey = useRef(key)
  currentKey.current = key
  useLayoutEffect(() => {
    const page = links.find((link) => link.path !== '/' && pathname.startsWith(link.path))
    const title =
      page?.label ?? (pathname === '/' ? 'Home' : pathname.startsWith('/welcome') ? 'Welcome' : 'Profile')
    document.title = `${title} · GYM AI`
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, action === 'POP' ? (positions.get(currentKey.current) ?? 0) : 0)
    const save = () => positions.set(currentKey.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [pathname])
}

export function Shell() {
  const {
    data: { active },
    update,
  } = useApp()
  // Browser Back should keep the workout, but not leave its clock running.
  useEffect(() => {
    const now = Date.now()
    update((prev) =>
      prev.active && prev.active.runningSince !== null ? { ...prev, active: pause(prev.active, now) } : prev,
    )
  }, [update])
  const { pathname } = useLocation()
  usePageNavigation()
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="app-header">
        <div className="container header-inner">
          <Brand />
          <nav aria-label="Primary" className="desktop-nav">
            {links.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} end={path === '/'}>
                <Icon />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-controls">
            <Notifications />
            <span className="divider" />
            <ProfileMenu />
          </div>
        </div>
      </header>
      {active && (
        <Link to="/session" className="session-strip">
          <Dumbbell size={18} />
          <span>{active.workout.name}</span> · {active.runningSince === null ? 'Paused' : 'In progress'}{' '}
          <strong>Return to workout</strong>
          <ArrowRight size={16} />
        </Link>
      )}
      <main className="container main-content page-enter" key={pathname} id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <nav aria-label="Mobile" className="mobile-nav">
        {tabs.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
