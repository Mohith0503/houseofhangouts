'use client'

import { useState } from 'react'
import EventCard from './EventCard'
import type { Event, EventCategory } from '@/types'

interface EventsFilterProps {
  events: Event[]
  categories: EventCategory[]
}

export default function EventsFilter({ events, categories }: EventsFilterProps) {
  const [selected, setSelected] = useState<string | null>(null)

  const filtered = selected ? events.filter((e) => e.category_id === selected) : events

  return (
    <div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelected(null)}
            className={`px-4 py-1.5 rounded-full font-sans text-sm transition-all duration-200 ${
              selected === null
                ? 'bg-white text-black'
                : 'border border-warm-stone text-ink-muted hover:border-brand hover:text-ink'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelected(cat.id)}
              className={`px-4 py-1.5 rounded-full font-sans text-sm transition-all duration-200 ${
                selected === cat.id
                  ? 'bg-white text-black'
                  : 'border border-warm-stone text-ink-muted hover:border-brand hover:text-ink'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-warm-stone rounded-2xl">
          <p className="font-sans text-ink-muted text-sm">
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
