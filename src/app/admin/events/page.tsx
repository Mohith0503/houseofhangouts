import Link from 'next/link'
import { Plus, Pencil } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/server'
import { EventStatusBadge } from '@/components/ui/Badge'
import { formatEventDate, formatCurrency, spotsLeft } from '@/lib/utils'
import type { Event } from '@/types'

export const revalidate = 0

export default async function AdminEventsPage() {
  const supabase = createAdminClient()
  const { data: events } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: false })

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-ink">Events</h1>
          <p className="font-sans text-sm text-ink-muted">{(events?.length ?? 0)} total</p>
        </div>
        <Link href="/admin/events/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          New Event
        </Link>
      </div>

      {!events || events.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-serif text-xl text-ink mb-2">No events yet</p>
          <p className="font-sans text-sm text-ink-muted mb-6">Create your first jam session</p>
          <Link href="/admin/events/new" className="btn-primary">
            Create Event
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-warm-sand bg-warm-cream/50">
                  <th className="text-left font-sans text-xs text-ink-muted px-5 py-3">Event</th>
                  <th className="text-left font-sans text-xs text-ink-muted px-4 py-3 hidden sm:table-cell">Date</th>
                  <th className="text-left font-sans text-xs text-ink-muted px-4 py-3 hidden md:table-cell">Tickets</th>
                  <th className="text-left font-sans text-xs text-ink-muted px-4 py-3 hidden sm:table-cell">Price</th>
                  <th className="text-left font-sans text-xs text-ink-muted px-4 py-3">Status</th>
                  <th className="px-4 py-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-sand">
                {(events as Event[]).map((event) => {
                  const remaining = spotsLeft(event.capacity, event.tickets_sold)
                  return (
                    <tr key={event.id} className="hover:bg-warm-cream/40 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-sans text-sm font-medium text-ink">{event.title}</p>
                        <p className="font-sans text-xs text-ink-muted sm:hidden mt-0.5">
                          {formatEventDate(event.date)}
                        </p>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="font-sans text-sm text-ink-muted">
                          {formatEventDate(event.date)}
                        </span>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="font-sans text-sm text-ink">
                          {event.tickets_sold}/{event.capacity}
                        </span>
                        <span className="font-sans text-xs text-ink-muted ml-1.5">
                          ({remaining} left)
                        </span>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="font-sans text-sm text-ink">
                          {event.price === 0 ? 'Free' : formatCurrency(event.price)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <EventStatusBadge status={event.status} />
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/admin/events/${event.id}`}
                          className="text-ink-muted hover:text-brand transition-colors"
                        >
                          <Pencil size={15} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
