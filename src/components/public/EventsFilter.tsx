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
        <>
          {/* Desktop: horizontal pills */}
          <div className="hidden lg:flex flex-wrap gap-2 mb-8">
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

          {/* Mobile & Tablet: styled dropdown */}
          <div className="lg:hidden mb-6">
            <label htmlFor="category-select" className="sr-only">
              Select Category
            </label>
            <select
              id="category-select"
              value={selected ?? ''}
              onChange={(e) => setSelected(e.target.value || null)}
              className="w-full px-4 py-3 bg-warm-sand border border-warm-stone rounded-xl text-ink font-sans text-sm transition-colors duration-150 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/20 cursor-pointer"
            >
              <option value="" className="bg-warm-sand text-ink">
                All Categories
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-warm-sand text-ink">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </>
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
