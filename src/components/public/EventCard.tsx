import Link from 'next/link'
import Image from 'next/image'
import { Calendar, MapPin } from 'lucide-react'
import { formatEventDate, formatEventTime, formatCurrency, spotsLeft } from '@/lib/utils'
import { EventStatusBadge } from '@/components/ui/Badge'
import type { Event } from '@/types'

export default function EventCard({ event }: { event: Event }) {
  const remaining = spotsLeft(event.capacity, event.tickets_sold)
  const isSoldOut = event.status === 'sold_out' || remaining === 0
  const isPast = event.status === 'past'

  return (
    <Link href={`/events/${event.id}`} className="group block">
      <article className="card overflow-hidden transition-all duration-300 hover:border-warm-pebble hover:-translate-y-1 hover:shadow-lg">
        {/* Poster */}
        <div className="relative aspect-[4/3] bg-warm-sand overflow-hidden">
          {event.poster_image_url ? (
            <Image
              src={event.poster_image_url}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-warm-sand">
              <span className="font-display text-4xl text-ink-faint">HOH</span>
            </div>
          )}

          {(isSoldOut || isPast) && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="bg-black text-white font-sans text-xs font-medium px-4 py-1.5 rounded-full uppercase tracking-widest">
                {isPast ? 'Past Event' : 'Sold Out'}
              </span>
            </div>
          )}

          <div className="absolute top-3 right-3">
            <span className="bg-black/75 backdrop-blur-sm text-white font-sans text-xs font-medium px-3 py-1 rounded-full tracking-wide">
              {event.price === 0 ? 'Free' : formatCurrency(event.price)}
            </span>
          </div>

          {event.category && (
            <div className="absolute top-3 left-3">
              <span className="bg-white/90 backdrop-blur-sm text-ink font-sans text-xs px-2.5 py-1 rounded-full">
                {event.category.name}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <h3 className="font-serif text-lg text-ink leading-snug group-hover:text-ink-muted transition-colors">
              {event.title}
            </h3>
            <EventStatusBadge status={event.status} />
          </div>

          <div className="space-y-1.5 mb-4">
            <div className="flex items-center gap-2 text-ink-muted">
              <Calendar size={12} className="shrink-0" />
              <span className="font-sans text-xs">
                {formatEventDate(event.date)} · {formatEventTime(event.time)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-ink-muted">
              <MapPin size={12} className="shrink-0" />
              <span className="font-sans text-xs">{event.venue}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-warm-sand">
            <span className={`font-sans text-xs font-medium ${
              isSoldOut ? 'text-red-500' : remaining <= 20 ? 'text-amber-600' : 'text-ink-muted'
            }`}>
              {isSoldOut
                ? 'Sold out'
                : isPast
                ? `${event.capacity} capacity`
                : `${remaining} spots remaining`}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
