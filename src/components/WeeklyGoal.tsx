import { useState } from 'react'
import { useApp } from '../state/AppState.tsx'
import { Dialog } from './ui.tsx'

export function GoalPicker({ value, onChange }: { value: number; onChange: (number: number) => void }) {
  return (
    <div className="goal-picker" role="group" aria-label="Workouts per week">
      {[1, 2, 3, 4, 5, 6, 7].map((count) => (
        <button type="button" key={count} aria-pressed={value === count} onClick={() => onChange(count)}>
          {count}
        </button>
      ))}
    </div>
  )
}

export function GoalDialog({ onClose }: { onClose: () => void }) {
  const { data, update, notify } = useApp()
  const [goal, setGoal] = useState(data.profile.goal)
  function save() {
    update((prev) => ({ ...prev, profile: { ...prev.profile, goal } }))
    onClose()
    notify('Weekly goal updated')
  }
  return (
    <Dialog title="Weekly workout goal" onClose={onClose}>
      <p>How many workouts fit your week? Include rest days and choose a goal you can sustain.</p>
      <GoalPicker value={goal} onChange={setGoal} />
      <div className="dialog-actions">
        <button className="btn secondary" onClick={onClose}>
          Cancel
        </button>
        <button className="btn primary" onClick={save}>
          Save goal
        </button>
      </div>
    </Dialog>
  )
}
