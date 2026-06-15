import Link from 'next/link'
import Image from 'next/image'
import { Calendar, MapPin, Users } from 'lucide-react'
import { formatEventDate, formatEventTime, formatCurrency, spotsLeft } from '@/lib/utils'
import { EventStatusBadge } from '@/components/ui/Badge'
import type { Event } from '@/types'

interface EventCardProps {
  event: Event
}

export default function EventCard({ event }: EventCardProps) {
  const remaining = spotsLeft(event.capacity, event.tickets_sold)
  const isSoldOut = event.status === 'sold_out' || remaining === 0
  const isPast = event.status === 'past'

  return (
    <Link href={`/events/${event.id}`} className="group block">
      <article className="card overflow-hidden transition-all duration-300 hover:border-warm-pebble hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30">
        {/* Poster */}
        <div className="relative aspect-[4/3] bg-warm-cream overflow-hidden">
          {event.poster_image_url ? (
            <Image
              src={event.poster_image_url}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-2xl text-ink-faint">HOH</span>
            </div>
          )}
          {(isSoldOut || isPast) && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white text-black font-sans text-xs font-medium px-3 py-1 rounded-full uppercase tracking-widest">
                {isPast ? 'Past Event' : 'Sold Out'}
              </span>
            </div>
          )}
          <div className="absolute top-3 right-3">
            <span className="bg-black/80 backdrop-blur-sm text-white font-sans text-xs font-semibold px-2.5 py-1 rounded-full">
              {event.price === 0 ? 'Free' : formatCurrency(event.price)}
            </span>
          </div>
          {event.category && (
            <div className="absolute top-3 left-3">
              <span className="bg-black/80 backdrop-blur-sm text-brand font-sans text-xs px-2.5 py-1 rounded-full">
                {event.category.name}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <h3 className="font-serif text-lg text-ink leading-snug group-hover:text-brand transition-colors">
              {event.title}
            </h3>
            <EventStatusBadge status={event.status} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-ink-muted">
              <Calendar size={13} className="shrink-0" />
              <span className="font-sans text-xs">
                {formatEventDate(event.date)} · {formatEventTime(event.time)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-ink-muted">
              <MapPin size={13} className="shrink-0" />
              <span className="font-sans text-xs">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users size={13} className={isSoldOut ? 'text-red-400' : remaining <= 20 ? 'text-amber-500' : 'text-ink-faint'} />
              <span className={`font-sans text-xs font-medium ${
                isSoldOut ? 'text-red-400' : remaining <= 20 ? 'text-amber-500' : 'text-ink-light'
              }`}>
                {isSoldOut
                  ? 'Sold out'
                  : isPast
                  ? `${event.capacity} capacity`
                  : `${remaining} spots left`}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
