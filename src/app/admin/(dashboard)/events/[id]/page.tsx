import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import EventForm from '@/components/admin/EventForm'
import { createAdminClient } from '@/lib/supabase/server'
import type { Event, EventCategory } from '@/types'
import DeleteEventButton from './DeleteEventButton'

interface Props { params: { id: string } }

export const revalidate = 0

export default async function EditEventPage({ params }: Props) {
  const supabase = createAdminClient()
  const [{ data: event, error }, { data: categories }] = await Promise.all([
    supabase.from('events').select('*').eq('id', params.id).single(),
    supabase.from('event_categories').select('*').order('created_at', { ascending: true }),
  ])

  if (error || !event) notFound()

  const e = event as Event

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-ink">Edit Event</h1>
          <p className="font-sans text-sm text-ink-muted">{e.title}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/events/${e.id}`}
            target="_blank"
            className="btn-ghost flex items-center gap-1.5 text-xs"
          >
            <ExternalLink size={13} />
            View public page
          </Link>
          <DeleteEventButton eventId={e.id} />
        </div>
      </div>

      <div className="card p-6 sm:p-8">
        <EventForm event={e} mode="edit" categories={(categories as EventCategory[]) ?? []} />
      </div>
    </div>
  )
}
