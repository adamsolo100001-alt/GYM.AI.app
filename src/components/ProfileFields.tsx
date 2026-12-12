import { Check } from 'lucide-react'
import { covers, interests, levels } from '../data/types.ts'
import type { Profile } from '../data/types.ts'
import { Avatar } from './ui.tsx'

interface ProfileFieldsProps {
  value: Profile
  onChange: (value: Profile) => void
}

const levelLabels = ['Learning the basics', 'Training regularly', 'Experienced with technique']
const avatarLabels = ['Strength', 'Kettlebell', 'Barbell', 'Plank', 'Runner', 'Stretch']

export function IdentityFields({ value, onChange }: ProfileFieldsProps) {
  return (
    <div className="identity-fields">
      <label className="field">
        Display name
        <input
          className="text-input"
          placeholder="Athlete"
          autoComplete="nickname"
          maxLength={30}
          value={value.name}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
      </label>
      <div className="field">
        Choose an avatar
        <div className="avatar-choices">
          {covers.map((avatar, i) => (
            <button
              type="button"
              key={avatar}
              aria-label={`${avatarLabels[i]} avatar`}
              aria-pressed={value.avatar === avatar}
              onClick={() => onChange({ ...value, avatar })}
            >
              <Avatar avatar={avatar} />
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        Experience level
        <div className="level-choices">
          {levels.map((level, index) => (
            <button
              type="button"
              key={level}
              aria-pressed={value.level === level}
              onClick={() => onChange({ ...value, level })}
            >
              <div>
                {level}
                <small>{levelLabels[index]}</small>
              </div>
              <span>{value.level === level && <Check size={14} strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function InterestFields({ value, onChange }: ProfileFieldsProps) {
  const selected = value.interests
  return (
    <div className="field">
      Fitness interests
      <div className="chips interest-choices">
        {interests.map((interest) => {
          const active = selected.includes(interest)
          return (
            <button
              key={interest}
              type="button"
              aria-pressed={active}
              className="chip"
              onClick={() =>
                onChange({
                  ...value,
                  interests: active
                    ? selected.filter((option) => interest !== option)
                    : [...selected, interest],
                })
              }
            >
              {active && <Check size={15} />}
              {interest}
            </button>
          )
        })}
      </div>
      <p>Choose any that fit. The first one guides today’s plan.</p>
    </div>
  )
}
