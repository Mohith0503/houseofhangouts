import { Suspense } from 'react'
import Image from 'next/image'
import { createAdminClient } from '@/lib/supabase/server'
import { BookingStatusBadge } from '@/components/ui/Badge'
import { formatEventDate, formatCurrency } from '@/lib/utils'
import type { Booking, Event, BookingStatus } from '@/types'
import BookingActions from './BookingActions'

interface Props {
  searchParams: { status?: string; event_id?: string }
}

export const revalidate = 0

export default async function AdminBookingsPage({ searchParams }: Props) {
  const supabase = createAdminClient()

  const statusFilter = searchParams.status as BookingStatus | undefined
  const eventFilter = searchParams.event_id

  let query = supabase
    .from('bookings')
    .select('*, events(title, date)')
    .order('created_at', { ascending: false })

  if (statusFilter) query = query.eq('status', statusFilter)
  if (eventFilter) query = query.eq('event_id', eventFilter)

  const { data: bookings } = await query

  // Check for duplicate UTRs among pending bookings
  const pendingBookings = (bookings ?? []).filter(
    (b: Booking) => b.status === 'pending_verification' && b.utr_reference
  )
  const utrCounts = pendingBookings.reduce<Record<string, number>>((acc, b: Booking) => {
    if (b.utr_reference) acc[b.utr_reference] = (acc[b.utr_reference] ?? 0) + 1
    return acc
  }, {})
  const duplicateUtrs = new Set(
    Object.entries(utrCounts)
      .filter(([, count]) => (count as number) > 1)
      .map(([utr]) => utr)
  )

  const statusTabs: { label: string; value: string }[] = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending_verification' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Rejected', value: 'rejected' },
  ]

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Bookings</h1>
        <p className="font-sans text-sm text-ink-muted">{bookings?.length ?? 0} results</p>
      </div>

      {/* Filter tabs */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-1 bg-warm-sand rounded-xl p-1 w-fit min-w-max">
          {statusTabs.map((tab) => (
            <a
              key={tab.value}
              href={tab.value ? `/admin/bookings?status=${tab.value}` : '/admin/bookings'}
              className={`font-sans text-xs px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
                (statusFilter ?? '') === tab.value
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </a>
          ))}
        </div>
      </div>

      {/* Bookings list */}
      {!bookings || bookings.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-sans text-sm text-ink-muted">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(bookings as (Booking & { events: Event })[]).map((booking) => {
            const isDuplicateUtr =
              booking.utr_reference && duplicateUtrs.has(booking.utr_reference)

            return (
              <div key={booking.id} className="card p-5">
                {isDuplicateUtr && (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-2 mb-4 font-sans text-xs text-red-700">
                    ⚠ Duplicate UTR reference detected — verify carefully before confirming
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  {/* Top row: info + screenshot */}
                  <div className="flex items-start gap-4">
                  {/* Booking info */}
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-sans text-sm font-semibold text-ink">
                        {booking.customer_name}
                      </p>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="font-sans text-xs text-ink-muted">
                      {booking.events?.title} · {formatEventDate(booking.events?.date)}
                    </p>
                    <p className="font-sans text-xs text-ink-muted">
                      {booking.email} · {booking.phone}
                    </p>
                    <p className="font-sans text-xs text-ink">
                      {booking.num_tickets} ticket{booking.num_tickets > 1 ? 's' : ''} ·{' '}
                      <strong>{formatCurrency(booking.amount)}</strong>
                    </p>
                    {booking.utr_reference && (
                      <p className="font-mono text-xs text-ink-muted">
                        UTR: {booking.utr_reference}
                      </p>
                    )}
                    {booking.rejection_reason && (
                      <p className="font-sans text-xs text-red-600">
                        Reason: {booking.rejection_reason}
                      </p>
                    )}
                  </div>

                  {/* Payment screenshot */}
                  {booking.payment_screenshot_url && (
                    <a
                      href={booking.payment_screenshot_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative w-20 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden border border-warm-stone bg-warm-sand shrink-0 hover:opacity-80 transition-opacity"
                    >
                      <Image
                        src={booking.payment_screenshot_url}
                        alt="Payment screenshot"
                        fill
                        className="object-cover"
                      />
                      <span className="absolute bottom-1 left-0 right-0 text-center font-sans text-[10px] text-white bg-ink/50">
                        View
                      </span>
                    </a>
                  )}
                  </div>

                  {/* Actions */}
                  {booking.status === 'pending_verification' && (
                    <Suspense fallback={null}>
                      <BookingActions bookingId={booking.id} />
                    </Suspense>
                  )}
                </div>

                <p className="font-sans text-[10px] text-ink-faint mt-3">
                  ID: {booking.id} · {new Date(booking.created_at).toLocaleString('en-IN')}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
