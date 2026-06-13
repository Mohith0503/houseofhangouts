import { cn } from '@/lib/utils'
import type { EventStatus, BookingStatus } from '@/types'

const eventStatusStyles: Record<EventStatus, string> = {
  upcoming: 'bg-green-50 text-green-700 border-green-200',
  sold_out: 'bg-red-50 text-red-700 border-red-200',
  past: 'bg-warm-sand text-ink-muted border-warm-stone',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
}

const bookingStatusStyles: Record<BookingStatus, string> = {
  pending_verification: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const labels: Record<EventStatus, string> = {
    upcoming: 'Upcoming',
    sold_out: 'Sold Out',
    past: 'Past',
    cancelled: 'Cancelled',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border font-sans',
        eventStatusStyles[status]
      )}
    >
      {labels[status]}
    </span>
  )
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const labels: Record<BookingStatus, string> = {
    pending_verification: 'Pending',
    confirmed: 'Confirmed',
    rejected: 'Rejected',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border font-sans',
        bookingStatusStyles[status]
      )}
    >
      {labels[status]}
    </span>
  )
}
