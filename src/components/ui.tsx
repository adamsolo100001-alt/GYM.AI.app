import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Dumbbell, Search, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Cover, Exercise, Level } from '../data/types.ts'
import { levels } from '../data/types.ts'
import { art } from '../lib/art.ts'

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="GYM AI home">
      <img src={art.mark} width="48" height="42" alt="" />
      <span>
        GYM <b>AI</b>
      </span>
    </Link>
  )
}

export function Avatar({ avatar }: { avatar: Cover }) {
  return <img className="avatar" src={art.avatar(avatar)} alt="" width="40" height="40" />
}

export function Back({ to, label }: { to: string; label: string }) {
  const navigate = useNavigate()
  return (
    <button
      className="back-link"
      onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(to))}
    >
      <ArrowLeft size={18} /> {label}
    </button>
  )
}

export function Heading({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  )
}

export function SectionTitle({
  title,
  link,
  label = 'View all',
  children,
}: {
  title: string
  link?: string
  label?: string
  children?: ReactNode
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {link && (
        <Link className="text-link" to={link}>
          {label}
          <ArrowRight size={17} />
        </Link>
      )}
      {children}
    </div>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="stripes" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {children}
    </div>
  )
}

export function LevelIcon({ level }: { level: Level }) {
  return (
    <span className="level-icon" aria-hidden="true">
      {levels.map((key, i) => (
        <i key={key} className={i <= levels.indexOf(level) ? 'lit' : ''} />
      ))}
    </span>
  )
}

export function ProgressLine({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      className="progress-line"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  )
}

export function Empty({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="empty-state panel">
      <div className="icon-tile">
        <Icon />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  )
}

export function ExerciseArt({ exercise, priority = false }: { exercise: Exercise; priority?: boolean }) {
  const [failed, setFailed] = useState('')
  if (failed === exercise.id)
    return (
      <div className="art-error" role="img" aria-label="Illustration unavailable">
        <Dumbbell />
      </div>
    )
  return (
    <img
      className="exercise-art"
      src={art.exercise(exercise.id)}
      alt={`${exercise.name} illustration`}
      width="660"
      height="350"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(exercise.id)}
    />
  )
}

export function Dialog({
  title,
  children,
  onClose,
  className = '',
}: {
  title: string
  children: ReactNode
  onClose: () => void
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={className}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-head">
          <h2 id={id}>{title}</h2>
          <button aria-label="Close dialog" type="button" className="icon-button" onClick={onClose}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Confirm({
  title,
  text,
  onClose,
  onConfirm,
  action,
}: {
  title: string
  text: string
  action: string
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{text}</p>
      <div className="dialog-actions">
        <button className="btn secondary" onClick={onClose}>
          Cancel
        </button>
        <button className="btn danger" onClick={onConfirm}>
          {action}
        </button>
      </div>
    </Dialog>
  )
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search exercises or muscles',
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <div className="search-field">
      <Search size={21} aria-hidden="true" />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" aria-label="Clear search" className="icon-button" onClick={() => onChange('')}>
          <X size={18} />
        </button>
      )}
    </div>
  )
}

export function Select({
  label,
  value,
  options,
  onChange,
  icon: Icon,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  icon?: LucideIcon
}) {
  return (
    <div className={`select-field${Icon ? ' with-icon' : ''}`}>
      {Icon && <Icon size={18} aria-hidden="true" />}
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </div>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      className="switch"
      aria-label={label}
      role="switch"
      aria-checked={checked}
      onClick={onChange}
    >
      <span>{checked && <Check size={12} />}</span>
    </button>
  )
}

export function NotFound({ title = 'Page not found' }: { title?: string }) {
  return (
    <Empty
      icon={Search}
      title={title}
      description="This page may have moved, or the item may have been deleted on this device."
    >
      <Link to="/" className="btn primary">
        Go home
      </Link>
    </Empty>
  )
}
