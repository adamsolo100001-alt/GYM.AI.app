import type { Cover } from '../data/types.ts'

// Public files are relative to the project directory on GitHub Pages.
const base = import.meta.env.BASE_URL
export const art = {
  mark: `${base}mark.svg`,
  wave: `${base}wave.webp`,
  avatar: (cover: Cover) => `${base}images/avatars/${cover}.webp`,
  plan: (cover: Cover) => `${base}images/plans/${cover}.webp`,
  exercise: (id: string) => `${base}images/exercises/${id}.webp`,
}
