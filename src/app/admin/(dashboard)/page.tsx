import { createAdminClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import { CalendarDays, Ticket, AlertCircle, TrendingUp } from 'lucide-react'
import type { Event } from '@/types'

export const revalidate = 0

export default async function AdminDashboard() {
  const supabase = createAdminClient()

  const [
    { data: events },
    { data: pendingBookings },
    { data: confirmedBookings },
  ] = await Promise.all([
    supabase
      .from('events')
      .select('id, title, tickets_sold, capacity, status')
      .order('date', { ascending: false }),
    supabase
      .from('bookings')
      .select('id, amount, event_id')
      .eq('status', 'pending_verification'),
    supabase
      .from('bookings')
      .select('id, amount, num_tickets, event_id, events(title, date)')
      .eq('status', 'confirmed')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const totalRevenue = (confirmedBookings ?? []).reduce(
    (sum, b) => sum + (b.amount ?? 0),
    0
  )

  const upcomingEvents = (events as Event[] | null)?.filter(
    (e) => e.status === 'upcoming' || e.status === 'sold_out'
  ) ?? []

  return (
    <div className="pt-14 lg:pt-0 space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">Dashboard</h1>
        <p className="font-sans text-sm text-ink-muted">Overview of Chinna Viramam</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Pending Verification',
            value: pendingBookings?.length ?? 0,
            icon: AlertCircle,
            color: 'text-amber-500',
            bg: 'bg-amber-50',
            href: '/admin/bookings?status=pending_verification',
          },
          {
            label: 'Confirmed Bookings',
            value: confirmedBookings?.length !== undefined ? confirmedBookings.length + '+' : '—',
            icon: Ticket,
            color: 'text-green-600',
            bg: 'bg-green-50',
            href: '/admin/bookings?status=confirmed',
          },
          {
            label: 'Active Events',
            value: upcomingEvents.length,
            icon: CalendarDays,
            color: 'text-brand',
            bg: 'bg-brand-50',
            href: '/admin/events',
          },
          {
            label: 'Total Revenue',
            value: formatCurrency(totalRevenue),
            icon: TrendingUp,
            color: 'text-ink',
            bg: 'bg-warm-sand',
            href: '/admin/bookings?status=confirmed',
          },
        ].map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card p-4 hover:shadow-md transition-shadow"
          >
            <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon size={18} className={stat.color} />
            </div>
            <p className="font-serif text-2xl text-ink mb-0.5">{stat.value}</p>
            <p className="font-sans text-xs text-ink-muted">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Pending bookings alert */}
      {(pendingBookings?.length ?? 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} className="text-amber-500 shrink-0" />
            <p className="font-sans text-sm text-amber-800">
              <strong>{pendingBookings!.length}</strong> booking{pendingBookings!.length > 1 ? 's' : ''} waiting for payment verification
            </p>
          </div>
          <Link
            href="/admin/bookings?status=pending_verification"
            className="font-sans text-sm font-medium text-amber-700 hover:underline whitespace-nowrap"
          >
            Review now →
          </Link>
        </div>
      )}

      {/* Events overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-lg text-ink">Active Events</h2>
          <Link href="/admin/events/new" className="btn-primary text-xs px-4 py-2">
            + New Event
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="font-sans text-sm text-ink-muted mb-3">No upcoming events</p>
            <Link href="/admin/events/new" className="btn-outline text-sm">
              Create your first event
            </Link>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-warm-sand">
              {upcomingEvents.map((event) => {
                const sold = event.tickets_sold ?? 0
                const cap = event.capacity ?? 1
                const pct = Math.round((sold / cap) * 100)
                return (
                  <Link
                    key={event.id}
                    href={`/admin/events/${event.id}`}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-warm-cream/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm font-medium text-ink truncate">
                        {event.title}
                      </p>
                      <p className="font-sans text-xs text-ink-muted mt-0.5">
                        {sold} / {cap} tickets sold
                      </p>
                    </div>
                    <div className="hidden sm:block w-24 shrink-0">
                      <div className="h-1.5 bg-warm-sand rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="font-sans text-xs text-ink-muted text-right mt-0.5">
                        {pct}%
                      </p>
                    </div>
                    <span className="sm:hidden font-sans text-xs text-ink-muted shrink-0">{pct}%</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
