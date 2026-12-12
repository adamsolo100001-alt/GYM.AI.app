import { exercises } from '../data/exercises.ts'
import { levels } from '../data/types.ts'

export const equipmentOptions = [
  'All equipment',
  ...[...new Set(exercises.map((item) => item.equipment))].sort(),
]
export const sortOptions = ['Featured', 'Name A–Z', 'Name Z–A', 'Difficulty']

function normalized(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function findExercises(
  search: string,
  category: string,
  level = '',
  equipment = '',
  sort = '',
  favorites?: string[],
) {
  const query = normalized(search)
  const matches = exercises.filter((item) => {
    if (favorites && !favorites.includes(item.id)) return false
    if (category && item.category !== category) return false
    if (level && item.level !== level) return false
    if (equipment && item.equipment !== equipment) return false
    return (
      !query ||
      [item.name, item.category, item.equipment, ...item.muscles].some((field) =>
        normalized(field).includes(query),
      )
    )
  })
  if (sort === 'Name A–Z') return matches.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'Name Z–A') return matches.sort((a, b) => b.name.localeCompare(a.name))
  if (sort === 'Difficulty') return matches.sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level))
  return matches
}
