'use client'

import { useState } from 'react'
import EventCard from './EventCard'
import type { Event, EventCategory } from '@/types'

export default function EventsFilter({ events, categories }: { events: Event[]; categories: EventCategory[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const filtered = selected ? events.filter((e) => e.category_id === selected) : events

  return (
    <div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-10">
          <FilterPill active={selected === null} onClick={() => setSelected(null)}>All</FilterPill>
          {categories.map((cat) => (
            <FilterPill key={cat.id} active={selected === cat.id} onClick={() => setSelected(cat.id)}>
              {cat.name}
            </FilterPill>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-warm-stone rounded-2xl">
          <p className="font-display text-3xl text-ink-muted/50 mb-3">HOH</p>
          <p className="font-sans text-sm text-ink-muted">
            {selected
              ? 'No events in this category right now.'
              : 'No upcoming events right now. Follow us on Instagram to stay updated!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  )
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full font-sans text-xs tracking-wide transition-all duration-200 ${
        active
          ? 'bg-black text-white'
          : 'border border-warm-stone text-ink-muted hover:border-warm-pebble hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
