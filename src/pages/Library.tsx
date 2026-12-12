import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowDownWideNarrow, Heart, SearchX, SlidersHorizontal } from 'lucide-react'
import { ExerciseCard } from '../components/ExerciseCard.tsx'
import { Empty, Heading, SearchInput, Select } from '../components/ui.tsx'
import { categories, levels } from '../data/types.ts'
import { equipmentOptions, findExercises, sortOptions } from '../lib/library.ts'
import { useApp } from '../state/AppState.tsx'

export function Library() {
  const {
    data: { favorites },
  } = useApp()
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  const query = get('q')
  const category = get('category')
  const level = get('level')
  const equipment = get('equipment')
  const saved = !!get('favorites')
  const sort = get('sort') || sortOptions[0]
  const extra = Number(!!level) + Number(!!equipment)
  const [filters, showFilters] = useState(extra > 0)
  const items = findExercises(query, category, level, equipment, sort, saved ? favorites : undefined)
  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (!value) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  function clear() {
    setParams({}, { replace: true })
    showFilters(false)
  }
  return (
    <>
      <Heading
        title="Exercise Library"
        subtitle={`${items.length} ${items.length === 1 ? 'exercise' : 'exercises'}${saved ? ' in favorites' : category ? ` · ${category}` : ' available'}`}
      >
        <button
          className={`btn secondary favorites-toggle${saved ? ' selected' : ''}`}
          aria-pressed={saved}
          onClick={() => set('favorites', saved ? '' : '1')}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} /> Favorites <span>{favorites.length}</span>
        </button>
      </Heading>
      <div className="library-tools">
        <SearchInput value={query} onChange={(value) => set('q', value)} />
        <button
          className={`btn secondary${filters || extra ? ' selected' : ''}`}
          aria-expanded={filters}
          onClick={() => showFilters(!filters)}
        >
          <SlidersHorizontal size={18} />
          Filters{extra ? ` (${extra})` : ''}
        </button>
        <Select
          label="Sort exercises"
          value={sort}
          options={sortOptions}
          icon={ArrowDownWideNarrow}
          onChange={(value) => set('sort', value)}
        />
      </div>
      {filters && (
        <div className="library-filters panel page-enter">
          <Select
            label="Difficulty"
            options={['All levels', ...levels]}
            value={level || 'All levels'}
            onChange={(value) => set('level', value === 'All levels' ? '' : value)}
          />
          <Select
            label="Equipment"
            options={equipmentOptions}
            value={equipment || equipmentOptions[0]}
            onChange={(value) => set('equipment', value === equipmentOptions[0] ? '' : value)}
          />
          <button className="text-link" onClick={clear}>
            Reset all
          </button>
        </div>
      )}
      <div className="chips scrollable library-categories" role="group" aria-label="Muscle groups">
        {['All', ...categories].map((name) => {
          const active = (category || 'All') === name
          return (
            <button
              className={`chip${active ? ' selected' : ''}`}
              key={name}
              aria-pressed={active}
              onClick={() => set('category', name === 'All' ? '' : name)}
            >
              {name}
            </button>
          )
        })}
      </div>
      {items.length > 0 ? (
        <div className="exercise-grid">
          {items.map((item, i) => (
            <ExerciseCard key={item.id} exercise={item} priority={i < 8} />
          ))}
        </div>
      ) : saved && !favorites.length ? (
        <Empty
          icon={Heart}
          title="No favorites yet"
          description="Use the heart on any exercise to save it here for later."
        >
          <button className="btn primary" onClick={clear}>
            Browse exercises
          </button>
        </Empty>
      ) : (
        <Empty
          icon={SearchX}
          title="No exercises found"
          description="Try a different name, muscle or equipment, or clear your filters."
        >
          <button className="btn secondary" onClick={clear}>
            Clear filters
          </button>
        </Empty>
      )}
    </>
  )
}
